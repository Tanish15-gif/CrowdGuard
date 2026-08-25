using CrowdGuard.Api.Interfaces.Repositories;
using Microsoft.AspNetCore.Mvc;

namespace CrowdGuard.Api.Controllers;

[ApiController]
[Route("incident")]
public class IncidentsController : ControllerBase
{
    private readonly IIncidentRepository _incidentRepo;
    public IncidentsController(IIncidentRepository incidentRepo) => _incidentRepo = incidentRepo;

    [HttpGet]
    public async Task<IActionResult> Get() => Ok(await _incidentRepo.GetAllAsync());
}