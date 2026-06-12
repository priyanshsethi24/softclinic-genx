using Npgsql;
using MetabaseApi.Models.Etl;
using MetabaseApi.Services;

namespace MetabaseApi.Services.Etl
{
    public interface IEtlOrchestrator
    {
        Task RunFullSyncAsync();
        Task RunSourceSyncAsync(string sourceName);
        EtlSyncStatus GetStatus();
    }

    public class EtlSyncStatus
    {
        public bool IsRunning { get; set; }
        public DateTime? LastSyncStarted { get; set; }
        public DateTime? LastSyncCompleted { get; set; }
        public int TotalSourcesProcessed { get; set; }
        public Dictionary<string, SourceSyncResult> SourceResults { get; set; } = new();
    }

    public class SourceSyncResult
    {
        public int ExtractedRows { get; set; }
        public int LoadedDocuments { get; set; }
        public string? Error { get; set; }
        public double DurationMs { get; set; }
    }

    public class EtlOrchestrator : IEtlOrchestrator
    {
        private readonly DataExtractorService _extractor;
        private readonly DataTransformerService _transformer;
        private readonly DataLoaderService _loader;
        private readonly AnalyticsDbInitializer _dbInitializer;
        private readonly EtlSettings _settings;
        private readonly ILogger<EtlOrchestrator> _logger;
        private readonly RabbitMqPublisher _rabbitMq;
        private readonly EtlSyncStatus _status = new();
        private readonly SemaphoreSlim _syncLock = new(1, 1);
        private int _totalProcessed;

        private const int MaxParallelSources = 5;

        public EtlOrchestrator(
            DataExtractorService extractor,
            DataTransformerService transformer,
            DataLoaderService loader,
            AnalyticsDbInitializer dbInitializer,
            EtlSettings settings,
            ILogger<EtlOrchestrator> logger,
            RabbitMqPublisher rabbitMq)
        {
            _extractor     = extractor;
            _transformer   = transformer;
            _loader        = loader;
            _dbInitializer = dbInitializer;
            _settings      = settings;
            _logger        = logger;
            _rabbitMq      = rabbitMq;
        }

        public EtlSyncStatus GetStatus() => _status;

        public async Task RunFullSyncAsync()
        {
            if (!await _syncLock.WaitAsync(0))
            {
                _logger.LogWarning("ETL sync already in progress, skipping");
                return;
            }

            _status.IsRunning = true;
            _status.LastSyncStarted = DateTime.UtcNow;
            _status.SourceResults.Clear();
            _status.TotalSourcesProcessed = 0;

            try
            {
                await _dbInitializer.InitializeAsync();

                // Parallel extraction — 5 sources at a time
                var semaphore = new SemaphoreSlim(MaxParallelSources);
                var tasks = _settings.DatabaseSources.Select(async source =>
                {
                    await semaphore.WaitAsync();
                    try
                    {
                        await RunSourceSyncInternalAsync(source);
                        Interlocked.Increment(ref _totalProcessed);
                    }
                    finally
                    {
                        semaphore.Release();
                    }
                });

                await Task.WhenAll(tasks);
                _status.TotalSourcesProcessed = _totalProcessed;

                await RunPostSyncEnrichmentAsync();
                await RunAnalyzeAsync();

                _status.LastSyncCompleted = DateTime.UtcNow;
                var durationMs = (_status.LastSyncCompleted.Value - _status.LastSyncStarted.Value).TotalMilliseconds;

                _logger.LogInformation("Full ETL sync completed in {Duration}ms — {Sources} sources processed",
                    durationMs, _status.TotalSourcesProcessed);

                _rabbitMq.Publish("EtlSyncCompleted", new
                {
                    sourcesProcessed = _status.TotalSourcesProcessed,
                    durationMs       = durationMs,
                    completedAt      = _status.LastSyncCompleted
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Full ETL sync failed");
            }
            finally
            {
                _status.IsRunning = false;
                _syncLock.Release();
            }
        }

        public async Task RunSourceSyncAsync(string sourceName)
        {
            var source = _settings.DatabaseSources.FirstOrDefault(s =>
                s.Name.Equals(sourceName, StringComparison.OrdinalIgnoreCase));

            if (source == null)
            {
                _logger.LogWarning("Source {Source} not found in configuration", sourceName);
                return;
            }

            await _dbInitializer.InitializeAsync();
            await RunSourceSyncInternalAsync(source);
            await RunAnalyzeAsync();
        }

        private async Task RunSourceSyncInternalAsync(DatabaseSource source)
        {
            var sw = System.Diagnostics.Stopwatch.StartNew();
            var result = new SourceSyncResult();
            var logId = await InsertSyncLog(source.Name);

            try
            {
                _logger.LogInformation("Starting ETL for {Source}", source.Name);

                // Stream extract → transform → load in batches (never full table in memory)
                await foreach (var rawBatch in _extractor.ExtractBatchesAsync(source, _settings.BatchSize))
                {
                    var cleaned = _transformer.Transform(source.Name, rawBatch);
                    var loaded = await _loader.LoadAsync(source.Name, cleaned);

                    result.ExtractedRows += rawBatch.Count;
                    result.LoadedDocuments += loaded;
                }

                _logger.LogInformation("ETL completed for {Source}: {Rows} extracted → {Docs} loaded in {Ms}ms",
                    source.Name, result.ExtractedRows, result.LoadedDocuments, sw.ElapsedMilliseconds);

                await UpdateSyncLog(logId, result.ExtractedRows, result.LoadedDocuments, "completed", null, sw.ElapsedMilliseconds);
            }
            catch (Exception ex)
            {
                result.Error = ex.Message;
                _logger.LogError(ex, "ETL failed for {Source}", source.Name);
                await UpdateSyncLog(logId, result.ExtractedRows, 0, "failed", ex.Message, sw.ElapsedMilliseconds);
            }
            finally
            {
                result.DurationMs = sw.ElapsedMilliseconds;
                _status.SourceResults[source.Name] = result;
            }
        }

        /// Post-sync: enrich tables by joining data across sources (e.g. city_name into patientservice)
        private async Task RunPostSyncEnrichmentAsync()
        {
            try
            {
                await using var conn = new NpgsqlConnection(_settings.AnalyticsConnectionString);
                await conn.OpenAsync();

                // Add city_name column if not exists
                await using (var cmd = new NpgsqlCommand(
                    "ALTER TABLE public.patientservice ADD COLUMN IF NOT EXISTS city_name TEXT", conn) { CommandTimeout = 60 })
                    await cmd.ExecuteNonQueryAsync();

                // Add department_name column if not exists
                await using (var cmd2 = new NpgsqlCommand(
                    "ALTER TABLE public.patientservice ADD COLUMN IF NOT EXISTS department_name TEXT", conn) { CommandTimeout = 60 })
                    await cmd2.ExecuteNonQueryAsync();

                // Update city_name from city_master
                await using (var cmd3 = new NpgsqlCommand(@"
                    UPDATE public.patientservice p
                    SET city_name = cm.city_name
                    FROM public.city_master cm
                    WHERE p.city_id = cm.id
                      AND (p.city_name IS NULL OR p.city_name != cm.city_name)", conn) { CommandTimeout = 300 })
                {
                    var rows = await cmd3.ExecuteNonQueryAsync();
                    _logger.LogInformation("Post-sync enrichment: updated {Rows} rows with city_name", rows);
                }

                // Update department_name from department_master
                await using (var cmd4 = new NpgsqlCommand(@"
                    UPDATE public.patientservice p
                    SET department_name = dm.department_name
                    FROM public.department_master dm
                    WHERE p.registration_department_id = dm.id
                      AND (p.department_name IS NULL OR p.department_name != dm.department_name)", conn) { CommandTimeout = 300 })
                {
                    var rows = await cmd4.ExecuteNonQueryAsync();
                    _logger.LogInformation("Post-sync enrichment: updated {Rows} rows with department_name", rows);
                }

                // Enrich ipdservice with discharge details
                await using (var cmd5 = new NpgsqlCommand(
                    "ALTER TABLE public.ipdservice ADD COLUMN IF NOT EXISTS discharge_detail_count INTEGER DEFAULT 0", conn) { CommandTimeout = 60 })
                    await cmd5.ExecuteNonQueryAsync();

                await using (var cmd6 = new NpgsqlCommand(
                    "ALTER TABLE public.ipdservice ADD COLUMN IF NOT EXISTS discharge_initiated_at TIMESTAMP", conn) { CommandTimeout = 60 })
                    await cmd6.ExecuteNonQueryAsync();

                await using (var cmd7 = new NpgsqlCommand(@"
                    UPDATE public.ipdservice ipd
                    SET discharge_detail_count = dd.cnt,
                        discharge_initiated_at = dd.latest_discharge
                    FROM (SELECT admission_id, COUNT(*) AS cnt, MAX(dischage_datetime) AS latest_discharge
                          FROM public.ipd_discharge GROUP BY admission_id) dd
                    WHERE ipd.id = dd.admission_id
                      AND (ipd.discharge_detail_count IS NULL OR ipd.discharge_detail_count != dd.cnt)", conn) { CommandTimeout = 300 })
                {
                    var rows = await cmd7.ExecuteNonQueryAsync();
                    _logger.LogInformation("Post-sync enrichment: updated {Rows} rows with discharge details", rows);
                }
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Post-sync enrichment failed");
            }
        }

        /// ANALYZE updates PostgreSQL query planner stats — critical for fast queries on large tables
        private async Task RunAnalyzeAsync()
        {
            try
            {
                await using var conn = new NpgsqlConnection(_settings.AnalyticsConnectionString);
                await conn.OpenAsync();
                foreach (var source in _settings.DatabaseSources)
                {
                    var table = AnalyticsDbInitializer.SanitizeTableName(source.Name);
                    try
                    {
                        await using var cmd = new NpgsqlCommand($"ANALYZE public.{table}", conn) { CommandTimeout = 300 };
                        await cmd.ExecuteNonQueryAsync();
                    }
                    catch (Exception ex)
                    {
                        _logger.LogWarning(ex, "ANALYZE failed for {Table}", table);
                    }
                }
                _logger.LogInformation("ANALYZE completed on all source tables");
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "ANALYZE failed");
            }
        }

        private async Task<int> InsertSyncLog(string sourceName)
        {
            try
            {
                await using var conn = new NpgsqlConnection(_settings.AnalyticsConnectionString);
                await conn.OpenAsync();
                await using var cmd = new NpgsqlCommand(
                    "INSERT INTO public.etl_sync_log (source_database, started_at) VALUES (@src, @started) RETURNING id", conn);
                cmd.Parameters.AddWithValue("src", sourceName);
                cmd.Parameters.AddWithValue("started", DateTime.UtcNow);
                return (int)(await cmd.ExecuteScalarAsync())!;
            }
            catch { return 0; }
        }

        private async Task UpdateSyncLog(int logId, int extracted, int loaded, string status, string? error, long durationMs)
        {
            if (logId == 0) return;
            try
            {
                await using var conn = new NpgsqlConnection(_settings.AnalyticsConnectionString);
                await conn.OpenAsync();
                await using var cmd = new NpgsqlCommand(@"
                    UPDATE public.etl_sync_log SET completed_at = @completed, rows_extracted = @extracted,
                        rows_loaded = @loaded, status = @status, error_message = @error, duration_ms = @duration
                    WHERE id = @id", conn);
                cmd.Parameters.AddWithValue("id", logId);
                cmd.Parameters.AddWithValue("completed", DateTime.UtcNow);
                cmd.Parameters.AddWithValue("extracted", extracted);
                cmd.Parameters.AddWithValue("loaded", loaded);
                cmd.Parameters.AddWithValue("status", status);
                cmd.Parameters.AddWithValue("error", (object?)error ?? DBNull.Value);
                cmd.Parameters.AddWithValue("duration", durationMs);
                await cmd.ExecuteNonQueryAsync();
            }
            catch { /* non-critical */ }
        }
    }
}
