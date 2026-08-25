using CrowdGuard.Api.Entities;

namespace CrowdGuard.Api.Interfaces.Repositories;

public interface IIncidentRepository : IGenericRepository<Incident>
{
    Task<int> GetCountAsync();
}