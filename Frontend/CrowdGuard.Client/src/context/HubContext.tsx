import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useMemo,
  useCallback,
} from "react";
import {
  Location,
  CrowdReadingDto,
  AlertDto,
  IncidentDto,
  RiskEventDto,
  ConnectionStatus,
  ScenarioKind,
} from "../types/contracts";
import { createHubConnection } from "../services/hubConnection";
import { apiClient } from "../services/api";
import { audioService } from "../services/audioService";

interface HubContextType {
  connectionStatus: ConnectionStatus;
  locations: Location[];
  selectedLocationId: number;
  setSelectedLocationId: (id: number) => void;
  selectedLocation: Location | undefined;
  selectedReading: CrowdReadingDto | undefined;
  selectedRiskEvent: RiskEventDto | undefined;
  latestReadings: Record<number, CrowdReadingDto>;
  historyReadings: Record<number, CrowdReadingDto[]>;
  pendingAlerts: AlertDto[];
  incidents: IncidentDto[];
  latestRiskEvents: Record<number, RiskEventDto>;
  isMuted: boolean;
  toggleMute: () => void;
  acknowledgeAlert: (alertId: number) => Promise<void>;
  resolveIncident: (incidentId: number) => Promise<void>;
  simulateScenario: (kind: ScenarioKind, locationId?: number) => Promise<void>;
  pushLiveTelemetry: (reading: CrowdReadingDto) => void;
}

const HubContext = createContext<HubContextType | undefined>(undefined);

export const HubProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [connectionStatus, setConnectionStatus] =
    useState<ConnectionStatus>("disconnected");
  const [locations, setLocations] = useState<Location[]>([]);
  const [selectedLocationId, setSelectedLocationId] = useState<number>(1);
  const [latestReadings, setLatestReadings] = useState<
    Record<number, CrowdReadingDto>
  >({});
  const [historyReadings, setHistoryReadings] = useState<
    Record<number, CrowdReadingDto[]>
  >({});
  const [pendingAlerts, setPendingAlerts] = useState<AlertDto[]>([]);
  const [incidents, setIncidents] = useState<IncidentDto[]>([]);
  const [latestRiskEvents, setLatestRiskEvents] = useState<
    Record<number, RiskEventDto>
  >({});
  const [isMuted, setIsMuted] = useState<boolean>(() => audioService.isMuted());

  const hubConnection = useMemo(() => createHubConnection(false), []);

  // Initial Load from API
  useEffect(() => {
    async function loadInitialData() {
      try {
        const [locs, alerts, incs] = await Promise.all([
          apiClient.getLocations(),
          apiClient.getAlerts("PENDING"),
          apiClient.getIncidents(),
        ]);
        setLocations(locs);
        setPendingAlerts(alerts);
        setIncidents(incs);

        if (locs.length > 0) {
          setSelectedLocationId(locs[0].locationId);

          const initReadings: Record<number, CrowdReadingDto> = {};
          const initHistory: Record<number, CrowdReadingDto[]> = {};
          const initRisks: Record<number, RiskEventDto> = {};

          await Promise.all(
            locs.map(async (l) => {
              try {
                const [reading, risk] = await Promise.all([
                  apiClient.getLatestCrowdReading(l.locationId),
                  apiClient.getLatestRiskEvent(l.locationId),
                ]);

                if (reading) {
                  initReadings[l.locationId] = reading;
                  initHistory[l.locationId] = [reading];
                }
                if (risk) {
                  initRisks[l.locationId] = risk;
                }
              } catch (e) {
                console.warn(
                  `Could not load latest data for location ${l.locationId}:`,
                  e,
                );
              }
            }),
          );

          setLatestReadings(initReadings);
          setHistoryReadings(initHistory);
          setLatestRiskEvents(initRisks);
        }
      } catch (err) {
        console.error("Failed to load initial API data:", err);
      }
    }
    loadInitialData();
  }, []);

  // SignalR Subscriptions
  useEffect(() => {
    const handleConnectionStatus = (status: unknown) => {
      setConnectionStatus(status as ConnectionStatus);
    };

    const handleCrowdUpdate = (data: unknown) => {
      const reading = data as CrowdReadingDto;
      setLatestReadings((prev) => ({ ...prev, [reading.locationId]: reading }));
      setHistoryReadings((prev) => {
        const current = prev[reading.locationId] || [];
        const next = [...current, reading];
        if (next.length > 30) next.shift(); // Keep last 30 points for trend
        return { ...prev, [reading.locationId]: next };
      });

      // Sound notification based on risk level
      if (reading.riskLevel === "CRITICAL" || reading.riskLevel === "HIGH") {
        audioService.playAlert(reading.riskLevel);
      }

      // Refresh risk event
      apiClient.getLatestRiskEvent(reading.locationId).then((re) => {
        if (re) {
          setLatestRiskEvents((prev) => ({
            ...prev,
            [reading.locationId]: re,
          }));
        }
      });
    };

    const handleNewAlert = (data: unknown) => {
      const alert = data as AlertDto;
      setPendingAlerts((prev) => {
        if (prev.some((a) => a.alertId === alert.alertId)) return prev;
        return [alert, ...prev];
      });
      audioService.playAlert(alert.riskLevel, true);
    };

    const handleAlertAcknowledged = (data: unknown) => {
      const alert = data as AlertDto;
      setPendingAlerts((prev) =>
        prev.filter((a) => a.alertId !== alert.alertId),
      );
    };

    const handleIncidentCreated = (data: unknown) => {
      const incident = data as IncidentDto;
      setIncidents((prev) => {
        if (prev.some((i) => i.incidentId === incident.incidentId)) return prev;
        return [incident, ...prev];
      });
    };

    const handleIncidentResolved = (data: unknown) => {
      const resolved = data as IncidentDto;
      setIncidents((prev) =>
        prev.map((i) => (i.incidentId === resolved.incidentId ? resolved : i)),
      );
    };

    hubConnection.on("onConnectionStatusChanged", handleConnectionStatus);
    hubConnection.on("onCrowdUpdate", handleCrowdUpdate);
    hubConnection.on("onNewAlert", handleNewAlert);
    hubConnection.on("onAlertAcknowledged", handleAlertAcknowledged);
    hubConnection.on("onIncidentCreated", handleIncidentCreated);
    hubConnection.on("onIncidentResolved", handleIncidentResolved);

    hubConnection.start();

    return () => {
      hubConnection.off("onConnectionStatusChanged", handleConnectionStatus);
      hubConnection.off("onCrowdUpdate", handleCrowdUpdate);
      hubConnection.off("onNewAlert", handleNewAlert);
      hubConnection.off("onAlertAcknowledged", handleAlertAcknowledged);
      hubConnection.off("onIncidentCreated", handleIncidentCreated);
      hubConnection.off("onIncidentResolved", handleIncidentResolved);
      hubConnection.stop();
    };
  }, [hubConnection]);

  // Live telemetry push for sub-second synchronization
  const pushLiveTelemetry = useCallback((reading: CrowdReadingDto) => {
    setLatestReadings((prev) => ({ ...prev, [reading.locationId]: reading }));
    setHistoryReadings((prev) => {
      const current = prev[reading.locationId] || [];
      const next = [...current, reading];
      if (next.length > 30) next.shift();
      return { ...prev, [reading.locationId]: next };
    });
  }, []);

  // Resilient fallback polling for active location
  // Only updates if DB reading is newer than current live-pushed reading
  useEffect(() => {
    let isMounted = true;
    const pollActiveLocation = async () => {
      if (!selectedLocationId) return;
      try {
        const [reading, risk] = await Promise.all([
          apiClient.getLatestCrowdReading(selectedLocationId),
          apiClient.getLatestRiskEvent(selectedLocationId),
        ]);
        if (!isMounted) return;

        if (reading) {
          setLatestReadings((prev) => {
            const current = prev[selectedLocationId];
            // Skip if current live-pushed reading is fresher than DB reading
            if (current) {
              const currentTs = new Date(current.timestamp).getTime();
              const dbTs = new Date(reading.timestamp).getTime();
              if (currentTs >= dbTs) return prev;
            }
            setHistoryReadings((hPrev) => {
              const hist = hPrev[selectedLocationId] || [];
              const nextHist = [...hist, reading];
              if (nextHist.length > 30) nextHist.shift();
              return { ...hPrev, [selectedLocationId]: nextHist };
            });
            return { ...prev, [selectedLocationId]: reading };
          });
        }
        if (risk) {
          setLatestRiskEvents((prev) => ({
            ...prev,
            [selectedLocationId]: risk,
          }));
        }
      } catch (err) {
        console.warn("Telemetry fallback polling warning:", err);
      }
    };

    const interval = setInterval(pollActiveLocation, 2000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [selectedLocationId]);

  const toggleMute = useCallback(() => {
    const nextState = audioService.toggleMute();
    setIsMuted(nextState);
  }, []);

  const acknowledgeAlert = useCallback(async (alertId: number) => {
    try {
      await apiClient.acknowledgeAlert(alertId);
      setPendingAlerts((prev) => prev.filter((a) => a.alertId !== alertId));
      const [alerts, incs] = await Promise.all([
        apiClient.getAlerts("PENDING"),
        apiClient.getIncidents(),
      ]);
      setPendingAlerts(alerts);
      setIncidents(incs);
    } catch (err) {
      console.error("Failed to acknowledge alert:", err);
    }
  }, []);

  const resolveIncident = useCallback(async (incidentId: number) => {
    try {
      await apiClient.resolveIncident(incidentId);
      const [alerts, incs] = await Promise.all([
        apiClient.getAlerts("PENDING"),
        apiClient.getIncidents(),
      ]);
      setPendingAlerts(alerts);
      setIncidents(incs);
    } catch (err) {
      console.error("Failed to resolve incident:", err);
    }
  }, []);

  const simulateScenario = useCallback(
    async (kind: ScenarioKind, locationId?: number) => {
      const locId = locationId ?? selectedLocationId;
      const loc = locations.find((l) => l.locationId === locId);
      const cap = loc?.zoneCapacity || 1000;

      try {
        if (kind === "normal") {
          await apiClient.postCrowdReading({
            locationId: locId,
            crowdCount: 120,
            crowdDensity: Number(((120 / cap) * 100).toFixed(1)),
            surgeDetected: false,
            movementAnomaly: false,
            riskScore: 4.8,
            riskLevel: "NORMAL",
          });
        } else if (kind === "high") {
          await apiClient.postCrowdReading({
            locationId: locId,
            crowdCount: 640,
            crowdDensity: Number(((640 / cap) * 100).toFixed(1)),
            surgeDetected: false,
            movementAnomaly: false,
            riskScore: 68.0,
            riskLevel: "HIGH",
          });
        } else if (kind === "surge") {
          await apiClient.postCrowdReading({
            locationId: locId,
            crowdCount: 260,
            crowdDensity: Number(((260 / cap) * 100).toFixed(1)),
            surgeDetected: true,
            movementAnomaly: true,
            riskScore: 55.0,
            riskLevel: "MODERATE",
          });

          setTimeout(async () => {
            try {
              await apiClient.postCrowdReading({
                locationId: locId,
                crowdCount: 540,
                crowdDensity: Number(((540 / cap) * 100).toFixed(1)),
                surgeDetected: true,
                movementAnomaly: true,
                riskScore: 72.0,
                riskLevel: "HIGH",
              });
            } catch (err) {
              console.error("Error in surge ramp step 2:", err);
            }
          }, 1000);

          setTimeout(async () => {
            try {
              await apiClient.postCrowdReading({
                locationId: locId,
                crowdCount: 840,
                crowdDensity: Number(((840 / cap) * 100).toFixed(1)),
                surgeDetected: true,
                movementAnomaly: true,
                riskScore: 91.0,
                riskLevel: "CRITICAL",
              });
            } catch (err) {
              console.error("Error in surge ramp step 3:", err);
            }
          }, 2000);
        } else if (kind === "critical") {
          await apiClient.postCrowdReading({
            locationId: locId,
            crowdCount: 940,
            crowdDensity: Number(((940 / cap) * 100).toFixed(1)),
            surgeDetected: true,
            movementAnomaly: true,
            riskScore: 96.0,
            riskLevel: "CRITICAL",
          });
        }
      } catch (err) {
        console.error("Failed to post scenario crowd reading:", err);
      }
    },
    [locations, selectedLocationId],
  );

  const selectedLocation = useMemo(
    () => locations.find((l) => l.locationId === selectedLocationId),
    [locations, selectedLocationId],
  );

  const selectedReading = useMemo(
    () => latestReadings[selectedLocationId],
    [latestReadings, selectedLocationId],
  );

  const selectedRiskEvent = useMemo(
    () => latestRiskEvents[selectedLocationId],
    [latestRiskEvents, selectedLocationId],
  );

  return (
    <HubContext.Provider
      value={{
        connectionStatus,
        locations,
        selectedLocationId,
        setSelectedLocationId,
        selectedLocation,
        selectedReading,
        selectedRiskEvent,
        latestReadings,
        historyReadings,
        pendingAlerts,
        incidents,
        latestRiskEvents,
        isMuted,
        toggleMute,
        acknowledgeAlert,
        resolveIncident,
        simulateScenario,
        pushLiveTelemetry,
      }}
    >
      {children}
    </HubContext.Provider>
  );
};

export function useHub(): HubContextType {
  const context = useContext(HubContext);
  if (!context) {
    throw new Error("useHub must be used within a HubProvider");
  }
  return context;
}
