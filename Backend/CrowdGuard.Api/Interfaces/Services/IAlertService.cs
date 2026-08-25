using CrowdGuard.Api.Entities;

namespace CrowdGuard.Api.Interfaces.Services;

public interface IAlertService
{
    Task<IEnumerable<Alert>> GetRecentAlertsAsync();
    Task<Alert> AcknowledgeAsync(int alertId);
}