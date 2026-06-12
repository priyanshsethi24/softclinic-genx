namespace MetabaseApi.Models.Settings
{
    public class MetabaseSourceSettings
    {
        public string Name { get; set; } = string.Empty;
        public string SiteUrl { get; set; } = string.Empty;
        public string EmbedSecret { get; set; } = string.Empty;
        public int TokenExpiryMinutes { get; set; } = 10;
        public string TenantIdParam { get; set; } = "tenant_id";
        public string FacilityIdParam { get; set; } = "facility_id";
        public List<int> FilteredDashboards { get; set; } = new();
        public Dictionary<string, int> Dashboards { get; set; } = new();
        public Dictionary<string, string> DashboardTenantIdParam { get; set; } = new();
        public Dictionary<string, string> DashboardFacilityIdParam { get; set; } = new();
        public List<int> ExcludeFacilityDashboards { get; set; } = new();
        public List<int> ExcludeTenantDashboards { get; set; } = new();
    }
}
