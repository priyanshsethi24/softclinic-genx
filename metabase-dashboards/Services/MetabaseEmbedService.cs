using System.Security.Cryptography;
using System.Text;
using Microsoft.Extensions.Configuration;
using MetabaseApi.Models.Settings;
using MetabaseApi.Services.Interfaces;
using StackExchange.Redis;

namespace MetabaseApi.Services
{
    public class MetabaseEmbedService : IMetabaseEmbedService
    {
        private readonly Dictionary<string, MetabaseSourceSettings> _sources;
        private readonly IConnectionMultiplexer? _redis;

        public MetabaseEmbedService(IConfiguration configuration, IServiceProvider serviceProvider)
        {
            _redis = serviceProvider.GetService<IConnectionMultiplexer>();
            _sources = new Dictionary<string, MetabaseSourceSettings>(StringComparer.OrdinalIgnoreCase);
            var sourcesList = configuration.GetSection("MetabaseSources").Get<List<MetabaseSourceSettings>>() ?? new();
            foreach (var s in sourcesList)
                _sources[s.Name] = s;
        }

        public bool SourceExists(string source) => _sources.ContainsKey(source);

        public MetabaseSourceSettings? GetSourceSettings(string source) =>
            _sources.TryGetValue(source, out var src) ? src : null;

        public int? GetDashboardId(string source, string key)
        {
            if (!_sources.TryGetValue(source, out var src)) return null;
            return src.Dashboards.TryGetValue(key, out var id) ? id : null;
        }

        public string GenerateEmbedUrl(string source, int dashboardId, Dictionary<string, object>? parameters = null)
        {
            var src = _sources[source];
            parameters ??= new Dictionary<string, object>();

            var cacheKey = BuildCacheKey(source, dashboardId, parameters);

            var cached = TryGetFromCache(cacheKey);
            if (cached != null)
                return cached;

            var url = BuildEmbedUrl(src, dashboardId, parameters);

            TrySetInCache(cacheKey, url, src.TokenExpiryMinutes);

            return url;
        }

        private string? TryGetFromCache(string cacheKey)
        {
            if (_redis == null) return null;
            try
            {
                var db = _redis.GetDatabase();
                var value = db.StringGet(cacheKey);
                if (!value.IsNullOrEmpty)
                {
                    Console.WriteLine($"[Redis] Cache hit: {cacheKey}");
                    return value.ToString();
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[Redis] Cache read failed: {ex.Message}");
            }
            return null;
        }

        private void TrySetInCache(string cacheKey, string url, int tokenExpiryMinutes)
        {
            if (_redis == null) return;
            try
            {
                var db = _redis.GetDatabase();
                var ttl = TimeSpan.FromMinutes(tokenExpiryMinutes - 1);
                db.StringSet(cacheKey, url, ttl);
                Console.WriteLine($"[Redis] Cached: {cacheKey} (TTL: {ttl.TotalMinutes}m)");
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[Redis] Cache write failed: {ex.Message}");
            }
        }

        private static string BuildCacheKey(string source, int dashboardId, Dictionary<string, object> parameters)
        {
            var paramPart = string.Join("&", parameters
                .OrderBy(k => k.Key)
                .Select(k => $"{k.Key}={(k.Value is List<string> l ? string.Join(",", l) : k.Value)}"));
            return $"metabase:{source}:{dashboardId}:{paramPart}";
        }

        private string BuildEmbedUrl(MetabaseSourceSettings src, int dashboardId, Dictionary<string, object> parameters)
        {
            var paramParts = new List<string>();
            foreach (var kvp in parameters)
            {
                if (kvp.Value is List<string> list)
                {
                    var items = string.Join(",", list.Select(v => $"\"{Escape(v)}\""));
                    paramParts.Add($"\"{Escape(kvp.Key)}\":[{items}]");
                }
                else if (kvp.Value is string str)
                {
                    paramParts.Add($"\"{Escape(kvp.Key)}\":\"{Escape(str)}\"");
                }
            }

            var exp = DateTimeOffset.UtcNow.AddMinutes(src.TokenExpiryMinutes).ToUnixTimeSeconds();
            var payloadJson = $"{{\"resource\":{{\"dashboard\":{dashboardId}}},\"params\":{{{string.Join(",", paramParts)}}},\"exp\":{exp}}}";
            var headerJson = "{\"alg\":\"HS256\",\"typ\":\"JWT\"}";

            var headerB64 = Base64UrlEncode(Encoding.UTF8.GetBytes(headerJson));
            var payloadB64 = Base64UrlEncode(Encoding.UTF8.GetBytes(payloadJson));

            using var hmac = new HMACSHA256(Encoding.UTF8.GetBytes(src.EmbedSecret));
            var sig = Base64UrlEncode(hmac.ComputeHash(Encoding.UTF8.GetBytes($"{headerB64}.{payloadB64}")));

            return $"{src.SiteUrl}/embed/dashboard/{headerB64}.{payloadB64}.{sig}#bordered=true&titled=true";
        }

        private static string Escape(string value) =>
            value.Replace("\\", "\\\\").Replace("\"", "\\\"");

        private static string Base64UrlEncode(byte[] input) =>
            Convert.ToBase64String(input).TrimEnd('=').Replace('+', '-').Replace('/', '_');
    }
}
