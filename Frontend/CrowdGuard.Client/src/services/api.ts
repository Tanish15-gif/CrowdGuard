/**
 * Typed REST API Service
 * Implements endpoints matching ASP.NET Core controllers:
 * - GET   /api/locations
 * - POST  /api/crowd-readings
 * - GET   /api/crowd-readings/latest?locationId={id}
 * - GET   /api/alerts?status=PENDING
 * - PATCH /api/alerts/{alertId}/acknowledge
 * - GET   /api/incidents
 * - PATCH /api/incidents/{incidentId}/resolve
 * - GET   /api/risk-events?locationId={id}&latest=true
 */

import {
  Location,
  CrowdReadingDto,
  AlertDto,
  IncidentDto,
  RiskEventDto,
} from '../types/contracts';
import { mockHubInstance } from './mockHub';

const USE_MOCK_API = true; // Toggle for live backend vs mock store
const API_BASE = '/api';

export const apiClient = {
  // GET /api/locations
  async getLocations(): Promise<Location[]> {
    if (USE_MOCK_API) {
      return [...mockHubInstance.locations];
    }
    const res = await fetch(`${API_BASE}/locations`);
    if (!res.ok) throw new Error('Failed to fetch locations');
    return res.json() as Promise<Location[]>;
  },

  // POST /api/crowd-readings
  async postCrowdReading(readingInput: Omit<CrowdReadingDto, 'readingId'>): Promise<CrowdReadingDto> {
    if (USE_MOCK_API) {
      const loc = mockHubInstance.locations.find((l) => l.locationId === readingInput.locationId);
      if (loc) {
        return mockHubInstance.processReadingForLocation(loc);
      }
      throw new Error('Location not found');
    }
    const res = await fetch(`${API_BASE}/crowd-readings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(readingInput),
    });
    if (!res.ok) throw new Error('Failed to post crowd reading');
    return res.json() as Promise<CrowdReadingDto>;
  },

  // GET /api/crowd-readings/latest?locationId={id}
  async getLatestCrowdReading(locationId: number): Promise<CrowdReadingDto | null> {
    if (USE_MOCK_API) {
      const matching = mockHubInstance.crowdReadings.filter((r) => r.locationId === locationId);
      return matching.length > 0 ? matching[matching.length - 1] : null;
    }
    const res = await fetch(`${API_BASE}/crowd-readings/latest?locationId=${locationId}`);
    if (!res.ok) return null;
    return res.json() as Promise<CrowdReadingDto>;
  },

  // GET /api/alerts?status=PENDING
  async getAlerts(status?: string): Promise<AlertDto[]> {
    if (USE_MOCK_API) {
      if (!status) return [...mockHubInstance.alerts];
      return mockHubInstance.alerts.filter((a) => a.status === status);
    }
    const query = status ? `?status=${encodeURIComponent(status)}` : '';
    const res = await fetch(`${API_BASE}/alerts${query}`);
    if (!res.ok) throw new Error('Failed to fetch alerts');
    return res.json() as Promise<AlertDto[]>;
  },

  // PATCH /api/alerts/{alertId}/acknowledge
  async acknowledgeAlert(alertId: number): Promise<AlertDto> {
    if (USE_MOCK_API) {
      const alert = mockHubInstance.acknowledgeAlert(alertId);
      if (!alert) throw new Error(`Alert #${alertId} not found`);
      return alert;
    }
    const res = await fetch(`${API_BASE}/alerts/${alertId}/acknowledge`, {
      method: 'PATCH',
    });
    if (!res.ok) throw new Error(`Failed to acknowledge alert #${alertId}`);
    return res.json() as Promise<AlertDto>;
  },

  // GET /api/incidents
  async getIncidents(): Promise<IncidentDto[]> {
    if (USE_MOCK_API) {
      return [...mockHubInstance.incidents];
    }
    const res = await fetch(`${API_BASE}/incidents`);
    if (!res.ok) throw new Error('Failed to fetch incidents');
    return res.json() as Promise<IncidentDto[]>;
  },

  // PATCH /api/incidents/{incidentId}/resolve
  async resolveIncident(incidentId: number): Promise<IncidentDto> {
    if (USE_MOCK_API) {
      const incident = mockHubInstance.resolveIncident(incidentId);
      if (!incident) throw new Error(`Incident #${incidentId} not found`);
      return incident;
    }
    const res = await fetch(`${API_BASE}/incidents/${incidentId}/resolve`, {
      method: 'PATCH',
    });
    if (!res.ok) throw new Error(`Failed to resolve incident #${incidentId}`);
    return res.json() as Promise<IncidentDto>;
  },

  // GET /api/risk-events?locationId={id}&latest=true
  async getLatestRiskEvent(locationId: number): Promise<RiskEventDto | null> {
    if (USE_MOCK_API) {
      const matching = mockHubInstance.riskEvents.filter((r) => r.locationId === locationId);
      return matching.length > 0 ? matching[matching.length - 1] : null;
    }
    const res = await fetch(`${API_BASE}/risk-events?locationId=${locationId}&latest=true`);
    if (!res.ok) return null;
    return res.json() as Promise<RiskEventDto>;
  },
};

