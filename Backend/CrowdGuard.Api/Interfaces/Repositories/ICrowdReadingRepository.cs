using CrowdGuard.Api.Entities;

namespace CrowdGuard.Api.Interfaces.Repositories;

public interface ICrowdReadingRepository : IGenericRepository<CrowdReading>
{
    Task<IEnumerable<CrowdReading>> GetRecentByLocationAsync(int locationId, int count = 20);
    Task<CrowdReading?> GetLatestByLocationAsync(int locationId);
}