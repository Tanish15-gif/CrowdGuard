import React from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
} from "recharts";
import { TrendingUp, AlertTriangle } from "lucide-react";
import { useHub } from "../context/HubContext";
import { useTheme } from "../context/ThemeContext";

interface ChartPoint {
  time: string;
  crowdCount: number;
  crowdDensity: number;
  riskScore: number;
  surgeDetected: boolean;
}

export const TrendChart: React.FC = () => {
  const { selectedLocation, selectedLocationId, historyReadings } = useHub();
  const { isDark } = useTheme();

  const rawHistory = historyReadings[selectedLocationId] || [];

  const data: ChartPoint[] = React.useMemo(() => {
    if (rawHistory.length >= 2) {
      return rawHistory.map((reading) => {
        const d = new Date(reading.timestamp);
        const timeStr = d.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        });
        return {
          time: timeStr,
          crowdCount: reading.crowdCount,
          crowdDensity: reading.crowdDensity,
          riskScore: reading.riskScore,
          surgeDetected: reading.surgeDetected,
        };
      });
    }

    if (rawHistory.length === 1) {
      const latest = rawHistory[0];
      const now = new Date(latest.timestamp).getTime();
      const points: ChartPoint[] = [];
      for (let i = 4; i >= 0; i--) {
        const t = new Date(now - i * 3000);
        points.push({
          time: t.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: false,
          }),
          crowdCount: latest.crowdCount,
          crowdDensity: latest.crowdDensity,
          riskScore: latest.riskScore,
          surgeDetected: latest.surgeDetected,
        });
      }
      return points;
    }

    const now = Date.now();
    const points: ChartPoint[] = [];
    for (let i = 4; i >= 0; i--) {
      const t = new Date(now - i * 3000);
      points.push({
        time: t.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        }),
        crowdCount: 0,
        crowdDensity: 0,
        riskScore: 0,
        surgeDetected: false,
      });
    }
    return points;
  }, [rawHistory]);

  return (
    <div className="glass-panel rounded-3xl p-5 shadow-xl flex flex-col justify-between h-full">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-200 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-500/20 border border-teal-400/40 text-teal-500 dark:text-teal-400 shadow-sm">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white tracking-wide">
                REAL-TIME CROWD DENSITY & MOVEMENT TELEMETRY
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                Live Rolling Time-Series for{" "}
                <strong className="text-teal-600 dark:text-teal-400">
                  {selectedLocation?.locationName.replace(/Gate/gi, "Zone") ||
                    "Selected Zone"}
                </strong>{" "}
                (SignalR Buffer)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 text-xs font-semibold bg-slate-100 dark:bg-slate-900/80 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10">
            <div className="flex items-center gap-1.5 text-teal-600 dark:text-teal-300">
              <span className="w-2.5 h-2.5 rounded-full bg-teal-500 shadow-sm" />
              <span>Crowd Count</span>
            </div>
            <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-300">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-sm" />
              <span>Density %</span>
            </div>
            <div className="flex items-center gap-1.5 text-red-600 dark:text-red-400">
              <span className="w-3 h-1 bg-red-500 rounded" />
              <span>Alert Limit (60%)</span>
            </div>
          </div>
        </div>

        {/* Recharts Responsive Container */}
        <div className="h-64 sm:h-72 lg:h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={data}
              margin={{ top: 10, right: 20, left: -10, bottom: 0 }}
            >
              <defs>
                <linearGradient id="countGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.45} />
                  <stop offset="95%" stopColor="#14b8a6" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient
                  id="densityGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                stroke={isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)"}
                vertical={false}
              />

              <XAxis
                dataKey="time"
                stroke={isDark ? "#94a3b8" : "#64748b"}
                tick={{
                  fill: isDark ? "#cbd5e1" : "#475569",
                  fontSize: 11,
                  fontWeight: "600",
                }}
                tickLine={false}
              />

              <YAxis
                yAxisId="left"
                stroke="#14b8a6"
                tick={{
                  fill: isDark ? "#5eead4" : "#0d9488",
                  fontSize: 11,
                  fontWeight: "600",
                }}
                domain={[
                  0,
                  (maxVal: number) => Math.max(10, Math.ceil(maxVal * 1.25)),
                ]}
                tickLine={false}
              />

              <YAxis
                yAxisId="right"
                orientation="right"
                stroke="#10b981"
                tick={{
                  fill: isDark ? "#6ee7b7" : "#059669",
                  fontSize: 11,
                  fontWeight: "600",
                }}
                domain={[0, 100]}
                unit="%"
                tickLine={false}
              />

              <Tooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    const pData = payload[0].payload as ChartPoint;
                    return (
                      <div className="glass-panel p-3.5 rounded-2xl shadow-2xl text-xs font-mono border border-slate-200 dark:border-white/15">
                        <div className="text-slate-600 dark:text-slate-300 mb-1.5 border-b border-slate-200 dark:border-white/10 pb-1 font-sans font-bold">
                          Time: {label}
                        </div>
                        <div className="text-teal-600 dark:text-teal-400 font-extrabold text-sm">
                          Crowd Count: {pData.crowdCount} people
                        </div>
                        <div className="text-emerald-600 dark:text-emerald-400 font-extrabold text-sm">
                          Density Rate: {pData.crowdDensity}%
                        </div>
                        <div className="text-amber-600 dark:text-amber-400 font-bold">
                          Risk Score: {pData.riskScore} / 100
                        </div>
                        {pData.surgeDetected && (
                          <div className="mt-2 px-2.5 py-1 rounded-full bg-red-500/20 text-red-700 dark:text-red-200 text-xs font-sans font-extrabold border border-red-500/40 flex items-center gap-1.5">
                            <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
                            <span>SURGE DETECTED</span>
                          </div>
                        )}
                      </div>
                    );
                  }
                  return null;
                }}
              />

              {/* Safety Threshold Reference Line */}
              <ReferenceLine
                yAxisId="right"
                y={60}
                stroke="#ef4444"
                strokeDasharray="5 5"
                strokeWidth={2}
                label={{
                  value: "Alert Limit (60%)",
                  fill: "#ef4444",
                  fontSize: 11,
                  fontWeight: "bold",
                  position: "insideTopRight",
                }}
              />

              <Area
                yAxisId="left"
                type="monotone"
                dataKey="crowdCount"
                fill="url(#countGradient)"
                stroke="#14b8a6"
                strokeWidth={3}
                isAnimationActive={false}
                name="Crowd Count"
              />

              <Line
                yAxisId="right"
                type="monotone"
                dataKey="crowdDensity"
                stroke="#10b981"
                strokeWidth={2.5}
                dot={{ r: 3, fill: "#10b981" }}
                activeDot={{ r: 6, fill: "#34d399" }}
                isAnimationActive={false}
                name="Density Rate (%)"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
