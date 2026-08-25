using CrowdGuard.Api.Entities;

namespace CrowdGuard.Api.Interfaces.Repositories;

public interface IAlertRepository : IGenericRepository<Alert>
{
    Task<IEnumerable<Alert>> GetRecentAsync(int count = 50);
}