"use client";

import { useState } from "react";
import Sidebar, { View } from "@/components/Sidebar";
import Dashboard from "@/components/Dashboard";
import CompareView from "@/components/CompareView";
import SavedRequests from "@/components/SavedRequests";
import AboutPanel from "@/components/AboutPanel";

export default function Page() {
  const [view, setView] = useState<View>("dashboard");

  return (
    <div className="flex flex-col md:flex-row min-h-screen">
      <Sidebar active={view} onChange={setView} />
     <main className="flex-1 px-4 py-6 md:px-10 md:py-10 max-w-5xl">

  {view === "dashboard" && <Dashboard />}
  {view === "compare" && <CompareView />}
  {view === "saved" && <SavedRequests />}
  {view === "Project" && <AboutPanel />}
</main>
    </div>
  );
}
