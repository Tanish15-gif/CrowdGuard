using CrowdGuard.Api.Data;
using CrowdGuard.Api.Entities;
using CrowdGuard.Api.Interfaces.Repositories;
using Microsoft.EntityFrameworkCore;

namespace CrowdGuard.Api.Repositories;

public class CrowdReadingRepository : GenericRepository<CrowdReading>, ICrowdReadingRepository
{
    public CrowdReadingRepository(CrowdGuardDbContext context) : base(context) { }

    public async Task<CrowdReading?> GetLatestByLocationAsync(int locationId)
        => await _dbSet.Where(r => r.LocationId == locationId)
                        .OrderByDescending(r => r.Timestamp)
                        .FirstOrDefaultAsync();

    public async Task<IEnumerable<CrowdReading>> GetRecentByLocationAsync(int locationId, int count = 20)
     => await _dbSet.Where(r => r.LocationId == locationId)
        .OrderByDescending(r => r.Timestamp)
        .Take(count)
        .ToListAsync();
}