namespace MetabaseApi.Models.Etl
{
    public class EtlSettings
    {
        public string AnalyticsConnectionString { get; set; } = string.Empty;
        public List<DatabaseSource> DatabaseSources { get; set; } = new();
        public int SyncIntervalMinutes { get; set; } = 30;
        public int BatchSize { get; set; } = 5000;
    }

    public class DatabaseSource
    {
        public string Name { get; set; } = string.Empty;
        public string ConnectionString { get; set; } = string.Empty;
        public string Query { get; set; } = string.Empty;
    }
}
