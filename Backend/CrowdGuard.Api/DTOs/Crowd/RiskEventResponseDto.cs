namespace CrowdGuard.Api.DTOs.Crowd;

public class RiskEventResponseDto
{
    public int RiskEventId { get; set; }
    public int LocationId { get; set; }
    public double DensityScore { get; set; }
    public double SurgeScore { get; set; }
    public double MovementScore { get; set; }
    public double ZoneCapacityScore { get; set; }
    public double FinalRiskScore { get; set; }
    public DateTime Timestamp { get; set; }
}