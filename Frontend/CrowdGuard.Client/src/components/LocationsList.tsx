import React from "react";
import { MapPin, Users } from "lucide-react";
import { useHub } from "../context/HubContext";
import { RiskLevel } from "../types/contracts";

export const LocationsList: React.FC = () => {
  const {
    locations,
    selectedLocationId,
    setSelectedLocationId,
    latestReadings,
  } = useHub();

  const getRiskBadge = (level: RiskLevel = "NORMAL") => {
    switch (level) {
      case "CRITICAL":
        return (
          <span className="px-3 py-1 rounded-full text-xs font-black bg-red-500/20 dark:bg-red-500/30 text-red-700 dark:text-red-300 border border-red-500/40 dark:border-red-500/60 animate-pulse">
            CRITICAL
          </span>
        );
      case "HIGH":
        return (
          <span className="px-3 py-1 rounded-full text-xs font-black bg-orange-500/20 dark:bg-orange-500/30 text-orange-700 dark:text-orange-300 border border-orange-500/40 dark:border-orange-500/60">
            HIGH
          </span>
        );
      case "MODERATE":
        return (
          <span className="px-3 py-1 rounded-full text-xs font-black bg-amber-500/20 dark:bg-amber-500/30 text-amber-700 dark:text-amber-300 border border-amber-500/40 dark:border-amber-500/60">
            MODERATE
          </span>
        );
      case "NORMAL":
      default:
        return (
          <span className="px-3 py-1 rounded-full text-xs font-black bg-emerald-500/20 dark:bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40 dark:border-emerald-400/50">
            NORMAL
          </span>
        );
    }
  };

  return (
    <div className="glass-panel rounded-3xl p-5 flex flex-col justify-between h-full shadow-xl">
      <div>
        <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-200 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-500/20 border border-teal-400/40 text-teal-500 dark:text-teal-400 shadow-sm">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white tracking-wide">
                FACILITY MONITORING ZONES
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                Click any zone to switch camera & telemetry
              </p>
            </div>
          </div>
          <span className="text-xs font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-900/80 px-2.5 py-1 rounded-xl border border-slate-200 dark:border-white/10">
            {locations.length} Zones Online
          </span>
        </div>

        {/* Zone Cards List */}
        <div className="space-y-3">
          {locations.map((loc) => {
            const reading = latestReadings[loc.locationId];
            const isSelected = loc.locationId === selectedLocationId;
            const count = reading?.crowdCount ?? 0;
            const density = reading?.crowdDensity ?? 0;
            const riskLevel = reading?.riskLevel ?? "NORMAL";
            const percent = Math.min(
              100,
              Math.round((count / loc.zoneCapacity) * 100),
            );

            return (
              <button
                key={loc.locationId}
                onClick={() => setSelectedLocationId(loc.locationId)}
                className={`w-full text-left p-4 rounded-2xl transition-all duration-200 flex flex-col gap-2.5 border ${
                  isSelected
                    ? "bg-teal-500/15 dark:bg-teal-600/25 border-teal-500/60 dark:border-teal-400/60 shadow-sm"
                    : "glass-panel-subtle hover:bg-slate-200 dark:hover:bg-slate-800/80"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-2.5 h-2.5 rounded-full ${isSelected ? "bg-teal-500 dark:bg-teal-400 animate-ping" : "bg-slate-400"}`}
                    />
                    <span className="font-extrabold text-sm text-slate-900 dark:text-white truncate">
                      {loc.locationName.replace(/Gate/gi, "Zone")}
                    </span>
                    {isSelected && (
                      <span className="px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-700 dark:text-teal-300 text-[10px] font-black border border-teal-500/30">
                        MONITORED
                      </span>
                    )}
                  </div>
                  <div>{getRiskBadge(riskLevel)}</div>
                </div>

                {/* Progress bar and metrics */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 font-medium">
                    <span className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-slate-400" />
                      <strong className="text-slate-900 dark:text-white font-mono">
                        {count}
                      </strong>{" "}
                      / {loc.zoneCapacity} people
                    </span>
                    <span>
                      Density:{" "}
                      <strong className="text-slate-900 dark:text-white font-mono">
                        {density}%
                      </strong>
                    </span>
                  </div>

                  <div className="h-2 w-full bg-slate-200 dark:bg-slate-950 rounded-full overflow-hidden border border-slate-300 dark:border-white/10">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        percent >= 80
                          ? "bg-red-500"
                          : percent >= 60
                            ? "bg-orange-500"
                            : percent >= 40
                              ? "bg-amber-500"
                              : "bg-emerald-500"
                      }`}
                      style={{ width: `${Math.max(3, percent)}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-slate-200 dark:border-white/10 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium">
        <span>Capacity: 1,000 per Zone</span>
        <span>Auto-syncing via SignalR</span>
      </div>
    </div>
  );
};
