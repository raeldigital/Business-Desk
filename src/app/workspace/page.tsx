"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { RefineryLogo } from "@/components/brand/RefineryLogo";
import {
  WorkspaceShell,
  type WorkspaceTab,
} from "@/components/workspace/WorkspaceShell";
import { DashboardOverview } from "@/components/workspace/DashboardOverview";
import { ConsultationsView } from "@/components/workspace/ConsultationsView";
import { ExecutionEngineView } from "@/components/workspace/ExecutionEngineView";
import { SalesHealthView } from "@/components/workspace/SalesHealthView";
import { SystemSettingsView } from "@/components/workspace/SystemSettingsView";
import { useRefinery } from "@/context/RefineryStore";

export default function WorkspacePage() {
  const router = useRouter();
  const { hydrated, currentUser } = useRefinery();
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("dashboard");

  useEffect(() => {
    if (hydrated && !currentUser) {
      router.replace("/login");
    }
  }, [hydrated, currentUser, router]);

  if (!hydrated || !currentUser) {
    return (
      <div className="min-h-screen bg-[#131624] flex items-center justify-center text-white">
        <div className="flex flex-col items-center gap-3">
          <RefineryLogo variant="dark" size="md" />
          <p className="text-xs text-slate-400 animate-pulse">
            Loading your Refinery workspace...
          </p>
        </div>
      </div>
    );
  }

  return (
    <WorkspaceShell activeTab={activeTab} onSelectTab={setActiveTab}>
      {activeTab === "dashboard" && (
        <DashboardOverview onNavigate={setActiveTab} />
      )}
      {activeTab === "consultations" && <ConsultationsView />}
      {activeTab === "execution" && <ExecutionEngineView />}
      {activeTab === "sales" && <SalesHealthView />}
      {activeTab === "settings" && <SystemSettingsView />}
    </WorkspaceShell>
  );
}
