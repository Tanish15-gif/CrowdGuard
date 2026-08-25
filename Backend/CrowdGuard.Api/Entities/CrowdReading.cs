using System;
using System.Collections.Generic;

namespace CrowdGuard.Api.Entities;

public partial class CrowdReading
{
    public int ReadingId { get; set; }

    public int LocationId { get; set; }

    public string LocationName { get; set; } = null!;

    public int CrowdCount { get; set; }

    public double CrowdDensity { get; set; }

    public bool SurgeDetected { get; set; }

    public bool MovementAnomaly { get; set; }

    public double RiskScore { get; set; }

    public string RiskLevel { get; set; } = null!;

    public string AlertStatus { get; set; } = null!;

    public DateTime Timestamp { get; set; }

    public virtual ICollection<Alert> Alerts { get; set; } = new List<Alert>();

    public virtual Location Location { get; set; } = null!;
}
