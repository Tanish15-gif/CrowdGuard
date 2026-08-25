using CrowdGuard.Api.DTOs.Crowd;
using CrowdGuard.Api.Interfaces.Repositories;
using CrowdGuard.Api.Interfaces.Services;
using Microsoft.AspNetCore.Mvc;

namespace CrowdGuard.Api.Controllers;

[ApiController]
[Route("api/crowd-readings")]
public class CrowdController : ControllerBase
{
    private readonly ICrowdService _crowdService;
    private readonly ICrowdReadingRepository _readingRepo;
    public CrowdController(ICrowdService crowdService, ICrowdReadingRepository readingRepo)
    {
        _crowdService = crowdService;
        _readingRepo = readingRepo;
    }

    [HttpPost]
    public async Task<IActionResult> PostReading([FromBody] CrowdInputDto dto)
    {
        var result = await _crowdService.ProcessReadingAsync(dto);
        return Ok(result);
    }
    [HttpGet("latest")]
    public async Task<IActionResult> GetLatest([FromQuery] int locationId)
    {
        var reading = await _readingRepo.GetLatestByLocationAsync(locationId);
        return reading == null ? NotFound() : Ok(reading);
    }

    [HttpGet("recent")]
    public async Task<IActionResult> GetRecent([FromQuery] int locationId, [FromQuery] int count = 20)
    {
        var readings = await _readingRepo.GetRecentByLocationAsync(locationId, count);
        return Ok(readings.Reverse());
    }
}