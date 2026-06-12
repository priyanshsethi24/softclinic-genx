using Microsoft.AspNetCore.Mvc;
using MetabaseApi.Models.Dto;
using MetabaseApi.Services.Interfaces;

namespace MetabaseApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class MetabaseController : ControllerBase
    {
        private readonly IMetabaseEmbedService _service;

        public MetabaseController(IMetabaseEmbedService service)
        {
            _service = service;
        }

        [HttpGet("dashboard-url")]
        public ActionResult<MetabaseEmbedResponseDto> GetDashboardUrl(
            [FromQuery] string source = "primary",
            [FromQuery] int dashboardId = 8,
            [FromQuery] string? tenantId = null,
            [FromQuery] string? facilityIds = null)
        {
            var sourceSettings = _service.GetSourceSettings(source);
            if (sourceSettings == null)
                return NotFound($"Source '{source}' not configured.");

            var id = _service.GetDashboardId(source, dashboardId.ToString());
            if (id == null)
                return NotFound($"Dashboard {dashboardId} not configured in source '{source}'.");

            var parameters = new Dictionary<string, object>();

            var includeFilters = sourceSettings.FilteredDashboards.Contains(id.Value);

            var tenantParam = sourceSettings.DashboardTenantIdParam.TryGetValue(id.Value.ToString(), out var tp)
                ? tp : sourceSettings.TenantIdParam;
            var facilityParam = sourceSettings.DashboardFacilityIdParam.TryGetValue(id.Value.ToString(), out var fp)
                ? fp : sourceSettings.FacilityIdParam;

            if (includeFilters && !string.IsNullOrEmpty(tenantId)
                && !sourceSettings.ExcludeTenantDashboards.Contains(id.Value))
                parameters[tenantParam] = tenantId;

            var excludeFacility = sourceSettings.ExcludeFacilityDashboards.Contains(id.Value);
            if (includeFilters && !excludeFacility && !string.IsNullOrEmpty(facilityIds))
            {
                parameters[facilityParam] = facilityIds
                    .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
                    .Where(x => !string.IsNullOrEmpty(x))
                    .ToList();
            }

            Console.WriteLine($"[Metabase] source={source}, dashboardId={id.Value}, includeFilters={includeFilters}, params=[{string.Join(", ", parameters.Keys)}]");

            return Ok(new MetabaseEmbedResponseDto
            {
                Url = _service.GenerateEmbedUrl(source, id.Value, parameters)
            });
        }
    }
}
