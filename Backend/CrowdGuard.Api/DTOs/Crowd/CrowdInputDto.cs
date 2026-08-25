namespace CrowdGuard.Api.DTOs.Crowd;

public class CrowdInputDto
{
    public int LocationId { get; set; }
    public int CrowdCount { get; set; }
    public double CrowdDensity { get; set; }
    public bool SurgeDetected { get; set; }
    public bool MovementAnomaly { get; set; }
    public double RiskScore { get; set; }
    public string RiskLevel { get; set; } = "NORMAL";
}