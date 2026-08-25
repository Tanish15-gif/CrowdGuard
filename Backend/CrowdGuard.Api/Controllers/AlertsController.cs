using CrowdGuard.Api.DTOs.Crowd;
using CrowdGuard.Api.Interfaces.Services;
using Microsoft.AspNetCore.Mvc;

namespace CrowdGuard.Api.Controllers;

[ApiController]
[Route("api/alerts")]
public class AlertsController : ControllerBase
{
    private readonly IAlertService _alertService;
    public AlertsController(IAlertService alertService) => _alertService = alertService;

    [HttpGet]
    public async Task<IActionResult> Get([FromQuery] string? status)
    {
        var result = await _alertService.GetRecentAlertsAsync(status);
        return Ok(result);
    }
    [HttpPatch("{id}")]
    public async Task<IActionResult> Acknowledge(int id) => Ok(await _alertService.AcknowledgeAsync(id));
}