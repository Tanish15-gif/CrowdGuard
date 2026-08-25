import React, { useState } from "react";
import { StartScreen } from "./components/StartScreen";
import { MonitoringDashboard } from "./components/MonitoringDashboard";

export const App: React.FC = () => {
  const [view, setView] = useState<"start" | "dashboard">("start");

  return (
    <div className="relative min-h-screen">
      {view === "start" ? (
        <StartScreen onStartMonitoring={() => setView("dashboard")} />
      ) : (
        <MonitoringDashboard />
      )}
    </div>
  );
};

export default App;
