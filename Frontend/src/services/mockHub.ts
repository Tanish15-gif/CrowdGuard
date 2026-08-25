/**
 * Mock SignalR Hub Connection & In-Memory SQL Server State Store
 * Mirrors SQL Server database tables & ASP.NET Core SignalR hub behavior.
 */

import {
  Location,
  CrowdReadingDto,
  AlertDto,
  IncidentDto,
  RiskEventDto,
  RiskLevel,
  ConnectionStatus,
  ScenarioKind,
} from '../types/contracts';

// In-Memory Seeded Database (Matching SQL Server specifications)
export const initialLocations: Location[] = [
  { locationId: 1, locationName: 'Gate 1 - Main North Entrance', zoneCapacity: 1000, latitude: null, longitude: null },
  { locationId: 2, locationName: 'Gate 2 - East Concourse Plaza', zoneCapacity: 1000, latitude: null, longitude: null },
  { locationId: 3, locationName: 'Gate 3 - South Arena Gate', zoneCapacity: 1000, latitude: null, longitude: null },
  { locationId: 4, locationName: 'Gate 4 - West Transit Terminal', zoneCapacity: 1000, latitude: null, longitude: null },
];

export interface ICrowdHubConnection {
  start(): Promise<void>;
  stop(): Promise<void>;
  on(event: string, callback: (...args: unknown[]) => void): void;
  off(event: string, callback?: (...args: unknown[]) => void): void;
  invoke(methodName: string, ...args: unknown[]): Promise<unknown>;
}

export class MockHubConnection implements ICrowdHubConnection {
  private handlers: Record<string, ((...args: unknown[]) => void)[]> = {};
  private timer: number | null = null;
  private isRunning: boolean = false;
  public connectionStatus: ConnectionStatus = 'disconnected';

  // In-Memory DB Tables
  public locations: Location[] = [...initialLocations];
  public crowdReadings: CrowdReadingDto[] = [];
  public alerts: AlertDto[] = [];
  public incidents: IncidentDto[] = [];
  public riskEvents: RiskEventDto[] = [];

  private readingIdCounter = 1;
  private alertIdCounter = 1;
  private incidentIdCounter = 1;
  private riskEventIdCounter = 1;

  // Active state per location
  private locationState: Record<number, { count: number; surge: boolean; movement: boolean }> = {
    1: { count: 125, surge: false, movement: false },
    2: { count: 90, surge: false, movement: false },
    3: { count: 145, surge: false, movement: false },
    4: { count: 105, surge: false, movement: false },
  };

  constructor() {
    this.seedInitialReadings();
  }

  private seedInitialReadings(): void {
    const now = Date.now();
    // Seed 15 historical points per gate so the trend graphs are populated immediately
    for (let pointIdx = 15; pointIdx >= 0; pointIdx--) {
      const timestamp = new Date(now - pointIdx * 3000).toISOString();

      this.locations.forEach((loc) => {
        const baseCount = this.locationState[loc.locationId].count;
        const drift = Math.floor(Math.sin(pointIdx + loc.locationId) * 12);
        const count = Math.max(30, Math.min(loc.zoneCapacity, baseCount + drift));
        const density = Number(((count / loc.zoneCapacity) * 100).toFixed(1));
        const riskLevel: RiskLevel = density >= 60 ? 'HIGH' : density >= 40 ? 'MODERATE' : 'NORMAL';
        const riskScore = Number((density * 0.4).toFixed(1));

        const reading: CrowdReadingDto = {
          readingId: this.readingIdCounter++,
          locationId: loc.locationId,
          locationName: loc.locationName,
          crowdCount: count,
          crowdDensity: density,
          surgeDetected: false,
          movementAnomaly: false,
          riskScore,
          riskLevel,
          alertStatus: 'NONE',
          timestamp,
        };
        this.crowdReadings.push(reading);

        this.riskEvents.push({
          riskEventId: this.riskEventIdCounter++,
          locationId: loc.locationId,
          densityScore: Number((density * 0.35).toFixed(1)),
          surgeScore: 0,
          movementScore: 0,
          zoneCapacityScore: Number(((count / loc.zoneCapacity) * 20).toFixed(1)),
          finalRiskScore: riskScore,
          timestamp,
        });
      });
    }
  }

  public async start(): Promise<void> {
    this.isRunning = true;
    this.setConnectionStatus('connected');
    this.startTelemetryLoop();
  }

  public async stop(): Promise<void> {
    this.isRunning = false;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.setConnectionStatus('disconnected');
  }

  public on(event: string, callback: (...args: unknown[]) => void): void {
    if (!this.handlers[event]) {
      this.handlers[event] = [];
    }
    this.handlers[event].push(callback);
  }

  public off(event: string, callback?: (...args: unknown[]) => void): void {
    if (!this.handlers[event]) return;
    if (!callback) {
      delete this.handlers[event];
    } else {
      this.handlers[event] = this.handlers[event].filter((cb) => cb !== callback);
    }
  }

  private emit(event: string, ...args: unknown[]): void {
    const callbacks = this.handlers[event] || [];
    callbacks.forEach((cb) => cb(...args));
  }

  private setConnectionStatus(status: ConnectionStatus): void {
    this.connectionStatus = status;
    this.emit('onConnectionStatusChanged', status);
  }

  public async invoke(methodName: string, ...args: unknown[]): Promise<unknown> {
    if (methodName === 'simulateScenario') {
      const scenario = args[0] as ScenarioKind;
      const targetLocationId = (args[1] as number) || 1;
      return this.handleScenario(scenario, targetLocationId);
    }
    return null;
  }

  private startTelemetryLoop(): void {
    if (this.timer) clearInterval(this.timer);

    this.timer = window.setInterval(() => {
      if (!this.isRunning) return;

      // Telemetry update for each location
      this.locations.forEach((loc) => {
        const state = this.locationState[loc.locationId];

        // Subtle realistic drift unless in an active surge
        if (!state.surge) {
          const delta = Math.floor((Math.random() - 0.48) * 8);
          state.count = Math.max(30, Math.min(loc.zoneCapacity, state.count + delta));
        }

        this.processReadingForLocation(loc);
      });
    }, 2500);
  }

  public processReadingForLocation(loc: Location): CrowdReadingDto {
    const state = this.locationState[loc.locationId];
    const density = Number(((state.count / loc.zoneCapacity) * 100).toFixed(1));

    let riskLevel: RiskLevel = 'NORMAL';
    let riskScore = Number((density * 0.4).toFixed(1));
    const reasons: string[] = [];

    if (density >= 85 || (state.surge && state.count > 700)) {
      riskLevel = 'CRITICAL';
      riskScore = Number((85 + Math.random() * 14).toFixed(1));
      reasons.push('Extreme crowd compression (>85%)');
    } else if (density >= 60 || state.surge) {
      riskLevel = 'HIGH';
      riskScore = Number((65 + Math.random() * 15).toFixed(1));
      reasons.push('High density threshold exceeded (>60%)');
    } else if (density >= 40 || state.movement) {
      riskLevel = 'MODERATE';
      riskScore = Number((40 + Math.random() * 15).toFixed(1));
      reasons.push('Moderate density elevation');
    }

    if (state.surge) {
      reasons.push('Sudden crowd surge velocity');
    }
    if (state.movement) {
      reasons.push('Abnormal bi-directional movement anomaly');
    }

    let alertStatus: 'NONE' | 'PENDING' | 'ACKNOWLEDGED' = 'NONE';
    const pendingAlert = this.alerts.find(
      (a) => a.locationId === loc.locationId && a.status === 'PENDING'
    );
    const ackAlert = this.alerts.find(
      (a) => a.locationId === loc.locationId && a.status === 'ACKNOWLEDGED'
    );

    if (pendingAlert) {
      alertStatus = 'PENDING';
    } else if (ackAlert) {
      alertStatus = 'ACKNOWLEDGED';
    } else if (riskLevel === 'HIGH' || riskLevel === 'CRITICAL') {
      alertStatus = 'PENDING';
    }

    const reading: CrowdReadingDto = {
      readingId: this.readingIdCounter++,
      locationId: loc.locationId,
      locationName: loc.locationName,
      crowdCount: state.count,
      crowdDensity: density,
      surgeDetected: state.surge,
      movementAnomaly: state.movement,
      riskScore,
      riskLevel,
      alertStatus,
      timestamp: new Date().toISOString(),
    };

    this.crowdReadings.push(reading);
    if (this.crowdReadings.length > 200) {
      this.crowdReadings.shift();
    }

    // Record RiskEvent
    const densityScore = Number((density * 0.4).toFixed(1));
    const surgeScore = state.surge ? Number((25 + Math.random() * 10).toFixed(1)) : 0;
    const movementScore = state.movement ? Number((20 + Math.random() * 10).toFixed(1)) : 0;
    const capacityScore = Number(((state.count / loc.zoneCapacity) * 20).toFixed(1));
    const finalRiskScore = Math.min(100, Number((densityScore + surgeScore + movementScore + capacityScore).toFixed(1)));

    const riskEvent: RiskEventDto = {
      riskEventId: this.riskEventIdCounter++,
      locationId: loc.locationId,
      densityScore,
      surgeScore,
      movementScore,
      zoneCapacityScore: capacityScore,
      finalRiskScore,
      timestamp: reading.timestamp,
    };
    this.riskEvents.push(riskEvent);

    // Trigger Alert if threshold exceeded and not already alerted
    if ((riskLevel === 'HIGH' || riskLevel === 'CRITICAL') && !pendingAlert && !ackAlert) {
      const newAlert: AlertDto = {
        alertId: this.alertIdCounter++,
        locationId: loc.locationId,
        readingId: reading.readingId,
        riskLevel,
        riskScore: finalRiskScore,
        reason: reasons.length > 0 ? reasons.join(', ') : 'Safety threshold exceeded',
        status: 'PENDING',
        createdAt: reading.timestamp,
        acknowledgedAt: null,
      };
      this.alerts.push(newAlert);
      this.emit('onNewAlert', newAlert);
    }

    this.emit('onCrowdUpdate', reading);
    return reading;
  }

  public handleScenario(kind: ScenarioKind, targetLocationId: number = 1): void {
    const loc = this.locations.find((l) => l.locationId === targetLocationId) || this.locations[0];
    const state = this.locationState[loc.locationId];

    if (kind === 'normal') {
      state.count = 120;
      state.surge = false;
      state.movement = false;
      this.processReadingForLocation(loc);
    } else if (kind === 'high') {
      state.count = 640;
      state.surge = false;
      state.movement = false;
      this.processReadingForLocation(loc);
    } else if (kind === 'surge') {
      // Ramp sequence: 120 -> 250 -> 500 -> 800
      state.count = 260;
      state.surge = true;
      state.movement = true;
      this.processReadingForLocation(loc);

      setTimeout(() => {
        state.count = 540;
        this.processReadingForLocation(loc);
      }, 1000);

      setTimeout(() => {
        state.count = 840;
        this.processReadingForLocation(loc);
      }, 2000);
    } else if (kind === 'critical') {
      state.count = 940;
      state.surge = true;
      state.movement = true;
      this.processReadingForLocation(loc);
    }
  }

  // Action methods mirroring REST endpoints for in-memory sync
  public acknowledgeAlert(alertId: number): AlertDto | null {
    const alert = this.alerts.find((a) => a.alertId === alertId);
    if (!alert) return null;

    alert.status = 'ACKNOWLEDGED';
    alert.acknowledgedAt = new Date().toISOString();

    // Auto-create Incident (CG-00N) in status 'ACTIVE'
    const loc = this.locations.find((l) => l.locationId === alert.locationId);
    const incidentCode = `CG-${String(this.incidentIdCounter).padStart(3, '0')}`;
    const newIncident: IncidentDto = {
      incidentId: this.incidentIdCounter++,
      incidentCode,
      locationId: alert.locationId,
      locationName: loc?.locationName || `Location #${alert.locationId}`,
      alertId: alert.alertId,
      riskLevel: alert.riskLevel,
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
      resolvedAt: null,
    };

    this.incidents.push(newIncident);

    this.emit('onAlertAcknowledged', alert);
    this.emit('onIncidentCreated', newIncident);

    // Refresh location reading alertStatus
    if (loc) {
      this.processReadingForLocation(loc);
    }

    return alert;
  }

  public resolveIncident(incidentId: number): IncidentDto | null {
    const incident = this.incidents.find((i) => i.incidentId === incidentId);
    if (!incident) return null;

    incident.status = 'RESOLVED';
    incident.resolvedAt = new Date().toISOString();

    // If there's an associated alert, mark it resolved
    if (incident.alertId) {
      const alert = this.alerts.find((a) => a.alertId === incident.alertId);
      if (alert) {
        alert.status = 'RESOLVED';
      }
    }

    // Reset location surge flags
    const state = this.locationState[incident.locationId];
    if (state) {
      state.surge = false;
      state.movement = false;
      state.count = Math.min(state.count, 220); // Normalized
    }

    const loc = this.locations.find((l) => l.locationId === incident.locationId);
    if (loc) {
      this.processReadingForLocation(loc);
    }

    this.emit('onIncidentResolved', incident);
    return incident;
  }
}

// Global Singleton for mock execution
export const mockHubInstance = new MockHubConnection();
