using CrowdGuard.Api.Data;
using CrowdGuard.Api.Entities;
using CrowdGuard.Api.Interfaces;
using CrowdGuard.Api.Interfaces.Repositories;
using Microsoft.EntityFrameworkCore;

namespace CrowdGuard.Api.Repositories;

public class AlertRepository : GenericRepository<Alert>, IAlertRepository
{
    public AlertRepository(CrowdGuardDbContext context) : base(context) { }

    public async Task<IEnumerable<Alert>> GetRecentAsync(int count = 50)
        => await _dbSet.OrderByDescending(a => a.CreatedAt).Take(count).ToListAsync();
}