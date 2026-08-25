using System;
using System.Collections.Generic;

namespace CrowdGuard.Api.Entities;

public partial class Incident
{
    public int IncidentId { get; set; }

    public string IncidentCode { get; set; } = null!;

    public int LocationId { get; set; }

    public int? AlertId { get; set; }

    public string RiskLevel { get; set; } = null!;

    public string Status { get; set; } = null!;

    public DateTime CreatedAt { get; set; }

    public DateTime? ResolvedAt { get; set; }

    public virtual Alert? Alert { get; set; }

    public virtual Location Location { get; set; } = null!;
}
