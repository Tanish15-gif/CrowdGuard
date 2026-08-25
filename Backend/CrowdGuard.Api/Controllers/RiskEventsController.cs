using CrowdGuard.Api.Interfaces.Repositories;
using Microsoft.AspNetCore.Mvc;

namespace CrowdGuard.Api.Controllers;

[ApiController]
[Route("api/risk-events")]
public class RiskEventsController : ControllerBase
{
    private readonly IRiskEventRepository _riskEventRepo;
    public RiskEventsController(IRiskEventRepository riskEventRepo) => _riskEventRepo = riskEventRepo;

    [HttpGet]
    public async Task<IActionResult> Get([FromQuery] int locationId, [FromQuery] bool latest = false)
    {
        if (latest)
        {
            var re = await _riskEventRepo.GetLatestByLocationAsync(locationId);
            return re == null ? NotFound() : Ok(re);
        }
        var all = await _riskEventRepo.GetAllAsync();
        return Ok(all.Where(r => r.LocationId == locationId));
    }
}