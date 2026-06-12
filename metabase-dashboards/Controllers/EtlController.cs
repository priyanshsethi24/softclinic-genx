using Microsoft.AspNetCore.Mvc;
using MetabaseApi.Services.Etl;

namespace MetabaseApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class EtlController : ControllerBase
    {
        private readonly IEtlOrchestrator _orchestrator;

        public EtlController(IEtlOrchestrator orchestrator)
        {
            _orchestrator = orchestrator;
        }

        [HttpPost("sync")]
        public IActionResult TriggerFullSync()
        {
            _ = Task.Run(() => _orchestrator.RunFullSyncAsync());
            return Accepted(new { message = "Full ETL sync triggered" });
        }

        [HttpPost("sync/{sourceName}")]
        public IActionResult TriggerSourceSync(string sourceName)
        {
            _ = Task.Run(() => _orchestrator.RunSourceSyncAsync(sourceName));
            return Accepted(new { message = $"ETL sync triggered for {sourceName}" });
        }

        [HttpGet("status")]
        public ActionResult<EtlSyncStatus> GetStatus()
        {
            return Ok(_orchestrator.GetStatus());
        }
    }
}
