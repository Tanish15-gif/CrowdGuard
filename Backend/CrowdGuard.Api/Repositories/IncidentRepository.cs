using CrowdGuard.Api.Data;
using CrowdGuard.Api.Entities;
using CrowdGuard.Api.Interfaces.Repositories;
using Microsoft.EntityFrameworkCore;

namespace CrowdGuard.Api.Repositories;

public class IncidentRepository : GenericRepository<Incident>, IIncidentRepository
{
    public IncidentRepository(CrowdGuardDbContext context) : base(context) { }

    public async Task<int> GetCountAsync() => await _dbSet.CountAsync();
}