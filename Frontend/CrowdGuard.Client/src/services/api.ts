import {
  Location,
  CrowdReadingDto,
  CrowdInputDto,
  AlertDto,
  IncidentDto,
  RiskEventDto,
  ChatRequestDto,
} from "../types/contracts";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";

export const apiClient = {
  // GET /api/locations
  async getLocations(): Promise<Location[]> {
    const res = await fetch(`${API_BASE}/locations`);
    if (!res.ok) throw new Error("Failed to fetch locations");
    return res.json() as Promise<Location[]>;
  },

  // POST /api/crowd-readings
  async postCrowdReading(
    readingInput: CrowdInputDto,
  ): Promise<CrowdReadingDto> {
    const res = await fetch(`${API_BASE}/crowd-readings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(readingInput),
    });
    if (!res.ok) throw new Error("Failed to post crowd reading");
    return res.json() as Promise<CrowdReadingDto>;
  },

  // GET /api/crowd-readings/latest?locationId={id}
  async getLatestCrowdReading(
    locationId: number,
  ): Promise<CrowdReadingDto | null> {
    const res = await fetch(
      `${API_BASE}/crowd-readings/latest?locationId=${locationId}`,
    );
    if (!res.ok) return null;
    return res.json() as Promise<CrowdReadingDto>;
  },

  // GET /api/alerts?status={status}
  async getAlerts(status?: string): Promise<AlertDto[]> {
    const query = status ? `?status=${encodeURIComponent(status)}` : "";
    const res = await fetch(`${API_BASE}/alerts${query}`);
    if (!res.ok) throw new Error("Failed to fetch alerts");
    return res.json() as Promise<AlertDto[]>;
  },

  // PATCH /api/alerts/{id}
  async acknowledgeAlert(alertId: number): Promise<AlertDto> {
    const res = await fetch(`${API_BASE}/alerts/${alertId}`, {
      method: "PATCH",
    });
    if (!res.ok) throw new Error(`Failed to acknowledge alert #${alertId}`);
    return res.json() as Promise<AlertDto>;
  },

  // GET /api/incidents
  async getIncidents(): Promise<IncidentDto[]> {
    const res = await fetch(`${API_BASE}/incidents`);
    if (!res.ok) throw new Error("Failed to fetch incidents");
    return res.json() as Promise<IncidentDto[]>;
  },

  // PATCH /api/incidents/{id}/resolve
  async resolveIncident(incidentId: number): Promise<IncidentDto> {
    const res = await fetch(`${API_BASE}/incidents/${incidentId}/resolve`, {
      method: "PATCH",
    });
    if (!res.ok) throw new Error(`Failed to resolve incident #${incidentId}`);
    return res.json() as Promise<IncidentDto>;
  },

  // GET /api/risk-events?locationId={id}&latest=true
  async getLatestRiskEvent(locationId: number): Promise<RiskEventDto | null> {
    const res = await fetch(
      `${API_BASE}/risk-events?locationId=${locationId}&latest=true`,
    );
    if (!res.ok) return null;
    return res.json() as Promise<RiskEventDto>;
  },

  // GET /api/risk-events?locationId={id}
  async getRiskEvents(locationId: number): Promise<RiskEventDto[]> {
    const res = await fetch(`${API_BASE}/risk-events?locationId=${locationId}`);
    if (!res.ok) return [];
    return res.json() as Promise<RiskEventDto[]>;
  },

  // POST /api/ai/chat
  async chatWithAi(dto: ChatRequestDto): Promise<{ reply: string }> {
    const res = await fetch(`${API_BASE}/ai/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dto),
    });
    if (!res.ok) throw new Error("Failed to send AI chat message");
    return res.json() as Promise<{ reply: string }>;
  },
};
