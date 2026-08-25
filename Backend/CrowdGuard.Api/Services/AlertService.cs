using CrowdGuard.Api.Entities;
using CrowdGuard.Api.Exceptions;
using CrowdGuard.Api.Hubs;
using CrowdGuard.Api.Interfaces;
using CrowdGuard.Api.Interfaces.Repositories;
using CrowdGuard.Api.Interfaces.Services;
using Microsoft.AspNetCore.SignalR;

namespace CrowdGuard.Api.Services;

public class AlertService : IAlertService
{
    private readonly IAlertRepository _alertRepo;
    private readonly IHubContext<CrowdHub> _hub;

    public AlertService(IAlertRepository alertRepo, IHubContext<CrowdHub> hub)
    {
        _alertRepo = alertRepo;
        _hub = hub;
    }

    public async Task<IEnumerable<Alert>> GetRecentAlertsAsync(string? status = null)
    {
        var alerts = await _alertRepo.GetAllAsync();
        return status == null ? alerts : alerts.Where(a => a.Status == status);
    }

    public async Task<Alert> AcknowledgeAsync(int alertId)
    {
        var alert = await _alertRepo.GetByIdAsync(alertId)
            ?? throw new NotFoundException($"Alert {alertId} not found");

        alert.Status = "ACKNOWLEDGED";
        alert.AcknowledgedAt = DateTime.UtcNow;
        _alertRepo.Update(alert);
        await _alertRepo.SaveChangesAsync();

        await _hub.Clients.All.SendAsync("onAlertAcknowledged", alert);
        return alert;
    }
}