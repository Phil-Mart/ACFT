import { useState } from "react";
import BottomNav from "./components/BottomNav";
import type { Screen } from "./components/BottomNav";
import { AppProvider } from "./store";
import Dashboard from "./screens/Dashboard";
import Today from "./screens/Today";
import WorkoutLog from "./screens/WorkoutLog";
import Metrics from "./screens/Metrics";
import Plan from "./screens/Plan";
import Settings from "./screens/Settings";

function Screens({ screen }: { screen: Screen }) {
  switch (screen) {
    case "dashboard":
      return <Dashboard />;
    case "today":
      return <Today />;
    case "log":
      return <WorkoutLog />;
    case "metrics":
      return <Metrics />;
    case "plan":
      return <Plan />;
    case "settings":
      return <Settings />;
  }
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("dashboard");

  return (
    <AppProvider>
      <div className="mx-auto min-h-screen max-w-md">
        <main className="safe-top px-4 pt-4 pb-24">
          <Screens screen={screen} />
        </main>
        <BottomNav active={screen} onChange={setScreen} />
      </div>
    </AppProvider>
  );
}
