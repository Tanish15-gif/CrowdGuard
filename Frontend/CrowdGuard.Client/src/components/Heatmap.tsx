import React from "react";
import { Flame, Users } from "lucide-react";
import { useHub } from "../context/HubContext";

export const Heatmap: React.FC = () => {
  const { locations, latestReadings, selectedLocationId, setSelectedLocationId } = useHub();

  const getHeatmapColor = (density: number) => {
    if (density >= 80)
      return {
        bg: "bg-red-500/15 dark:bg-red-950/60",
        border: "border-red-500/50 dark:border-red-500/70",
        text: "text-red-600 dark:text-red-300",
        bar: "bg-red-500",
        glow: "shadow-sm",
      };
    if (density >= 60)
      return {
        bg: "bg-amber-500/15 dark:bg-amber-950/60",
        border: "border-amber-500/50 dark:border-amber-500/70",
        text: "text-amber-600 dark:text-amber-300",
        bar: "bg-amber-500",
        glow: "shadow-sm",
      };
    if (density >= 40)
      return {
        bg: "bg-emerald-500/15 dark:bg-emerald-950/50",
        border: "border-emerald-500/50 dark:border-emerald-500/60",
        text: "text-emerald-600 dark:text-emerald-300",
        bar: "bg-emerald-400",
        glow: "shadow-sm",
      };
    if (density >= 20)
      return {
        bg: "bg-cyan-500/15 dark:bg-cyan-950/50",
        border: "border-cyan-500/50 dark:border-cyan-500/60",
        text: "text-cyan-600 dark:text-cyan-300",
        bar: "bg-cyan-400",
        glow: "shadow-sm",
      };
    return {
      bg: "bg-blue-500/15 dark:bg-blue-950/50",
      border: "border-blue-500/50 dark:border-blue-500/60",
      text: "text-blue-600 dark:text-blue-300",
      bar: "bg-blue-400",
      glow: "shadow-sm",
    };
  };

  return (
    <div className="glass-panel rounded-3xl p-5 shadow-xl flex flex-col justify-between h-full">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-200 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500/20 border border-orange-400/40 text-orange-600 dark:text-orange-400 shadow-sm">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white tracking-wide">
                FACILITY CROWD DENSITY HEATMAP
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                Thermal Density Equilibrium Across All Monitored Zones
              </p>
            </div>
          </div>

          {/* Color Gradient Scale Legend */}
          <div className="flex items-center gap-2 text-xs font-mono text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-900/80 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10">
            <span className="text-blue-600 dark:text-blue-400 font-bold">0%</span>
            <div className="h-2.5 w-28 sm:w-36 rounded-full bg-gradient-to-r from-blue-500 via-cyan-400 via-emerald-400 via-amber-400 to-red-500 border border-slate-300 dark:border-white/20" />
            <span className="text-red-600 dark:text-red-400 font-bold">100%</span>
          </div>
        </div>

        {/* Heatmap 4-Zone Matrix */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {locations.map((loc) => {
            const reading = latestReadings[loc.locationId];
            const density = reading?.crowdDensity ?? 0;
            const count = reading?.crowdCount ?? 0;
            const isSelected = loc.locationId === selectedLocationId;
            const theme = getHeatmapColor(density);

            return (
              <button
                key={loc.locationId}
                onClick={() => setSelectedLocationId(loc.locationId)}
                className={`text-left p-4 rounded-2xl border transition-all relative overflow-hidden ${theme.bg} ${theme.border} ${
                  isSelected ? "ring-2 ring-blue-500 shadow-xl scale-[1.02]" : "hover:scale-[1.02]"
                }`}
              >
                <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-200 mb-2">
                  <span className="font-extrabold uppercase tracking-wider text-xs text-slate-900 dark:text-white">
                    {loc.locationName.split(" - ")[0].replace(/Gate/gi, "Zone")}
                  </span>
                  <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-200/80 dark:bg-black/60 text-slate-800 dark:text-white border border-slate-300 dark:border-white/10">
                    ZONE Z-{loc.locationId}
                  </span>
                </div>

                <div className="flex items-baseline justify-between mb-2">
                  <div className={`text-3xl font-black font-mono ${theme.text}`}>
                    {density}%
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300 font-semibold flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-slate-400" />
                    <span>{count} ppl</span>
                  </div>
                </div>

                {/* Micro Thermal Bar */}
                <div className="h-2 w-full bg-slate-200 dark:bg-black/60 rounded-full overflow-hidden border border-slate-300 dark:border-white/10">
                  <div
                    className={`h-full ${theme.bar} rounded-full transition-all duration-500`}
                    style={{ width: `${Math.max(4, Math.min(100, density))}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-slate-200 dark:border-white/10 text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between font-medium">
        <span>Scale: Blue (0-20%) → Cyan (20-40%) → Green (40-60%) → Amber (60-80%) → Red (80-100%)</span>
        <span>Real-Time Zone Equilibrium</span>
      </div>
    </div>
  );
};
