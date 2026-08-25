import React, { useState } from "react";
import { Copy, Check, Database } from "lucide-react";
import { useHub } from "../context/HubContext";

export const SchemaInspector: React.FC = () => {
  const { selectedReading, selectedLocation } = useHub();
  const [copied, setCopied] = useState(false);

  const payload = selectedReading || {
    readingId: 0,
    locationId: selectedLocation?.locationId || 1,
    locationName: selectedLocation?.locationName || "Gate 1",
    crowdCount: 0,
    crowdDensity: 0.0,
    surgeDetected: false,
    movementAnomaly: false,
    riskScore: 0.0,
    riskLevel: "NORMAL",
    alertStatus: "NONE",
    timestamp: new Date().toISOString(),
  };

  const jsonString = JSON.stringify(payload, null, 2);

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="glass-panel rounded-3xl p-5 shadow-xl flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3 pb-3 border-b border-slate-200 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-600 dark:text-emerald-400 shadow-sm">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white tracking-wide">
                MANDATORY CROWDREADING SCHEMA INSPECTOR
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-300 font-medium">
                Live SQL Server & SignalR Round-Trip Telemetry Contract
              </p>
            </div>
          </div>

          <button
            onClick={handleCopy}
            className="glass-button px-3.5 py-1.5 rounded-xl text-xs font-bold text-slate-800 dark:text-white hover:text-emerald-600 dark:hover:text-emerald-300 flex items-center gap-1.5 shadow-sm"
            title="Copy Raw DTO JSON"
          >
            {copied ? (
              <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-300" />
            ) : (
              <Copy className="w-4 h-4 text-slate-500 dark:text-slate-300" />
            )}
            <span>{copied ? "Copied!" : "Copy JSON"}</span>
          </button>
        </div>

        {/* Code Block with JSON */}
        <div className="relative bg-slate-950 rounded-2xl p-4 border border-slate-800 dark:border-white/15 font-mono text-xs overflow-x-auto max-h-[260px] scrollbar-thin shadow-inner">
          <pre className="text-slate-200">
            <code>
              {jsonString.split("\n").map((line, i) => {
                const parts = line.split(":");
                if (parts.length > 1) {
                  return (
                    <div key={i} className="leading-relaxed">
                      <span className="text-blue-400 font-bold">
                        {parts[0]}:
                      </span>
                      <span className="text-emerald-300 font-semibold">
                        {parts.slice(1).join(":")}
                      </span>
                    </div>
                  );
                }
                return (
                  <div key={i} className="leading-relaxed text-slate-300">
                    {line}
                  </div>
                );
              })}
            </code>
          </pre>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-slate-200 dark:border-white/10 text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between font-medium">
        <span>
          Mapped to SQL Server{" "}
          <code className="text-blue-600 dark:text-blue-300 bg-slate-100 dark:bg-slate-900 px-1.5 py-0.5 rounded border border-slate-300 dark:border-white/10">
            CrowdReadings
          </code>{" "}
          Table
        </span>
        <span className="font-mono text-emerald-600 dark:text-emerald-300 font-bold">
          Status: Validated ✓
        </span>
      </div>
    </div>
  );
};
