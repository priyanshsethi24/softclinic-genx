using MetabaseApi.Models.Etl;

namespace MetabaseApi.Services.Etl
{
    public class DataTransformerService
    {
        public List<Dictionary<string, object?>> Transform(string sourceName, List<Dictionary<string, object?>> rawData)
        {
            // Data goes directly to source-specific table — no mapping needed
            // Just sanitize null/empty values
            return rawData.Select(row =>
            {
                var clean = new Dictionary<string, object?>(row.Count);
                foreach (var kvp in row)
                    clean[kvp.Key] = kvp.Value is DBNull ? null : kvp.Value;
                return clean;
            }).ToList();
        }
    }
}
