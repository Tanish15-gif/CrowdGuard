import React, { useState, useRef, useEffect } from "react";
import { MapPin, ChevronDown, Check, Users } from "lucide-react";
import { useHub } from "../context/HubContext";
import { RiskLevel } from "../types/contracts";

export const LocationSelector: React.FC = () => {
  const {
    locations,
    selectedLocationId,
    setSelectedLocationId,
    latestReadings,
  } = useHub();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedLoc =
    locations.find((l) => l.locationId === selectedLocationId) || locations[0];
  const selectedReading = selectedLoc
    ? latestReadings[selectedLoc.locationId]
    : undefined;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getRiskBadge = (level?: RiskLevel) => {
    switch (level) {
      case "CRITICAL":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-red-500/20 dark:bg-red-500/30 text-red-700 dark:text-red-300 border border-red-500/40 dark:border-red-500/50">
            CRITICAL
          </span>
        );
      case "HIGH":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-orange-500/20 dark:bg-orange-500/30 text-orange-700 dark:text-orange-300 border border-orange-500/40 dark:border-orange-500/50">
            HIGH
          </span>
        );
      case "MODERATE":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-amber-500/20 dark:bg-amber-500/30 text-amber-700 dark:text-amber-300 border border-amber-500/40 dark:border-amber-500/50">
            MODERATE
          </span>
        );
      case "NORMAL":
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-emerald-500/20 dark:bg-emerald-500/30 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40 dark:border-emerald-500/50">
            NORMAL
          </span>
        );
    }
  };

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="glass-panel px-4 py-2.5 rounded-2xl flex items-center gap-3 hover:border-teal-400 transition-all text-left shadow-lg group min-w-[280px] sm:min-w-[340px]"
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/20 border border-teal-400/40 text-teal-500 dark:text-teal-400 group-hover:scale-105 transition-transform shadow-sm">
          <MapPin className="w-5 h-5" />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-bold">
              Monitoring Zone:
            </span>
            {selectedReading && getRiskBadge(selectedReading.riskLevel)}
          </div>
          <p className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
            {selectedLoc
              ? selectedLoc.locationName.replace(/Gate/gi, "Zone")
              : "Loading Zones..."}
          </p>
        </div>

        <ChevronDown
          className={`w-4 h-4 text-slate-500 dark:text-slate-400 transition-transform duration-200 ${isOpen ? "rotate-180 text-teal-500" : ""}`}
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute left-0 mt-2 w-88 rounded-2xl glass-panel shadow-2xl z-50 p-2 space-y-1.5 animate-in fade-in zoom-in-95 duration-150 border border-teal-500/30">
          <div className="px-3 py-2 text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-2">
            <span>Available Camera Zones ({locations.length})</span>
            <span>Capacity</span>
          </div>

          {locations.map((loc) => {
            const reading = latestReadings[loc.locationId];
            const isSelected = loc.locationId === selectedLocationId;

            return (
              <button
                key={loc.locationId}
                onClick={() => {
                  setSelectedLocationId(loc.locationId);
                  setIsOpen(false);
                }}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl transition-all flex items-center justify-between gap-3 ${
                  isSelected
                    ? "bg-teal-500/20 dark:bg-teal-600/30 border border-teal-400/60 text-slate-900 dark:text-white shadow-sm"
                    : "hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 border border-transparent"
                }`}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-bold text-xs text-slate-900 dark:text-white truncate">
                      {loc.locationName.replace(/Gate/gi, "Zone")}
                    </span>
                    {isSelected && (
                      <Check className="w-4 h-4 text-teal-500 dark:text-teal-400" />
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-300">
                    <span className="flex items-center gap-1 font-mono">
                      <Users className="w-3.5 h-3.5 text-slate-400" />
                      {reading ? `${reading.crowdCount} people` : "Syncing..."}
                    </span>
                    <span>·</span>
                    <span>{loc.zoneCapacity} max</span>
                  </div>
                </div>

                <div>{getRiskBadge(reading?.riskLevel)}</div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
