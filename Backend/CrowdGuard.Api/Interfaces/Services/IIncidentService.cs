using CrowdGuard.Api.Entities;

namespace CrowdGuard.Api.Interfaces.Services;

public interface IIncidentService
{
    Task<IEnumerable<Incident>> GetAllAsync();
    Task<Incident> ResolveAsync(int incidentId);
}