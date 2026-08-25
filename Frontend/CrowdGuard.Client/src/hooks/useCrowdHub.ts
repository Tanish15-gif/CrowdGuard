import { useHub } from '../context/HubContext';

export function useCrowdHub() {
  const {
    connectionStatus,
    locations,
    selectedLocationId,
    setSelectedLocationId,
    selectedLocation,
    selectedReading,
    latestReadings,
    historyReadings,
    simulateScenario,
  } = useHub();

  return {
    connectionStatus,
    locations,
    selectedLocationId,
    setSelectedLocationId,
    selectedLocation,
    selectedReading,
    latestReadings,
    historyReadings,
    simulateScenario,
  };
}

