using System;
using System.Collections.Generic;

namespace CrowdGuard.Api.Entities;

public partial class Location
{
    public int LocationId { get; set; }

    public string LocationName { get; set; } = null!;

    public int ZoneCapacity { get; set; }

    public double? Latitude { get; set; }

    public double? Longitude { get; set; }

    public virtual ICollection<Alert> Alerts { get; set; } = new List<Alert>();

    public virtual ICollection<CrowdReading> CrowdReadings { get; set; } = new List<CrowdReading>();

    public virtual ICollection<Incident> Incidents { get; set; } = new List<Incident>();

    public virtual ICollection<RiskEvent> RiskEvents { get; set; } = new List<RiskEvent>();
}
