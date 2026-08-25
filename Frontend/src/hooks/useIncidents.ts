import { useHub } from '../context/HubContext';

export function useIncidents() {
  const { incidents, resolveIncident } = useHub();

  return {
    incidents,
    resolveIncident,
    activeIncidents: incidents.filter((i) => i.status === 'ACTIVE'),
    resolvedIncidents: incidents.filter((i) => i.status === 'RESOLVED'),
  };
}

