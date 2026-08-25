using CrowdGuard.Api.Entities;

namespace CrowdGuard.Api.Interfaces.Services;

public interface IAlertService
{
    Task<IEnumerable<Alert>> GetRecentAlertsAsync(string? status = null);
    Task<Alert> AcknowledgeAsync(int alertId);
}