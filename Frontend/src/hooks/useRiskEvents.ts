import { useHub } from '../context/HubContext';

export function useRiskEvents() {
  const { selectedRiskEvent, latestRiskEvents, selectedLocationId } = useHub();

  return {
    selectedRiskEvent,
    latestRiskEvents,
    currentLocationRisk: latestRiskEvents[selectedLocationId],
  };
}

