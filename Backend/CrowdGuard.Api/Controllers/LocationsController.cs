using CrowdGuard.Api.Interfaces.Repositories;
using Microsoft.AspNetCore.Mvc;

namespace CrowdGuard.Api.Controllers;

[ApiController]
[Route("api/locations")]
public class LocationsController : ControllerBase
{
    private readonly ILocationRepository _locationRepo;
    public LocationsController(ILocationRepository locationRepo) => _locationRepo = locationRepo;

    [HttpGet]
    public async Task<IActionResult> Get() => Ok(await _locationRepo.GetAllAsync());
}