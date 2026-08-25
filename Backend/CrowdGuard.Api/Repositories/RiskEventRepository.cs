using CrowdGuard.Api.Data;
using CrowdGuard.Api.Entities;
using CrowdGuard.Api.Interfaces.Repositories;
using Microsoft.EntityFrameworkCore;

namespace CrowdGuard.Api.Repositories;

public class RiskEventRepository : GenericRepository<RiskEvent>, IRiskEventRepository
{
    public RiskEventRepository(CrowdGuardDbContext context) : base(context) { }
    public async Task<RiskEvent?> GetLatestByLocationAsync(int locationId)
        => await _dbSet.Where(r => r.LocationId == locationId)
                        .OrderByDescending(r => r.Timestamp)
                        .FirstOrDefaultAsync();
}