using CrowdGuard.Api.Data;
using CrowdGuard.Api.Interfaces.Repositories;
using Microsoft.EntityFrameworkCore;

namespace CrowdGuard.Api.Repositories;

public class GenericRepository<T> : IGenericRepository<T> where T : class
{
    protected readonly CrowdGuardDbContext _dbContext;
    protected readonly DbSet<T> _dbSet;
    public GenericRepository(CrowdGuardDbContext dbContext)
    {
        _dbContext = dbContext;
        _dbSet = dbContext.Set<T>();
    }
    public async Task AddAsync(T entity)
    {
        await _dbSet.AddAsync(entity);
    }

    public async Task<IEnumerable<T>> GetAllAsync() => await _dbSet.ToListAsync();

    public async Task<T?> GetByIdAsync(int id) => await _dbSet.FindAsync(id);

    public async Task<bool> SaveChangesAsync() => await _dbContext.SaveChangesAsync() > 0;

    public void Update(T entity)
    {
        _dbSet.Update(entity);
    }
}