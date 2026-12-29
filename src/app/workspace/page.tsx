"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, LogOut, UserPlus } from "lucide-react";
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
import { CURRENCIES, INDUSTRY_TEMPLATES } from "@/lib/industry-templates";
import type { IndustryKey } from "@/types/business-desk";

export default function WorkspacePage() {
  const router = useRouter();
  const {
    hydrated,
    loadingData,
    authUserId,
    currentUser,
    activeBusiness,
    provisionFirstBusiness,
    redeemInviteForCurrentUser,
    signOut,
  } = useBusinessDesk();

  const [activeTab, setActiveTab] = useState<DeskTab>("home");

  // Post-email-confirmation 0-business onboarding fallback state
  const [setupMode, setSetupMode] = useState<"business" | "invite">("business");
  const [ownerName, setOwnerName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [industry, setIndustry] = useState<IndustryKey>("general");
  const [currency, setCurrency] = useState("NGN");
  const [monthlyTarget, setMonthlyTarget] = useState("5000000");
  const [inviteToken, setInviteToken] = useState("");
  const [setupBusy, setSetupBusy] = useState(false);
  const [setupError, setSetupError] = useState("");

  useEffect(() => {
    if (hydrated && !authUserId) {
      router.replace("/login");
    }
  }, [hydrated, authUserId, router]);

  if (!hydrated || !authUserId || loadingData) {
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

  // Signed in (e.g. just confirmed email) but has 0 businesses yet
  if (!activeBusiness) {
    const handleFinishBusiness = async (e: React.FormEvent) => {
      e.preventDefault();
      setSetupError("");
      setSetupBusy(true);
      const res = await provisionFirstBusiness({
        ownerName: ownerName || currentUser?.fullName || "Owner",
        businessName,
        industry,
        currency,
        monthlySalesTarget: Number(monthlyTarget) || 0,
      });
      setSetupBusy(false);
      if (!res.ok) setSetupError(res.error || "Could not create business.");
    };

    const handleRedeem = async (e: React.FormEvent) => {
      e.preventDefault();
      setSetupError("");
      setSetupBusy(true);
      const res = await redeemInviteForCurrentUser(
        ownerName || currentUser?.fullName || "Team Member",
        inviteToken
      );
      setSetupBusy(false);
      if (!res.ok) setSetupError(res.error || "Invite code invalid.");
    };

    return (
      <div className="min-h-screen bg-[#131624] flex items-center justify-center p-4">
        <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between">
            <RefineryLogo variant="light" size="sm" showSubtitle={false} />
            <button
              onClick={async () => {
                await signOut();
                router.push("/login");
              }}
              className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-red-600"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>

          <div>
            <h1 className="text-xl font-bold text-[#1E2235]">
              Finish Setting Up Your Account
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Create your private business workspace or join an existing team
              with an invite code.
            </p>
          </div>

          <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100 text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setSetupMode("business");
                setSetupError("");
              }}
              className={`py-2 rounded-lg inline-flex items-center justify-center gap-1.5 ${
                setupMode === "business"
                  ? "bg-[#1E2235] text-white"
                  : "text-slate-600"
              }`}
            >
              <Building2 className="w-3.5 h-3.5" /> New Business
            </button>
            <button
              type="button"
              onClick={() => {
                setSetupMode("invite");
                setSetupError("");
              }}
              className={`py-2 rounded-lg inline-flex items-center justify-center gap-1.5 ${
                setupMode === "invite"
                  ? "bg-[#1E2235] text-white"
                  : "text-slate-600"
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" /> Join With Invite
            </button>
          </div>

          {setupError && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-700 font-medium">
              {setupError}
            </div>
          )}

          {setupMode === "business" ? (
            <form onSubmit={handleFinishBusiness} className="space-y-3">
              <input
                required
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="Your Full Name *"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
              <input
                required
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="Business Name *"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value as IndustryKey)}
                  className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs bg-white"
                >
                  {Object.values(INDUSTRY_TEMPLATES).map((t) => (
                    <option key={t.key} value={t.key}>
                      {t.label}
                    </option>
                  ))}
                </select>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs bg-white"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
              <input
                type="number"
                min="0"
                value={monthlyTarget}
                onChange={(e) => setMonthlyTarget(e.target.value)}
                placeholder="Monthly Sales Target"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
              <button
                type="submit"
                disabled={setupBusy}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#C59B47] to-[#AD822F] text-[#131624] font-bold text-sm disabled:opacity-60"
              >
                {setupBusy ? "Creating Workspace..." : "Launch Business Desk"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRedeem} className="space-y-3">
              <input
                required
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="Your Full Name *"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
              <input
                required
                value={inviteToken}
                onChange={(e) => setInviteToken(e.target.value)}
                placeholder="Invite Code (e.g. A1B2C3D4) *"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-mono uppercase tracking-widest"
              />
              <button
                type="submit"
                disabled={setupBusy}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#C59B47] to-[#AD822F] text-[#131624] font-bold text-sm disabled:opacity-60"
              >
                {setupBusy ? "Joining..." : "Join Team Workspace"}
              </button>
            </form>
          )}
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
