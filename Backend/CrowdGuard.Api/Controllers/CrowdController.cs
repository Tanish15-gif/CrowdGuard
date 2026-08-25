using CrowdGuard.Api.DTOs.Crowd;
using CrowdGuard.Api.Interfaces.Services;
using Microsoft.AspNetCore.Mvc;

namespace CrowdGuard.Api.Controllers;

[ApiController]
[Route("crowd")]
public class CrowdController : ControllerBase
{
    private readonly ICrowdService _crowdService;
    public CrowdController(ICrowdService crowdService) => _crowdService = crowdService;

    [HttpPost]
    public async Task<IActionResult> PostReading([FromBody] CrowdInputDto dto)
    {
        var result = await _crowdService.ProcessReadingAsync(dto);
        return Ok(result);
    }
}