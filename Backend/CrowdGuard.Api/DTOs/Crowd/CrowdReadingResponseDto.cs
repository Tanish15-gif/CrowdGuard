namespace CrowdGuard.Api.DTOs.Crowd;

public class CrowdReadingResponseDto
{
    public int ReadingId { get; set; }
    public int LocationId { get; set; }
    public string LocationName { get; set; } = default!;
    public int CrowdCount { get; set; }
    public double CrowdDensity { get; set; }
    public string RiskLevel { get; set; } = default!;
    public double RiskScore { get; set; }
    public DateTime Timestamp { get; set; }
    public bool AlertCreated { get; set; }
    public bool IncidentCreated { get; set; }
    public string? IncidentCode { get; set; }
}