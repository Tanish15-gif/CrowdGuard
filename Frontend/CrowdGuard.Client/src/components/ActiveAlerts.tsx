import React, { useState } from "react";
import {
  ShieldAlert,
  CheckCircle2,
  Clock,
  MapPin,
  ArrowRight,
  BellRing,
} from "lucide-react";
import { useAlerts } from "../hooks/useAlerts";
import { useHub } from "../context/HubContext";
import { AlertDto } from "../types/contracts";

export const ActiveAlerts: React.FC = () => {
  const { pendingAlerts, acknowledgeAlert } = useAlerts();
  const { locations, latestReadings } = useHub();
  const [processingId, setProcessingId] = useState<number | null>(null);

  const handleAcknowledge = async (alertId: number) => {
    setProcessingId(alertId);
    try {
      await acknowledgeAlert(alertId);
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="glass-panel rounded-3xl p-5 flex flex-col justify-between h-full shadow-xl">
      <div>
        <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-200 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-500/20 border border-red-400/40 text-red-600 dark:text-red-400 shadow-sm">
              <BellRing className="w-5 h-5 animate-bounce" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white tracking-wide">
                ACTIVE SAFETY ALERTS
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-300 font-medium">
                Pending Human Authorization & Action
              </p>
            </div>
          </div>

          <span
            className={`px-3 py-1 rounded-full text-xs font-extrabold border ${
              pendingAlerts.length > 0
                ? "bg-red-500/20 dark:bg-red-500/30 text-red-700 dark:text-red-200 border-red-500/40 dark:border-red-400/60 animate-pulse"
                : "bg-emerald-500/15 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 dark:border-emerald-400/50"
            }`}
          >
            {pendingAlerts.length}{" "}
            {pendingAlerts.length === 1 ? "Alert Pending" : "Alerts Pending"}
          </span>
        </div>

        {/* Alerts Content */}
        {pendingAlerts.length === 0 ? (
          <div className="glass-panel-subtle rounded-2xl p-8 text-center flex flex-col items-center justify-center my-auto">
            <div className="h-12 w-12 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-3">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h4 className="text-sm font-extrabold text-slate-900 dark:text-white mb-1">
              No Active Alerts
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-300 max-w-xs leading-relaxed font-medium">
              All monitored zones are operating within safe crowd density
              thresholds. Telemetry is normal.
            </p>
          </div>
        ) : (
          <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
            {pendingAlerts.map((alert: AlertDto) => {
              const loc = locations.find(
                (l) => l.locationId === alert.locationId,
              );
              const reading = latestReadings[alert.locationId];
              const isProcessing = processingId === alert.alertId;
              const isCritical = alert.riskLevel === "CRITICAL";

              return (
                <div
                  key={alert.alertId}
                  className={`p-4 rounded-2xl border transition-all ${
                    isCritical
                      ? "bg-red-500/15 dark:bg-red-950/60 border-red-500/50 dark:border-red-500/70 shadow-lg"
                      : "bg-orange-500/15 dark:bg-orange-950/50 border-orange-500/50 dark:border-orange-500/60 shadow-md"
                  }`}
                >
                  {/* Alert Header */}
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <ShieldAlert
                        className={`w-5 h-5 ${isCritical ? "text-red-500 dark:text-red-400" : "text-orange-500 dark:text-orange-400"} animate-pulse`}
                      />
                      <span
                        className={`text-xs font-black uppercase tracking-wide ${isCritical ? "text-red-700 dark:text-red-300" : "text-orange-700 dark:text-orange-300"}`}
                      >
                        🚨 [{alert.riskLevel}] CROWD ALERT
                      </span>
                    </div>
                    <span className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1 font-mono font-bold">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {new Date(alert.createdAt).toLocaleTimeString()}
                    </span>
                  </div>

                  {/* Location & Reason */}
                  <div className="mb-3">
                    <div className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5 mb-1">
                      <MapPin className="w-4 h-4 text-blue-500 dark:text-blue-400" />
                      <span>
                        {loc?.locationName.replace(/Gate/gi, "Zone") ||
                          `Zone #${alert.locationId}`}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-200 bg-white/70 dark:bg-black/50 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 font-medium">
                      <strong className="text-slate-500 dark:text-slate-400">
                        Trigger:
                      </strong>{" "}
                      {alert.reason || "Safety Threshold Exceeded"}
                    </p>
                  </div>

                  {/* Telemetry Snapshot */}
                  <div className="grid grid-cols-3 gap-2 mb-3 text-center text-xs">
                    <div className="bg-white/80 dark:bg-slate-900/80 p-2 rounded-xl border border-slate-200 dark:border-white/10">
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 block font-medium">
                        Risk Score
                      </span>
                      <strong
                        className={`text-sm font-mono ${isCritical ? "text-red-600 dark:text-red-400" : "text-orange-600 dark:text-orange-400"}`}
                      >
                        {alert.riskScore} / 100
                      </strong>
                    </div>
                    <div className="bg-white/80 dark:bg-slate-900/80 p-2 rounded-xl border border-slate-200 dark:border-white/10">
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 block font-medium">
                        Density Rate
                      </span>
                      <strong className="text-sm font-mono text-slate-900 dark:text-white">
                        {reading ? `${reading.crowdDensity}%` : "Elevated"}
                      </strong>
                    </div>
                    <div className="bg-white/80 dark:bg-slate-900/80 p-2 rounded-xl border border-slate-200 dark:border-white/10">
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 block font-medium">
                        Crowd Count
                      </span>
                      <strong className="text-sm font-mono text-slate-900 dark:text-white">
                        {reading ? `${reading.crowdCount} ppl` : "High"}
                      </strong>
                    </div>
                  </div>

                  {/* Human-In-The-Loop Action Button */}
                  <button
                    onClick={() => handleAcknowledge(alert.alertId)}
                    disabled={isProcessing}
                    className={`w-full py-3 px-4 rounded-xl font-black text-xs tracking-wider flex items-center justify-center gap-2 transition-all duration-150 ${
                      isCritical
                        ? "bg-red-600 hover:bg-red-500 text-white shadow-md shadow-red-600/30"
                        : "bg-orange-600 hover:bg-orange-500 text-white shadow-md shadow-orange-600/30"
                    } disabled:opacity-50`}
                  >
                    {isProcessing ? (
                      <span>Recording Acknowledgment...</span>
                    ) : (
                      <>
                        <span>ACKNOWLEDGE ALERT</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                  <p className="text-[11px] text-center text-slate-500 dark:text-slate-300 mt-2 font-medium">
                    Authorized Personnel Action · Creates Incident row (Status:
                    ACTIVE)
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="mt-3 pt-3 border-t border-slate-200 dark:border-white/10 text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between font-medium">
        <span>Alert Flow: Safety Exceeded → Personnel Acknowledges</span>
        <span>Zero Auto-Dismissal</span>
      </div>
    </div>
  );
};
