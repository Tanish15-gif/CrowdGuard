namespace CrowdGuard.Api.DTOs.Crowd;

public class CrowdReadingResponseDto
{
    public int ReadingId { get; set; }
    public int LocationId { get; set; }
    public string LocationName { get; set; } = default!;
    public int CrowdCount { get; set; }
    public double CrowdDensity { get; set; }
    public bool SurgeDetected { get; set; }
    public bool MovementAnomaly { get; set; }
    public double RiskScore { get; set; }
    public string RiskLevel { get; set; } = default!;
    public string AlertStatus { get; set; } = "NONE";
    public DateTime Timestamp { get; set; }
}