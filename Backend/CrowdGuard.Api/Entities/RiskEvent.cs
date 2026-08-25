using System;
using System.Collections.Generic;

namespace CrowdGuard.Api.Entities;

public partial class RiskEvent
{
    public int RiskEventId { get; set; }

    public int LocationId { get; set; }

    public double? DensityScore { get; set; }

    public double? SurgeScore { get; set; }

    public double? MovementScore { get; set; }

    public double? ZoneCapacityScore { get; set; }

    public double? FinalRiskScore { get; set; }

    public DateTime Timestamp { get; set; }

    public virtual Location Location { get; set; } = null!;
}
