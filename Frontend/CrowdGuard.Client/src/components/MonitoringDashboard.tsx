import React, { useState } from "react";
import { TopBar } from "./TopBar";
import { LocationSelector } from "./LocationSelector";
import { VideoFeed } from "./VideoFeed";
import { CrowdStatusPanel } from "./CrowdStatusPanel";
import { TrendChart } from "./TrendChart";
import { LocationsList } from "./LocationsList";
import { ActiveAlerts } from "./ActiveAlerts";
import { GateMap } from "./GateMap";
import { RiskExplainer } from "./RiskExplainer";
import { IncidentLog } from "./IncidentLog";
import { Heatmap } from "./Heatmap";
import { ScopeSection } from "./ScopeSection";
import { AIChatbot } from "./AIChatbot";
import { LayoutGrid, Video, TrendingUp, Map, AlertOctagon } from "lucide-react";

export const MonitoringDashboard: React.FC = () => {
  const [isScopeModalOpen, setIsScopeModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "all" | "camera" | "analytics" | "map" | "alerts"
  >("all");

  return (
    <div className="min-h-screen w-full bg-slate-100 dark:bg-[#020617] text-slate-900 dark:text-slate-100 flex flex-col selection:bg-blue-500 selection:text-white transition-colors duration-200">
      {/* Edge-to-Edge Top Navigation Bar */}
      <TopBar onOpenScopeModal={() => setIsScopeModalOpen(true)} />

      {/* Main Command Center Container - Edge to Edge Full Screen Layout */}
      <main className="flex-1 w-full px-4 sm:px-6 lg:px-8 xl:px-10 py-5 space-y-5">
        {/* Header Actions Bar: Zone Selector & Tactical Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-200 dark:border-white/10">
          <div className="flex items-center gap-3">
            <LocationSelector />
          </div>

          {/* Quick Section View Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 bg-slate-200/80 dark:bg-slate-900/90 p-1.5 rounded-2xl border border-slate-300 dark:border-white/15 text-xs shadow-inner">
            <button
              onClick={() => setActiveTab("all")}
              className={`px-3.5 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
                activeTab === "all"
                  ? "bg-teal-600 text-white shadow-md shadow-teal-500/30"
                  : "text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Overview</span>
            </button>
            <button
              onClick={() => setActiveTab("camera")}
              className={`px-3.5 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
                activeTab === "camera"
                  ? "bg-teal-600 text-white shadow-md shadow-teal-500/30"
                  : "text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Video className="w-3.5 h-3.5" />
              <span>Live Vision & Telemetry</span>
            </button>
            <button
              onClick={() => setActiveTab("analytics")}
              className={`px-3.5 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
                activeTab === "analytics"
                  ? "bg-teal-600 text-white shadow-md shadow-teal-500/30"
                  : "text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Trends & Analytics</span>
            </button>
            <button
              onClick={() => setActiveTab("map")}
              className={`px-3.5 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
                activeTab === "map"
                  ? "bg-teal-600 text-white shadow-md shadow-teal-500/30"
                  : "text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Map className="w-3.5 h-3.5" />
              <span>Spatial Map & Heatmap</span>
            </button>
            <button
              onClick={() => setActiveTab("alerts")}
              className={`px-3.5 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
                activeTab === "alerts"
                  ? "bg-teal-600 text-white shadow-md shadow-teal-500/30"
                  : "text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <AlertOctagon className="w-3.5 h-3.5" />
              <span>Incidents & Alerts</span>
            </button>
          </div>
        </div>

        {/* VIEW 1: All Sections / Command Center Overview */}
        {activeTab === "all" && (
          <div className="space-y-5 animate-in fade-in duration-200">
            {/* Row 1: Live Video Feed (7 Cols) + Zone Crowd Telemetry (5 Cols) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-7 xl:col-span-7 2xl:col-span-8 flex flex-col">
                <VideoFeed />
              </div>
              <div className="lg:col-span-5 xl:col-span-5 2xl:col-span-4 flex flex-col">
                <CrowdStatusPanel />
              </div>
            </div>

            {/* Row 2: Trend Graph (8 Cols) + Active Safety Alerts (4 Cols) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-8 flex flex-col">
                <TrendChart />
              </div>
              <div className="lg:col-span-4 flex flex-col">
                <ActiveAlerts />
              </div>
            </div>

            {/* Row 3: Spatial Map (6 Cols) + Explainable Risk Decomposition (6 Cols) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-6 flex flex-col">
                <GateMap />
              </div>
              <div className="lg:col-span-6 flex flex-col">
                <RiskExplainer />
              </div>
            </div>

            {/* Row 4: Thermal Heatmap (6 Cols) + Facility Zones Overview (6 Cols) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-6 flex flex-col">
                <Heatmap />
              </div>
              <div className="lg:col-span-6 flex flex-col">
                <LocationsList />
              </div>
            </div>

            {/* Row 5: Full-Width Public Safety Incident Management Log */}
            <div>
              <IncidentLog />
            </div>

            {/* Row 6: System Scope Boundaries Documentation */}
            <div>
              <ScopeSection />
            </div>
          </div>
        )}

        {/* VIEW 2: Dedicated Live Vision & Telemetry Tab */}
        {activeTab === "camera" && (
          <div className="space-y-5 animate-in fade-in duration-200">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-7 xl:col-span-8 flex flex-col">
                <VideoFeed />
              </div>
              <div className="lg:col-span-5 xl:col-span-4 flex flex-col">
                <CrowdStatusPanel />
              </div>
            </div>
            <div>
              <TrendChart />
            </div>
          </div>
        )}

        {/* VIEW 3: Dedicated Trends & Analytics Tab */}
        {activeTab === "analytics" && (
          <div className="space-y-5 animate-in fade-in duration-200">
            <div>
              <TrendChart />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-6 flex flex-col">
                <RiskExplainer />
              </div>
              <div className="lg:col-span-6 flex flex-col">
                <Heatmap />
              </div>
            </div>
          </div>
        )}

        {/* VIEW 4: Dedicated Spatial Map & Heatmap Tab */}
        {activeTab === "map" && (
          <div className="space-y-5 animate-in fade-in duration-200">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-6 flex flex-col">
                <GateMap />
              </div>
              <div className="lg:col-span-6 flex flex-col">
                <Heatmap />
              </div>
            </div>
            <div>
              <LocationsList />
            </div>
          </div>
        )}

        {/* VIEW 5: Dedicated Incidents & Alerts Tab */}
        {activeTab === "alerts" && (
          <div className="space-y-5 animate-in fade-in duration-200">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-5 flex flex-col">
                <ActiveAlerts />
              </div>
              <div className="lg:col-span-7 flex flex-col">
                <LocationsList />
              </div>
            </div>
            <div>
              <IncidentLog />
            </div>
          </div>
        )}
      </main>

      {/* Optional Scope Modal */}
      {isScopeModalOpen && (
        <ScopeSection
          isModal={true}
          onClose={() => setIsScopeModalOpen(false)}
        />
      )}

      {/* Floating Circular AI Chatbot */}
      <AIChatbot />

      {/* Footer */}
      <footer className="w-full glass-panel border-t py-3.5 px-6 text-center text-xs text-slate-500 dark:text-slate-400 font-medium">
        <p>
          CROWDGUARD · Real-Time Public Safety & Crowd Surge Prevention
          Operations Center
        </p>
      </footer>
    </div>
  );
};
