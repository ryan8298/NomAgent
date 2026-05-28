import { AppProvider, useApp } from "@/lib/app-context";
import { TopBar } from "@/components/TopBar";
import { Sidebar } from "@/components/Sidebar";
import { ToastStack } from "@/components/ToastStack";

import { SchedulingBoard } from "@/sections/SchedulingBoard";
import CycleHistory from "@/sections/CycleHistory";
import Shippers from "@/sections/Shippers";
import Contracts from "@/sections/Contracts";
import Nominations from "@/sections/Nominations";
import ReNominations from "@/sections/ReNominations";
import EdiInspector from "@/sections/EdiInspector";
import Imbalances from "@/sections/Imbalances";
import Interconnects from "@/sections/Interconnects";
import Compliance from "@/sections/Compliance";
import Reports from "@/sections/Reports";
import Settings from "@/sections/Settings";

function AppShell() {
  const { currentSection } = useApp();

  const renderSection = () => {
    switch (currentSection) {
      case "scheduling_board":   return <SchedulingBoard />;
      case "cycle_history":      return <CycleHistory />;
      case "shippers":           return <Shippers />;
      case "contracts":          return <Contracts />;
      case "nominations":        return <Nominations />;
      case "renominations":      return <ReNominations />;
      case "edi_inspector":      return <EdiInspector />;
      case "imbalances":         return <Imbalances />;
      case "interconnects":      return <Interconnects />;
      case "compliance":         return <Compliance />;
      case "reports":            return <Reports />;
      case "settings":           return <Settings />;
      default:                   return <SchedulingBoard />;
    }
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden" style={{ background: '#0A0E1A' }}>
      {/* Top Bar — fixed height 48px */}
      <TopBar />

      {/* Body — Sidebar + Section */}
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-hidden" style={{ background: '#0A0E1A' }}>
          {renderSection()}
        </main>
      </div>

      {/* Toast Stack */}
      <ToastStack />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
