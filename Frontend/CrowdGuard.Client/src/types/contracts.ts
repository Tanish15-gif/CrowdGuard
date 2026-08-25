/**
 * CROWDGUARD AI - Core Data Contracts
 * Exactly mirrors SQL Server schema & ASP.NET Core API DTOs (camelCase)
 */

export interface Location {
  locationId: number;
  locationName: string;
  zoneCapacity: number;
  latitude: number | null;
  longitude: number | null;
}

export type RiskLevel = "NORMAL" | "MODERATE" | "HIGH" | "CRITICAL";
export type AlertStatus = "NONE" | "PENDING" | "ACKNOWLEDGED";
export type AlertEntityStatus = "PENDING" | "ACKNOWLEDGED" | "RESOLVED";
export type IncidentStatus = "ACTIVE" | "RESOLVED";
export type ConnectionStatus = "connected" | "reconnecting" | "disconnected";

export interface CrowdReadingDto {
  readingId: number;
  locationId: number;
  locationName: string;
  crowdCount: number;
  crowdDensity: number;
  surgeDetected: boolean;
  movementAnomaly: boolean;
  riskScore: number;
  riskLevel: RiskLevel;
  alertStatus: AlertStatus;
  timestamp: string;
}

export interface AlertDto {
  alertId: number;
  locationId: number;
  readingId: number | null;
  riskLevel: RiskLevel;
  riskScore: number;
  reason: string; // comma-separated, e.g. "High density, Sudden surge"
  status: AlertEntityStatus;
  createdAt: string;
  acknowledgedAt: string | null;
}

export interface IncidentDto {
  incidentId: number;
  incidentCode: string; // e.g. "CG-001"
  locationId: number;
  locationName?: string; // Augmented client-side or joined from Locations
  alertId: number | null;
  riskLevel: string;
  status: IncidentStatus;
  createdAt: string;
  resolvedAt: string | null;
}

export interface RiskEventDto {
  riskEventId: number;
  locationId: number;
  densityScore: number;
  surgeScore: number;
  movementScore: number;
  zoneCapacityScore: number;
  finalRiskScore: number;
  timestamp: string;
}

export type ScenarioKind = "normal" | "high" | "surge" | "critical";

export interface CrowdInputDto {
  locationId: number;
  crowdCount: number;
  crowdDensity: number;
  surgeDetected: boolean;
  movementAnomaly: boolean;
  riskScore: number;
  riskLevel: string;
}

export interface ChatRequestDto {
  message: string;
  contextJson?: string | null;
}
