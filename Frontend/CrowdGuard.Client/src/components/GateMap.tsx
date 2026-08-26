import React from "react";
import { Map, MapPin, Zap, TrendingUp, Info } from "lucide-react";
import { useHub } from "../context/HubContext";
import { Location, RiskLevel } from "../types/contracts";

export const GateMap: React.FC = () => {
  const {
    locations,
    selectedLocationId,
    setSelectedLocationId,
    latestReadings,
  } = useHub();

  const getCoordinates = (
    loc: Location,
    index: number,
  ): { x: number; y: number } => {
    // Facility architectural floorplan coordinates for station gates
    const facilityLayout: Record<number, { x: number; y: number }> = {
      1: { x: 300, y: 70 }, // North Gate 1
      2: { x: 490, y: 160 }, // East Gate 2
      3: { x: 300, y: 250 }, // South Gate 3
      4: { x: 110, y: 160 }, // West Gate 4
    };
    return (
      facilityLayout[loc.locationId] || { x: 120 + (index % 4) * 110, y: 160 }
    );
  };

  const getRiskColor = (level: RiskLevel = "NORMAL") => {
    switch (level) {
      case "CRITICAL":
        return {
          stroke: "#ef4444",
          fill: "rgba(239, 68, 68, 0.45)",
          text: "text-red-500",
        };
      case "HIGH":
        return {
          stroke: "#f97316",
          fill: "rgba(249, 115, 22, 0.45)",
          text: "text-orange-500",
        };
      case "MODERATE":
        return {
          stroke: "#f59e0b",
          fill: "rgba(245, 158, 11, 0.45)",
          text: "text-amber-500",
        };
      case "NORMAL":
      default:
        return {
          stroke: "#10b981",
          fill: "rgba(16, 185, 129, 0.45)",
          text: "text-emerald-500",
        };
    }
  };

  const activeLoc =
    locations.find((l) => l.locationId === selectedLocationId) || locations[0];
  const activeReading = activeLoc
    ? latestReadings[activeLoc.locationId]
    : undefined;

  return (
    <div className="glass-panel rounded-3xl p-5 flex flex-col justify-between h-full shadow-xl">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3 pb-3 border-b border-slate-200 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-500/20 border border-teal-400/40 text-teal-500 dark:text-teal-400 shadow-sm">
              <Map className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white tracking-wide">
                AFFECTED LOCATION IDENTIFICATION
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                Spatial Zone Map (Deterministic Grid Fallback for Null GPS)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 font-bold bg-slate-100 dark:bg-slate-900/80 px-2.5 py-1 rounded-xl border border-slate-200 dark:border-white/10">
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />{" "}
              Normal
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Mod
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-500" /> High
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500" /> Crit
            </span>
          </div>
        </div>

        {/* Interactive SVG Facility Map */}
        <div className="relative w-full h-64 sm:h-72 bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 dark:border-white/15 shadow-inner">
          <svg
            viewBox="0 0 600 320"
            className="w-full h-full object-contain"
            preserveAspectRatio="xMidYMid meet"
          >
            {/* Arena Architectural Outline */}
            <ellipse
              cx="300"
              cy="160"
              rx="180"
              ry="90"
              fill="rgba(20, 184, 166, 0.08)"
              stroke="rgba(20, 184, 166, 0.4)"
              strokeWidth="2.5"
              strokeDasharray="6 4"
            />
            {/* Inner Core */}
            <ellipse
              cx="300"
              cy="160"
              rx="110"
              ry="55"
              fill="rgba(10, 22, 40, 0.9)"
              stroke="rgba(255, 255, 255, 0.15)"
              strokeWidth="2"
            />
            <text
              x="300"
              y="164"
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="12"
              fontFamily="sans-serif"
              fontWeight="bold"
            >
              MAIN CENTRAL CONCOURSE
            </text>

            {/* Connecting Pathways between Gates */}
            <path
              d="M 300 70 L 300 105 M 500 160 L 410 160 M 300 250 L 300 215 M 100 160 L 190 160"
              stroke="rgba(20, 184, 166, 0.5)"
              strokeWidth="3"
            />

            {/* Render Gate Nodes */}
            {locations.map((loc, idx) => {
              const coords = getCoordinates(loc, idx);
              const reading = latestReadings[loc.locationId];
              const riskLevel = reading?.riskLevel || "NORMAL";
              const colors = getRiskColor(riskLevel);
              const isSelected = loc.locationId === selectedLocationId;

              return (
                <g
                  key={loc.locationId}
                  className="cursor-pointer transition-transform hover:scale-105"
                  onClick={() => setSelectedLocationId(loc.locationId)}
                >
                  {/* Outer Pulsing Glow */}
                  {isSelected && (
                    <circle
                      cx={coords.x}
                      cy={coords.y}
                      r="32"
                      fill="none"
                      stroke={colors.stroke}
                      strokeWidth="2.5"
                      className="animate-ping"
                      opacity="0.6"
                    />
                  )}

                  {/* Node Background Bubble */}
                  <circle
                    cx={coords.x}
                    cy={coords.y}
                    r="24"
                    fill={colors.fill}
                    stroke={colors.stroke}
                    strokeWidth={isSelected ? 3.5 : 2.5}
                  />

                  {/* Zone Number Badge */}
                  <circle
                    cx={coords.x}
                    cy={coords.y}
                    r="13"
                    fill="#020617"
                    stroke="#ffffff"
                    strokeWidth="1"
                  />
                  <text
                    x={coords.x}
                    y={coords.y + 4}
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="12"
                    fontWeight="900"
                    fontFamily="monospace"
                  >
                    Z{loc.locationId}
                  </text>

                  {/* Label Box */}
                  <rect
                    x={coords.x - 55}
                    y={coords.y > 160 ? coords.y + 28 : coords.y - 42}
                    width="110"
                    height="20"
                    rx="6"
                    fill="rgba(2, 6, 23, 0.95)"
                    stroke="rgba(255, 255, 255, 0.25)"
                  />
                  <text
                    x={coords.x}
                    y={coords.y > 160 ? coords.y + 42 : coords.y - 28}
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="10"
                    fontWeight="bold"
                    fontFamily="sans-serif"
                  >
                    {loc.locationName.replace(/Gate/gi, "Zone").split(" - ")[0]}{" "}
                    · {reading?.crowdCount ?? 0} ppl
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Detail Inspection Card for Selected Zone */}
        {activeLoc && (
          <div className="mt-3 p-3.5 rounded-2xl glass-panel-subtle flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2.5">
              <MapPin className="w-4 h-4 text-blue-500 dark:text-blue-400" />
              <div>
                <strong className="text-slate-900 dark:text-white text-sm">
                  {activeLoc.locationName.replace(/Gate/gi, "Zone")}
                </strong>
                <span className="text-slate-500 dark:text-slate-300 block text-xs">
                  {typeof activeLoc.latitude === "number" &&
                  typeof activeLoc.longitude === "number"
                    ? `GPS Coordinates: ${activeLoc.latitude.toFixed(4)}° N, ${activeLoc.longitude.toFixed(4)}° E`
                    : `Station Concourse Sector: Zone Z-${activeLoc.locationId}`}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div>
                <span className="text-xs text-slate-500 dark:text-slate-300 font-medium">
                  Risk Score:
                </span>
                <strong className="ml-1 text-amber-600 dark:text-amber-400 font-mono text-sm">
                  {activeReading?.riskScore ?? 0}/100
                </strong>
              </div>
              {activeReading?.surgeDetected && (
                <span className="px-2.5 py-1 rounded-full bg-red-500/20 text-red-700 dark:text-red-200 border border-red-500/40 text-xs font-black flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5" /> SURGE
                </span>
              )}
              {activeReading?.movementAnomaly && (
                <span className="px-2.5 py-1 rounded-full bg-orange-500/20 text-orange-700 dark:text-orange-200 border border-orange-500/40 text-xs font-black flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5" /> ANOMALY
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="mt-3 pt-3 border-t border-slate-200 dark:border-white/10 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-medium">
        <Info className="w-4 h-4 text-blue-500 dark:text-blue-400" />
        <span>
          Spatial identification activates prioritized evacuation corridors upon
          alert
        </span>
      </div>
    </div>
  );
};
