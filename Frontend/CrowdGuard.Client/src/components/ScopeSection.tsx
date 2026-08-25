import React from 'react';
import { ShieldCheck, Ban, Layers, X } from 'lucide-react';

interface ScopeSectionProps {
  isModal?: boolean;
  onClose?: () => void;
}

export const ScopeSection: React.FC<ScopeSectionProps> = ({ isModal = false, onClose }) => {
  const content = (
    <div className={`glass-panel rounded-3xl p-6 sm:p-8 shadow-xl ${isModal ? 'max-w-3xl w-full mx-auto relative animate-in fade-in zoom-in-95' : ''}`}>
      {isModal && onClose && (
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-xl glass-button text-slate-500 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>
      )}

      {/* Header */}
      <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-200 dark:border-white/10">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/20 border border-indigo-400/40 text-indigo-600 dark:text-indigo-400 shadow-sm">
          <Layers className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">OPERATIONAL SCOPE & BOUNDARIES</h2>
          <p className="text-xs text-slate-500 dark:text-slate-300 font-medium">Clear definition of in-scope capabilities and operational limits</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* In Scope */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-sm">
            <ShieldCheck className="w-5 h-5" />
            <span>IN-SCOPE CAPABILITIES</span>
          </div>
          <ul className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300 font-medium">
            <li className="flex items-start gap-2">
              <span className="text-emerald-500 font-bold">✓</span>
              <span>Real-time crowd count and density telemetry via ASP.NET Core SignalR hub</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-emerald-500 font-bold">✓</span>
              <span>AI-driven person detection simulation with pluggable client/edge pipeline</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-emerald-500 font-bold">✓</span>
              <span>Explainable AI (XAI) risk scores persisted in SQL Server RiskEvents table</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-emerald-500 font-bold">✓</span>
              <span>Human-in-the-loop alert acknowledgment and incident resolution workflow</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-emerald-500 font-bold">✓</span>
              <span>Deterministic spatial fallback layout for locations with unconfigured GPS coordinates</span>
            </li>
          </ul>
        </div>

        {/* Out of Scope */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 font-bold text-sm">
            <Ban className="w-5 h-5" />
            <span>EXPLICITLY OUT OF SCOPE</span>
          </div>
          <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-400 font-medium">
            <li className="flex items-start gap-2">
              <span className="text-slate-400 font-bold">✕</span>
              <span>User authentication, password gating, or session login flows</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-slate-400 font-bold">✕</span>
              <span>Facial recognition or individual biometric tracking</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-slate-400 font-bold">✕</span>
              <span>Automated turnstile actuation or physical barrier lockdown</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-slate-400 font-bold">✕</span>
              <span>Direct long-term video archive and forensic DVR playback storage</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );

  if (isModal) {
    return (
      <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4">
        {content}
      </div>
    );
  }

  return content;
};
