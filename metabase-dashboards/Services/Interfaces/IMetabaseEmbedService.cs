using MetabaseApi.Models.Settings;

namespace MetabaseApi.Services.Interfaces
{
    public interface IMetabaseEmbedService
    {
        string GenerateEmbedUrl(string source, int dashboardId, Dictionary<string, object>? parameters = null);
        int? GetDashboardId(string source, string key);
        bool SourceExists(string source);
        MetabaseSourceSettings? GetSourceSettings(string source);
    }
}
