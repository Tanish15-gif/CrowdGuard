using System;
using System.Collections.Generic;

namespace CrowdGuard.Api.Entities;

public partial class Alert
{
    public int AlertId { get; set; }

    public int LocationId { get; set; }

    public int? ReadingId { get; set; }

    public string RiskLevel { get; set; } = null!;

    public double RiskScore { get; set; }

    public string? Reason { get; set; }

    public string Status { get; set; } = null!;

    public DateTime CreatedAt { get; set; }

    public DateTime? AcknowledgedAt { get; set; }

    public virtual ICollection<Incident> Incidents { get; set; } = new List<Incident>();

    public virtual Location Location { get; set; } = null!;

    public virtual CrowdReading? Reading { get; set; }
}
