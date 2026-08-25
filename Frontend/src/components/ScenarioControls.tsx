import React, { useState } from 'react';
import { PlayCircle, ShieldCheck, AlertTriangle, Zap, Siren } from 'lucide-react';
import { useHub } from '../context/HubContext';
import { ScenarioKind } from '../types/contracts';

export const ScenarioControls: React.FC = () => {
  const { simulateScenario, selectedLocationId, selectedLocation } = useHub();
  const [activeScenario, setActiveScenario] = useState<ScenarioKind | null>(null);

  const handleRun = async (kind: ScenarioKind) => {
    setActiveScenario(kind);
    await simulateScenario(kind, selectedLocationId);
  };

  return (
    <div className="glass-panel rounded-3xl p-5 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-200 dark:border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-neon-blue text-white">
            <PlayCircle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white tracking-wide">HACKATHON DEMO SCENARIOS</h3>
            <p className="text-xs text-slate-500 dark:text-slate-300 font-medium">
              Triggers SignalR server-side simulation on <strong className="text-blue-600 dark:text-blue-400">{selectedLocation?.locationName.split(' - ')[0] || 'Target Gate'}</strong>
            </p>
          </div>
        </div>

        <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-blue-500/15 dark:bg-blue-500/20 text-blue-600 dark:text-blue-300 border border-blue-500/30 dark:border-blue-400/40">
          Target: Gate {selectedLocationId}
        </span>
      </div>

      {/* 4 Demo Buttons Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Scenario 1: Normal Crowd */}
        <button
          onClick={() => handleRun('normal')}
          className={`p-4 rounded-2xl border text-left transition-all group flex flex-col justify-between ${
            activeScenario === 'normal'
              ? 'bg-emerald-500/20 border-emerald-500 shadow-sm scale-[1.02]'
              : 'glass-panel-subtle hover:bg-emerald-500/15 hover:border-emerald-500/40'
          }`}
        >
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="flex items-center gap-1.5 text-xs font-black text-emerald-700 dark:text-emerald-300 uppercase">
                <ShieldCheck className="w-4 h-4" />
                NORMAL CROWD
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-200 font-mono font-bold">
                120 ppl
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-snug font-medium">
              Safe density (12%). Status remains <strong className="text-emerald-700 dark:text-emerald-300">NONE</strong>.
            </p>
          </div>
          <div className="mt-3.5 text-xs font-bold text-emerald-600 dark:text-emerald-300 group-hover:translate-x-1 transition-transform">
            Run Normal Simulation →
          </div>
        </button>

        {/* Scenario 2: High Crowd Density */}
        <button
          onClick={() => handleRun('high')}
          className={`p-4 rounded-2xl border text-left transition-all group flex flex-col justify-between ${
            activeScenario === 'high'
              ? 'bg-orange-500/20 border-orange-500 shadow-sm scale-[1.02]'
              : 'glass-panel-subtle hover:bg-orange-500/15 hover:border-orange-500/40'
          }`}
        >
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="flex items-center gap-1.5 text-xs font-black text-orange-700 dark:text-orange-300 uppercase">
                <AlertTriangle className="w-4 h-4" />
                HIGH DENSITY
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-700 dark:text-orange-200 font-mono font-bold">
                640 ppl
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-snug font-medium">
              Exceeds 60% limit. Generates <strong className="text-orange-700 dark:text-orange-300">PENDING Alert</strong>.
            </p>
          </div>
          <div className="mt-3.5 text-xs font-bold text-orange-600 dark:text-orange-300 group-hover:translate-x-1 transition-transform">
            Trigger High Density →
          </div>
        </button>

        {/* Scenario 3: Sudden Crowd Surge */}
        <button
          onClick={() => handleRun('surge')}
          className={`p-4 rounded-2xl border text-left transition-all group flex flex-col justify-between ${
            activeScenario === 'surge'
              ? 'bg-red-500/20 border-red-500 shadow-sm scale-[1.02]'
              : 'glass-panel-subtle hover:bg-red-500/15 hover:border-red-500/40'
          }`}
        >
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="flex items-center gap-1.5 text-xs font-black text-red-700 dark:text-red-300 uppercase">
                <Zap className="w-4 h-4" />
                CROWD SURGE
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-red-500/20 text-red-700 dark:text-red-200 font-mono font-bold">
                Ramp → 840
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-snug font-medium">
              Rapid influx sequence. <strong className="text-red-700 dark:text-red-300">Surge & Anomaly</strong> flags.
            </p>
          </div>
          <div className="mt-3.5 text-xs font-bold text-red-600 dark:text-red-300 group-hover:translate-x-1 transition-transform">
            Trigger Surge Sequence →
          </div>
        </button>

        {/* Scenario 4: Trigger Critical Alert */}
        <button
          onClick={() => handleRun('critical')}
          className={`p-4 rounded-2xl border text-left transition-all group flex flex-col justify-between ${
            activeScenario === 'critical'
              ? 'bg-rose-500/20 border-rose-500 shadow-sm scale-[1.02]'
              : 'glass-panel-subtle hover:bg-rose-500/15 hover:border-rose-500/40'
          }`}
        >
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="flex items-center gap-1.5 text-xs font-black text-rose-700 dark:text-rose-300 uppercase">
                <Siren className="w-4 h-4 animate-bounce text-rose-500" />
                CRITICAL ALERT
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-700 dark:text-rose-200 font-mono font-bold">
                940 ppl
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-snug font-medium">
              Critical hazard siren. Walk through <strong className="text-rose-700 dark:text-rose-300">Acknowledge → Resolve</strong>.
            </p>
          </div>
          <div className="mt-3.5 text-xs font-bold text-rose-600 dark:text-rose-300 group-hover:translate-x-1 transition-transform">
            Trigger Critical Lifecycle →
          </div>
        </button>
      </div>
    </div>
  );
};
