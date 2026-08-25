using CrowdGuard.Api.DTOs.Crowd;
using CrowdGuard.Api.Entities;
using CrowdGuard.Api.Exceptions;
using CrowdGuard.Api.Hubs;
using CrowdGuard.Api.Interfaces.Repositories;
using CrowdGuard.Api.Interfaces.Services;
using Microsoft.AspNetCore.SignalR;

namespace CrowdGuard.Api.Services;

public class CrowdService : ICrowdService
{
    private readonly ICrowdReadingRepository _readingRepo;
    private readonly ILocationRepository _locationRepo;
    private readonly IAlertRepository _alertRepo;
    private readonly IIncidentRepository _incidentRepo;
    private readonly IHubContext<CrowdHub> _hub;
    private readonly IGroqService _groqService;

    public CrowdService
    (
        ICrowdReadingRepository readingRepo,
        ILocationRepository locationRepo,
        IAlertRepository alertRepo,
        IIncidentRepository incidentRepo,
        IHubContext<CrowdHub> hub,
        IGroqService groqService
    )
    {
        _readingRepo = readingRepo;
        _locationRepo = locationRepo;
        _alertRepo = alertRepo;
        _incidentRepo = incidentRepo;
        _hub = hub;
        _groqService = groqService;
    }

    public async Task<CrowdReadingResponseDto> ProcessReadingAsync(CrowdInputDto dto)
    {
        var location = await _locationRepo.GetByIdAsync(dto.LocationId)
            ?? throw new NotFoundException($"Location {dto.LocationId} not found");

        var reading = new CrowdReading
        {
            LocationId = dto.LocationId,
            LocationName = location.LocationName,
            CrowdCount = dto.CrowdCount,
            CrowdDensity = dto.CrowdDensity,
            SurgeDetected = dto.SurgeDetected,
            MovementAnomaly = dto.MovementAnomaly,
            RiskScore = dto.RiskScore,
            RiskLevel = dto.RiskLevel,
            AlertStatus = "NONE",
            Timestamp = DateTime.UtcNow
        };

        await _readingRepo.AddAsync(reading);
        await _readingRepo.SaveChangesAsync();

        await _hub.Clients.All.SendAsync("ReceiveCrowdUpdate", reading);

        var response = new CrowdReadingResponseDto
        {
            ReadingId = reading.ReadingId,
            LocationId = reading.LocationId,
            LocationName = reading.LocationName,
            CrowdCount = reading.CrowdCount,
            CrowdDensity = reading.CrowdDensity,
            RiskLevel = reading.RiskLevel,
            RiskScore = reading.RiskScore,
            Timestamp = reading.Timestamp
        };

        if (dto.RiskLevel is "HIGH" or "CRITICAL")
        {
            var alert = await CreateAlertAsync(dto, reading);
            response.AlertCreated = true;

            reading.AlertStatus = "PENDING";
            await _readingRepo.SaveChangesAsync();

            if (dto.RiskLevel == "CRITICAL")
            {
                var incident = await CreateIncidentAsync(dto, alert);
                response.IncidentCreated = true;
                response.IncidentCode = incident.IncidentCode;
            }
        }

        return response;
    }
    private async Task<Alert> CreateAlertAsync(CrowdInputDto dto, CrowdReading reading)
    {
        var reason = await _groqService.GenerateRiskExplanationAsync(dto, reading.LocationName);

        var alert = new Alert
        {
            LocationId = dto.LocationId,
            ReadingId = reading.ReadingId,
            RiskLevel = dto.RiskLevel,
            RiskScore = dto.RiskScore,
            Reason = reason,
            Status = "PENDING",
            CreatedAt = DateTime.UtcNow
        };

        await _alertRepo.AddAsync(alert);
        await _alertRepo.SaveChangesAsync();

        await _hub.Clients.All.SendAsync("ReceiveAlert", alert);
        return alert;
    }

    private async Task<Incident> CreateIncidentAsync(CrowdInputDto dto, Alert alert)
    {
        var count = await _incidentRepo.GetCountAsync() + 1;

        var incident = new Incident
        {
            IncidentCode = $"CG-{count:D3}",
            LocationId = dto.LocationId,
            AlertId = alert.AlertId,
            RiskLevel = dto.RiskLevel,
            Status = "ACTIVE",
            CreatedAt = DateTime.UtcNow
        };

        await _incidentRepo.AddAsync(incident);
        await _incidentRepo.SaveChangesAsync();

        await _hub.Clients.All.SendAsync("ReceiveIncident", incident);
        return incident;
    }
}