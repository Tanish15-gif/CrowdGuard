using CrowdGuard.Api.Entities;
using CrowdGuard.Api.Exceptions;
using CrowdGuard.Api.Hubs;
using CrowdGuard.Api.Interfaces.Repositories;
using CrowdGuard.Api.Interfaces.Services;
using Microsoft.AspNetCore.SignalR;

namespace CrowdGuard.Api.Services;

public class IncidentService : IIncidentService
{
    private readonly IIncidentRepository _incidentRepo;
    private readonly IAlertRepository _alertRepo;
    private readonly IHubContext<CrowdHub> _hub;

    public IncidentService(IIncidentRepository incidentRepo, IAlertRepository alertRepo, IHubContext<CrowdHub> hub)
    {
        _incidentRepo = incidentRepo;
        _alertRepo = alertRepo;
        _hub = hub;
    }

    public async Task<IEnumerable<Incident>> GetAllAsync() => await _incidentRepo.GetAllAsync();

    public async Task<Incident> ResolveAsync(int incidentId)
    {
        var incident = await _incidentRepo.GetByIdAsync(incidentId)
            ?? throw new NotFoundException($"Incident {incidentId} not found");

        incident.Status = "RESOLVED";
        incident.ResolvedAt = DateTime.UtcNow;
        _incidentRepo.Update(incident);
        await _incidentRepo.SaveChangesAsync();

        if (incident.AlertId.HasValue)
        {
            var alert = await _alertRepo.GetByIdAsync(incident.AlertId.Value);
            if (alert != null)
            {
                alert.Status = "RESOLVED";
                _alertRepo.Update(alert);
                await _alertRepo.SaveChangesAsync();
            }
        }

        // renamed to match frontend
        await _hub.Clients.All.SendAsync("onIncidentResolved", incident);
        return incident;
    }
}