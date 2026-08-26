import React, { useState, useEffect } from "react";
import { ShieldAlert, Volume2, VolumeX, Radio, Sparkles, Clock, Activity } from "lucide-react";
import { useHub } from "../context/HubContext";
import { ThemeToggle } from "./ThemeToggle";
import { ConnectionStatus } from "../types/contracts";

interface TopBarProps {
  onOpenScopeModal?: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onOpenScopeModal }) => {
  const { connectionStatus, isMuted, toggleMute, pendingAlerts } = useHub();
  const [timeString, setTimeString] = useState<string>("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeString(
        now.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        })
      );
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  const getStatusBadge = (status: ConnectionStatus) => {
    switch (status) {
      case "connected":
        return (
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/15 dark:bg-emerald-500/20 border border-emerald-500/30 dark:border-emerald-400/50 text-emerald-600 dark:text-emerald-300 text-xs font-bold tracking-wide shadow-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500 dark:bg-emerald-400"></span>
            </span>
            <span>SYSTEM ONLINE</span>
          </div>
        );
      case "reconnecting":
        return (
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/15 dark:bg-amber-500/20 border border-amber-500/30 dark:border-amber-400/50 text-amber-600 dark:text-amber-300 text-xs font-bold tracking-wide shadow-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500 dark:bg-amber-400"></span>
            </span>
            <span>RECONNECTING</span>
          </div>
        );
      case "disconnected":
      default:
        return (
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-rose-500/15 dark:bg-rose-500/20 border border-rose-500/30 dark:border-rose-400/50 text-rose-600 dark:text-rose-300 text-xs font-bold tracking-wide shadow-sm">
            <span className="h-2 w-2 rounded-full bg-rose-500"></span>
            <span>OFFLINE</span>
          </div>
        );
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b px-4 sm:px-6 lg:px-8 py-2.5 transition-colors shadow-md">
      <div className="w-full flex items-center justify-between gap-4">
        {/* Brand & Subtitle */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 via-emerald-600 to-cyan-600 shadow-neon-teal border border-teal-300/30">
            <ShieldAlert className="h-5 w-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-black text-xl tracking-tight text-slate-900 dark:text-white">
                CROWD<span className="text-teal-500 dark:text-teal-400">GUARD</span>
              </span>
              <span className="hidden md:inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-teal-500/15 text-teal-600 dark:text-teal-400 border border-teal-500/30 tracking-wider font-mono">
                SOC v1.0
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              Disaster & Crowd Safety Operations Center
            </p>
          </div>
        </div>

        {/* Center Live Clock */}
        <div className="hidden lg:flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-200/70 dark:bg-slate-900/80 border border-slate-300/80 dark:border-teal-500/20 text-xs font-mono text-slate-700 dark:text-slate-300 shadow-inner">
          <Clock className="w-3.5 h-3.5 text-teal-500 dark:text-teal-400" />
          <span className="font-bold tracking-wider">{timeString || "00:00:00"} UTC</span>
          <span className="text-slate-400 dark:text-slate-600">|</span>
          <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
            <Activity className="w-3 h-3" />
            TELEMETRY SYNC
          </span>
        </div>

        {/* Right Actions Bar */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Status Badge */}
          {getStatusBadge(connectionStatus)}

          {/* Pending Alerts Counter Pill */}
          {pendingAlerts.length > 0 && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-500/20 dark:bg-red-500/30 border border-red-500/40 dark:border-red-400/60 text-red-700 dark:text-red-200 text-xs font-extrabold animate-pulse-glow shadow-sm">
              <Radio className="w-3.5 h-3.5 text-red-500 dark:text-red-300 animate-spin" />
              <span>
                {pendingAlerts.length} ACTIVE {pendingAlerts.length === 1 ? "ALERT" : "ALERTS"}
              </span>
            </div>
          )}

          {/* Scope Specs Modal Button */}
          {onOpenScopeModal && (
            <button
              onClick={onOpenScopeModal}
              className="glass-button px-3 py-1.5 rounded-xl text-xs font-bold text-slate-800 dark:text-white hover:text-teal-600 dark:hover:text-teal-300 flex items-center gap-1.5 shadow-sm"
              title="View In-Scope vs Out-of-Scope Architecture"
            >
              <Sparkles className="w-3.5 h-3.5 text-teal-500 dark:text-teal-400" />
              <span className="hidden sm:inline">Scope</span>
            </button>
          )}

          {/* Sound Alert Toggle */}
          <button
            onClick={toggleMute}
            aria-label={isMuted ? "Unmute Audio Alerts" : "Mute Audio Alerts"}
            className="p-2 rounded-xl glass-button text-slate-800 dark:text-white hover:text-teal-500 dark:hover:text-teal-400 transition-all flex items-center justify-center shadow-sm"
            title={isMuted ? "Unmute Sound Alerts" : "Mute Sound Alerts"}
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4 text-slate-400" />
            ) : (
              <Volume2 className="w-4 h-4 text-emerald-500 dark:text-emerald-400 animate-pulse" />
            )}
          </button>

          {/* Dark / Light Theme Toggle */}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
};
