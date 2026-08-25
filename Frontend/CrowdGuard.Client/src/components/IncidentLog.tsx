import React, { useState } from "react";
import {
  FileText,
  CheckCircle2,
  AlertCircle,
  Clock,
  ShieldCheck,
  CheckCheck,
} from "lucide-react";
import { useIncidents } from "../hooks/useIncidents";
import { useHub } from "../context/HubContext";
import { IncidentDto } from "../types/contracts";

export const IncidentLog: React.FC = () => {
  const { incidents, resolveIncident, activeIncidents, resolvedIncidents } =
    useIncidents();
  const { locations } = useHub();
  const [filter, setFilter] = useState<"ALL" | "ACTIVE" | "RESOLVED">("ALL");
  const [resolvingId, setResolvingId] = useState<number | null>(null);

  const filteredIncidents = incidents.filter((inc) => {
    if (filter === "ACTIVE") return inc.status === "ACTIVE";
    if (filter === "RESOLVED") return inc.status === "RESOLVED";
    return true;
  });

  const handleResolve = async (incidentId: number) => {
    setResolvingId(incidentId);
    try {
      await resolveIncident(incidentId);
    } finally {
      setResolvingId(null);
    }
  };

  const getLocationName = (locationId: number, fallback?: string) => {
    const loc = locations.find((l) => l.locationId === locationId);
    const rawName = fallback || loc?.locationName || `Zone #${locationId}`;
    return rawName.replace(/Gate/gi, "Zone");
  };

  return (
    <div className="glass-panel rounded-3xl p-5 shadow-xl flex flex-col justify-between h-full">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-200 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-500/20 border border-purple-400/40 text-purple-600 dark:text-purple-400 shadow-sm">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white tracking-wide">
                PUBLIC SAFETY INCIDENT LOG
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-300 font-medium">
                SQL Server Incidents Table · Human-Driven Status Transitions
                (ACTIVE / RESOLVED)
              </p>
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-900/90 p-1.5 rounded-xl border border-slate-200 dark:border-white/15 text-xs shadow-inner">
            <button
              onClick={() => setFilter("ALL")}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                filter === "ALL"
                  ? "bg-purple-600 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              All ({incidents.length})
            </button>
            <button
              onClick={() => setFilter("ACTIVE")}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                filter === "ACTIVE"
                  ? "bg-red-600 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              Active ({activeIncidents.length})
            </button>
            <button
              onClick={() => setFilter("RESOLVED")}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                filter === "RESOLVED"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              Resolved ({resolvedIncidents.length})
            </button>
          </div>
        </div>

        {/* Incidents Table / List */}
        {filteredIncidents.length === 0 ? (
          <div className="glass-panel-subtle rounded-2xl p-8 text-center flex flex-col items-center justify-center my-auto">
            <div className="h-12 w-12 rounded-full bg-slate-200 dark:bg-slate-800/90 flex items-center justify-center text-slate-500 dark:text-slate-300 mb-2">
              <FileText className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-1">
              No Incidents Recorded
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-300 max-w-sm leading-relaxed font-medium">
              When safety personnel acknowledge an active alert, an official
              Incident record is recorded and managed here.
            </p>
          </div>
        ) : (
          <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
            {filteredIncidents.map((incident: IncidentDto) => {
              const isResolving = resolvingId === incident.incidentId;
              const isActive = incident.status === "ACTIVE";

              return (
                <div
                  key={incident.incidentId}
                  className={`p-4 rounded-2xl border transition-all flex flex-wrap items-center justify-between gap-3 ${
                    isActive
                      ? "bg-red-500/10 dark:bg-red-950/40 border-red-500/40 dark:border-red-500/50 shadow-md"
                      : "glass-panel-subtle"
                  }`}
                >
                  {/* Left info: Code & Location */}
                  <div className="flex items-center gap-3.5 min-w-[220px]">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl font-mono text-xs font-black ${
                        isActive
                          ? "bg-red-500/20 text-red-700 dark:text-red-300 border border-red-500/40"
                          : "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40"
                      }`}
                    >
                      {incident.incidentCode}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <strong className="text-sm font-extrabold text-slate-900 dark:text-white">
                          {getLocationName(
                            incident.locationId,
                            incident.locationName,
                          )}
                        </strong>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                            incident.riskLevel === "CRITICAL"
                              ? "bg-red-500/20 text-red-700 dark:text-red-300 border border-red-500/30"
                              : "bg-orange-500/20 text-orange-700 dark:text-orange-300 border border-orange-500/30"
                          }`}
                        >
                          {incident.riskLevel}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-300 flex items-center gap-3 mt-1 font-medium">
                        <span className="flex items-center gap-1 font-mono">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          Created:{" "}
                          {new Date(incident.createdAt).toLocaleTimeString()}
                        </span>
                        {incident.resolvedAt && (
                          <span className="flex items-center gap-1 font-mono text-emerald-600 dark:text-emerald-300 font-bold">
                            <CheckCheck className="w-3.5 h-3.5" />
                            Resolved:{" "}
                            {new Date(incident.resolvedAt).toLocaleTimeString()}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Status & Resolve Action */}
                  <div className="flex items-center gap-3">
                    <div>
                      {isActive ? (
                        <span className="px-3 py-1.5 rounded-full text-xs font-black bg-red-500/20 text-red-700 dark:text-red-200 border border-red-500/40 flex items-center gap-1.5 animate-pulse">
                          <AlertCircle className="w-3.5 h-3.5" />
                          STATUS: ACTIVE
                        </span>
                      ) : (
                        <span className="px-3 py-1.5 rounded-full text-xs font-black bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40 flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          STATUS: RESOLVED
                        </span>
                      )}
                    </div>

                    {isActive && (
                      <button
                        onClick={() => handleResolve(incident.incidentId)}
                        disabled={isResolving}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center gap-1.5 shadow-md shadow-emerald-600/30 transition-all disabled:opacity-50"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        <span>
                          {isResolving ? "Resolving..." : "RESOLVE INCIDENT"}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="mt-3 pt-3 border-t border-slate-200 dark:border-white/10 text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between font-medium">
        <span>Incident Schema: 2 States Only (ACTIVE / RESOLVED)</span>
        <span>Human-in-the-Loop Verification</span>
      </div>
    </div>
  );
};
