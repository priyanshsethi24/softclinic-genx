using Npgsql;
using MetabaseApi.Models.Etl;

namespace MetabaseApi.Services.Etl
{
    public class DataLoaderService
    {
        private readonly EtlSettings _settings;
        private readonly AnalyticsDbInitializer _dbInitializer;
        private readonly ILogger<DataLoaderService> _logger;

        public DataLoaderService(EtlSettings settings, AnalyticsDbInitializer dbInitializer, ILogger<DataLoaderService> logger)
        {
            _settings = settings;
            _dbInitializer = dbInitializer;
            _logger = logger;
        }

        public async Task<int> LoadAsync(string sourceName, List<Dictionary<string, object?>> rows)
        {
            if (rows.Count == 0) return 0;

            var tableName = AnalyticsDbInitializer.SanitizeTableName(sourceName);
            var tableColumns = await _dbInitializer.GetSourceTableColumnsAsync(tableName);

            // Exclude synced_at from insert — it has DEFAULT NOW()
            var insertColumns = tableColumns.Where(c => c != "synced_at").ToList();
            var pkColumn = insertColumns.Contains("id") ? "id" : insertColumns[0];

            await using var conn = new NpgsqlConnection(_settings.AnalyticsConnectionString);
            await conn.OpenAsync();
            await using var transaction = await conn.BeginTransactionAsync();

            try
            {
                var totalLoaded = 0;

                foreach (var row in rows)
                {
                    var colsPresent = insertColumns.Where(c => row.ContainsKey(c)).ToList();
                    if (colsPresent.Count == 0) continue;

                    var colNames = string.Join(", ", colsPresent);
                    var paramNames = string.Join(", ", colsPresent.Select((_, i) => $"@p{i}"));

                    var updateSet = colsPresent
                        .Where(c => c != pkColumn)
                        .Select((c, i) => $"{c} = @p{colsPresent.IndexOf(c)}")
                        .ToList();

                    var sql = $"INSERT INTO public.{tableName} ({colNames}) VALUES ({paramNames})";
                    if (updateSet.Count > 0)
                        sql += $" ON CONFLICT ({pkColumn}) DO UPDATE SET {string.Join(", ", updateSet)}, synced_at = NOW()";
                    else
                        sql += $" ON CONFLICT ({pkColumn}) DO NOTHING";

                    await using var cmd = new NpgsqlCommand(sql, conn, transaction);
                    for (var i = 0; i < colsPresent.Count; i++)
                    {
                        var val = row[colsPresent[i]];
                        cmd.Parameters.AddWithValue($"p{i}", val ?? DBNull.Value);
                    }

                    totalLoaded += await cmd.ExecuteNonQueryAsync();
                }

                await transaction.CommitAsync();
                _logger.LogInformation("Loaded {Count} rows into {Table}", totalLoaded, tableName);
                return totalLoaded;
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }
    }
}
