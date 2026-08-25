import { useHub } from '../context/HubContext';

export function useAlerts() {
  const { pendingAlerts, acknowledgeAlert } = useHub();

  return {
    pendingAlerts,
    acknowledgeAlert,
    hasActiveAlerts: pendingAlerts.length > 0,
  };
}

