using CrowdGuard.Api.Entities;

namespace CrowdGuard.Api.Interfaces.Repositories;

public interface IRiskEventRepository : IGenericRepository<RiskEvent>
{
    Task<RiskEvent?> GetLatestByLocationAsync(int locationId);
}