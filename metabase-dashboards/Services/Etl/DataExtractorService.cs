using Npgsql;
using MetabaseApi.Models.Etl;

namespace MetabaseApi.Services.Etl
{
    public class DataExtractorService
    {
        private readonly ILogger<DataExtractorService> _logger;

        public DataExtractorService(ILogger<DataExtractorService> logger)
        {
            _logger = logger;
        }

        /// Streams rows in batches using server-side cursor — never loads full table in memory
        public async IAsyncEnumerable<List<Dictionary<string, object?>>> ExtractBatchesAsync(DatabaseSource source, int batchSize)
        {
            var totalRows = 0;

            await using var conn = new NpgsqlConnection(source.ConnectionString);
            await conn.OpenAsync();

            // Server-side cursor for streaming large result sets
            await using var cmd = new NpgsqlCommand(source.Query, conn)
            {
                CommandTimeout = 600
            };

            await using var reader = await cmd.ExecuteReaderAsync(System.Data.CommandBehavior.SequentialAccess);
            var columns = Enumerable.Range(0, reader.FieldCount)
                .Select(i => reader.GetName(i)).ToList();

            var batch = new List<Dictionary<string, object?>>(batchSize);

            while (await reader.ReadAsync())
            {
                var row = new Dictionary<string, object?>(columns.Count);
                foreach (var col in columns)
                {
                    var ordinal = reader.GetOrdinal(col);
                    row[col] = await reader.IsDBNullAsync(ordinal) ? null : reader.GetValue(ordinal);
                }
                batch.Add(row);

                if (batch.Count >= batchSize)
                {
                    totalRows += batch.Count;
                    yield return batch;
                    batch = new List<Dictionary<string, object?>>(batchSize);
                }
            }

            if (batch.Count > 0)
            {
                totalRows += batch.Count;
                yield return batch;
            }

            _logger.LogInformation("Extracted {Count} total rows from {Source}", totalRows, source.Name);
        }
    }
}
