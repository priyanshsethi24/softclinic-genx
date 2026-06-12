using Npgsql;
using MetabaseApi.Models.Etl;

namespace MetabaseApi.Services.Etl
{
    public class AnalyticsDbInitializer
    {
        private readonly EtlSettings _settings;
        private readonly ILogger<AnalyticsDbInitializer> _logger;
        private static bool _initialized = false;
        private static readonly SemaphoreSlim _initLock = new(1, 1);

        public AnalyticsDbInitializer(EtlSettings settings, ILogger<AnalyticsDbInitializer> logger)
        {
            _settings = settings;
            _logger = logger;
        }

        public async Task InitializeAsync()
        {
            if (_initialized) return;
            await _initLock.WaitAsync();
            try
            {
                if (_initialized) return;

                await using var conn = new NpgsqlConnection(_settings.AnalyticsConnectionString);
                await conn.OpenAsync();

                // Ensure public schema exists
                await Exec(conn, "CREATE SCHEMA IF NOT EXISTS public");

                await CreateSyncLogTable(conn);

                foreach (var source in _settings.DatabaseSources)
                {
                    await CreateSourceTableAsync(source);
                }

                _initialized = true;
                _logger.LogInformation("Analytics DB initialized — {Count} source tables created", _settings.DatabaseSources.Count);
            }
            finally
            {
                _initLock.Release();
            }
        }

        public async Task CreateSourceTableAsync(DatabaseSource source)
        {
            var tableName = SanitizeTableName(source.Name);
            var columns = await DetectColumnsFromQueryAsync(source);

            if (columns.Count == 0)
            {
                _logger.LogWarning("No columns detected for source {Source}, skipping table creation", source.Name);
                return;
            }

            await using var conn = new NpgsqlConnection(_settings.AnalyticsConnectionString);
            await conn.OpenAsync();

            // Check if table exists and columns match, if not drop and recreate
            var existingColumns = await GetSourceTableColumnsAsync(tableName);
            var expectedColumns = columns.Select(c => c.Name).ToList();
            expectedColumns.Add("synced_at");

            if (existingColumns.Count > 0 && !expectedColumns.OrderBy(x => x).SequenceEqual(existingColumns.OrderBy(x => x)))
            {
                _logger.LogInformation("Table '{Table}' columns changed, recreating...", tableName);
                await Exec(conn, $"DROP TABLE IF EXISTS public.{tableName}");
            }

            var columnDefs = columns.Select(c => $"    {c.Name} {c.PgType}").ToList();
            columnDefs.Add("    synced_at TIMESTAMP DEFAULT NOW()");

            var pkColumn = columns.Any(c => c.Name == "id") ? "id" : columns[0].Name;

            var createSql = $@"
                CREATE TABLE IF NOT EXISTS public.{tableName} (
{string.Join(",\n", columnDefs)},
                    PRIMARY KEY ({pkColumn})
                );";

            await Exec(conn, createSql);
            _logger.LogInformation("Table '{Table}' created/verified with {Cols} columns", tableName, columns.Count);
        }

        private async Task<List<ColumnInfo>> DetectColumnsFromQueryAsync(DatabaseSource source)
        {
            var columns = new List<ColumnInfo>();
            try
            {
                await using var srcConn = new NpgsqlConnection(source.ConnectionString);
                await srcConn.OpenAsync();

                // Fetch 0 rows just to get schema
                var limitedQuery = $"SELECT * FROM ({source.Query}) AS q LIMIT 0";
                await using var cmd = new NpgsqlCommand(limitedQuery, srcConn) { CommandTimeout = 30 };
                await using var reader = await cmd.ExecuteReaderAsync(System.Data.CommandBehavior.SchemaOnly);

                var schema = reader.GetColumnSchema();
                foreach (var col in schema)
                {
                    columns.Add(new ColumnInfo
                    {
                        Name = col.ColumnName,
                        PgType = MapToPgType(col.DataType, col.ColumnName)
                    });
                }
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Failed to detect columns for {Source}", source.Name);
            }
            return columns;
        }

        private static string MapToPgType(Type? clrType, string colName)
        {
            if (clrType == null) return "TEXT";

            return clrType.Name switch
            {
                "String" => "TEXT",
                "Int32" or "Int64" => "INTEGER",
                "Decimal" => "NUMERIC(18,2)",
                "Double" or "Single" => "DOUBLE PRECISION",
                "Boolean" => "BOOLEAN",
                "DateTime" => "TIMESTAMP",
                "DateTimeOffset" => "TIMESTAMPTZ",
                "Guid" => "TEXT",
                _ => "TEXT"
            };
        }

        public static string SanitizeTableName(string name) =>
            new string(name.Where(c => char.IsLetterOrDigit(c) || c == '_').ToArray()).ToLower();

        public async Task<List<string>> GetSourceTableColumnsAsync(string tableName)
        {
            var columns = new List<string>();
            await using var conn = new NpgsqlConnection(_settings.AnalyticsConnectionString);
            await conn.OpenAsync();

            await using var cmd = new NpgsqlCommand(
                "SELECT column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = @t ORDER BY ordinal_position", conn);
            cmd.Parameters.AddWithValue("t", tableName);

            await using var reader = await cmd.ExecuteReaderAsync();
            while (await reader.ReadAsync())
                columns.Add(reader.GetString(0));

            return columns;
        }

        private async Task CreateSyncLogTable(NpgsqlConnection conn)
        {
            await Exec(conn, @"
                CREATE TABLE IF NOT EXISTS public.etl_sync_log (
                    id SERIAL PRIMARY KEY,
                    source_database TEXT NOT NULL,
                    started_at TIMESTAMP NOT NULL,
                    completed_at TIMESTAMP,
                    rows_extracted INTEGER DEFAULT 0,
                    rows_loaded INTEGER DEFAULT 0,
                    status TEXT DEFAULT 'running',
                    error_message TEXT,
                    duration_ms BIGINT
                );
            ");
            await Exec(conn, "CREATE INDEX IF NOT EXISTS idx_sync_log_source ON public.etl_sync_log (source_database, started_at DESC)");
        }

        private async Task Exec(NpgsqlConnection conn, string sql)
        {
            try
            {
                await using var cmd = new NpgsqlCommand(sql, conn) { CommandTimeout = 120 };
                await cmd.ExecuteNonQueryAsync();
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "SQL warning: {Sql}", sql[..Math.Min(sql.Length, 100)]);
            }
        }

        private class ColumnInfo
        {
            public string Name { get; set; } = string.Empty;
            public string PgType { get; set; } = "TEXT";
        }
    }
}
