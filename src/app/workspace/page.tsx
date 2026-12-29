"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { RefineryLogo } from "@/components/brand/RefineryLogo";
import { DeskShell, type DeskTab } from "@/components/desk/DeskShell";
import { DeskHomeView } from "@/components/desk/DeskHomeView";
import { DeskTasksView } from "@/components/desk/DeskTasksView";
import { DeskCheckInView } from "@/components/desk/DeskCheckInView";
import { DeskMoneyView } from "@/components/desk/DeskMoneyView";
import { DeskOperationsView } from "@/components/desk/DeskOperationsView";
import { DeskReviewView } from "@/components/desk/DeskReviewView";
import { DeskGrowthView } from "@/components/desk/DeskGrowthView";
import { DeskTeamView } from "@/components/desk/DeskTeamView";
import { useBusinessDesk } from "@/context/BusinessDeskStore";

export default function WorkspacePage() {
  const router = useRouter();
  const { hydrated, currentUser, activeBusiness } = useBusinessDesk();
  const [activeTab, setActiveTab] = useState<DeskTab>("home");

  useEffect(() => {
    if (hydrated && !currentUser) {
      router.replace("/login");
    }
  }, [hydrated, currentUser, router]);

  if (!hydrated || !currentUser || !activeBusiness) {
    return (
      <div className="min-h-screen bg-[#131624] flex items-center justify-center text-white">
        <div className="flex flex-col items-center gap-3">
          <RefineryLogo variant="dark" size="md" showSubtitle={false} />
          <p className="text-xs text-slate-400 animate-pulse">
            Loading Business Desk...
          </p>
        </div>
      </div>
    );
  }

  return (
    <DeskShell activeTab={activeTab} onSelectTab={setActiveTab}>
      {activeTab === "home" && <DeskHomeView onNavigate={setActiveTab} />}
      {activeTab === "tasks" && <DeskTasksView />}
      {activeTab === "checkin" && <DeskCheckInView />}
      {activeTab === "money" && <DeskMoneyView />}
      {activeTab === "operations" && <DeskOperationsView />}
      {activeTab === "review" && <DeskReviewView />}
      {activeTab === "growth" && <DeskGrowthView />}
      {activeTab === "team" && <DeskTeamView />}
    </DeskShell>
  );
}
