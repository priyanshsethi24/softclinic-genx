using Microsoft.AspNetCore.Mvc;
using MetabaseApi.Models.Dto;
using Npgsql;

namespace MetabaseApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class FacilityController : ControllerBase
    {
        private readonly string _connectionString;

        public FacilityController(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("CommonModuleDB")!;
        }

        [HttpGet]
        public async Task<ActionResult<List<FacilityDto>>> GetFacilities()
        {
            var facilities = new List<FacilityDto>();

            await using var conn = new NpgsqlConnection(_connectionString);
            await conn.OpenAsync();

            await using var cmd = new NpgsqlCommand(
                "SELECT id, name FROM public.facility", conn);

            await using var reader = await cmd.ExecuteReaderAsync();
            while (await reader.ReadAsync())
            {
                facilities.Add(new FacilityDto
                {
                    Id = reader.GetGuid(0),
                    Name = reader.GetString(1)
                });
            }

            return Ok(facilities);
        }
    }
}
