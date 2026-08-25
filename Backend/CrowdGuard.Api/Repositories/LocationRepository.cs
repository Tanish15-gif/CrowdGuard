using CrowdGuard.Api.Data;
using CrowdGuard.Api.Entities;
using CrowdGuard.Api.Interfaces.Repositories;

namespace CrowdGuard.Api.Repositories;

public class LocationRepository : GenericRepository<Location>, ILocationRepository
{
    public LocationRepository(CrowdGuardDbContext context) : base(context) { }
}