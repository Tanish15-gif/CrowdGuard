using CrowdGuard.Api.Interfaces.Repositories;
using CrowdGuard.Api.Interfaces.Services;
using Microsoft.AspNetCore.Mvc;

namespace CrowdGuard.Api.Controllers;

[ApiController]
[Route("api/incidents")]
public class IncidentsController : ControllerBase
{
    private readonly IIncidentService _incidentService;
    public IncidentsController(IIncidentService incidentService) => _incidentService = incidentService;

    [HttpGet]
    public async Task<IActionResult> Get() => Ok(await _incidentService.GetAllAsync());

    [HttpPatch("{id}/resolve")]
    public async Task<IActionResult> Resolve(int id) => Ok(await _incidentService.ResolveAsync(id));
}