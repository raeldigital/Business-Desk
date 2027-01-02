"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Building2,
  ChevronDown,
  Globe,
  LogOut,
  RefreshCw,
} from "lucide-react";
import { RefineryLogo } from "@/components/brand/RefineryLogo";
import { DESK_NAV_ITEMS, type DeskTab } from "@/config/navigation";
import { useBusinessDesk } from "@/context/BusinessDeskStore";

export type { DeskTab };

interface DeskShellProps {
  activeTab: DeskTab;
  onSelectTab: (tab: DeskTab) => void;
  children: React.ReactNode;
}

export function DeskShell({ activeTab, onSelectTab, children }: DeskShellProps) {
  const router = useRouter();
  const {
    currentUser,
    activeBusiness,
    accessibleBusinesses,
    setActiveBusinessId,
    activeRoles,
    liveFlags,
    loadingData,
    lastError,
    clearError,
    refreshWorkspace,
    signOut,
  } = useBusinessDesk();

  if (!currentUser || !activeBusiness) return null;

  const openFlagsCount = liveFlags.filter((f) => f.status === "open").length;

  return (
    <div className="min-h-screen flex bg-[#F7F8FA]">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-[#131624] text-white border-r border-white/10 z-30">
        <div className="h-18 px-5 flex items-center gap-2.5 border-b border-white/10">
          <RefineryLogo variant="dark" size="sm" showSubtitle={false} />
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#DCBA6A] border-l border-white/15 pl-2.5">
            Desk
          </span>
        </div>

        {/* Multi-Business Switcher */}
        <div className="px-4 pt-4 pb-2">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            Active Business Space
          </p>
          {accessibleBusinesses.length > 1 ? (
            <div className="relative">
              <select
                value={activeBusiness.id}
                onChange={(e) => setActiveBusinessId(e.target.value)}
                className="w-full appearance-none rounded-xl bg-[#1E2235] border border-white/15 text-xs font-semibold text-white pl-3 pr-8 py-2.5 focus:outline-none focus:border-[#C59B47]"
              >
                {accessibleBusinesses.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-xl bg-white/[0.06] border border-white/10 px-3 py-2.5">
              <Building2 className="w-4 h-4 text-[#DCBA6A] shrink-0" />
              <span className="text-xs font-semibold truncate">
                {activeBusiness.name}
              </span>
            </div>
          )}
          <p className="text-[10px] text-slate-400 mt-1.5 capitalize">
            {activeBusiness.industry} · {activeBusiness.currency}
          </p>
        </div>

        <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto">
          {DESK_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            const badge =
              item.id === "tasks" && openFlagsCount > 0
                ? openFlagsCount
                : undefined;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? "bg-gradient-to-r from-[#C59B47] to-[#A97E2B] text-[#131624] font-bold shadow-md"
                    : "text-slate-300 hover:bg-white/[0.06] hover:text-white"
                }`}
              >
                <span className="inline-flex items-center gap-3">
                  <Icon className="w-4 h-4" />
                  {item.label}
                </span>
                {badge !== undefined && (
                  <span
                    className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                      active
                        ? "bg-[#131624] text-[#E6C97A]"
                        : "bg-red-600 text-white"
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-1.5">
          <Link
            href="/?public=1"
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-white/5"
          >
            <Globe className="w-3.5 h-3.5" />
            Landing Page
          </Link>
          <Link
            href="/privacy"
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-white/5"
          >
            NDPA Privacy Policy
          </Link>
          <button
            onClick={async () => {
              await signOut();
              router.push("/login");
            }}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-red-300 hover:bg-red-500/10"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="no-print sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-slate-200/80 h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className="lg:hidden font-bold text-sm text-[#1E2235] truncate">
              {activeBusiness.name}
            </span>
            <div className="hidden lg:flex items-center gap-1.5">
              {currentUser.isPlatformAdmin && (
                <span className="px-2.5 py-1 rounded-lg bg-[#1E2235] text-[#DCBA6A] text-xs font-bold">
                  Platform Admin
                </span>
              )}
              {activeRoles.map((r) => (
                <span
                  key={r.id}
                  className="px-2.5 py-1 rounded-lg bg-[#1E2235]/5 text-[#1E2235] text-xs font-semibold border border-slate-200"
                >
                  {r.name}
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {openFlagsCount > 0 && (
              <button
                onClick={() => onSelectTab("tasks")}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-red-50 border border-red-200 text-red-700 text-xs font-bold"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                {openFlagsCount}
              </button>
            )}

            <button
              onClick={() => void refreshWorkspace()}
              className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600"
              title="Sync latest data"
            >
              <RefreshCw
                className={`w-4 h-4 ${loadingData ? "animate-spin" : ""}`}
              />
            </button>

            <button
              onClick={async () => {
                await signOut();
                router.push("/login");
              }}
              className="lg:hidden p-2 rounded-xl border border-slate-200 bg-white hover:bg-red-50 text-red-600"
              title="Sign Out"
              aria-label="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>

            <div className="inline-flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl border border-slate-200 bg-white">
              <span className="h-7 w-7 rounded-lg bg-[#1E2235] text-[#E6C97A] text-xs font-bold flex items-center justify-center">
                {currentUser.avatarInitials}
              </span>
              <span className="hidden sm:inline text-xs font-bold text-[#1E2235]">
                {currentUser.fullName.split(" ")[0]}
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10 max-w-6xl w-full mx-auto">
          {lastError && (
            <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-800 flex items-center justify-between gap-3">
              <span className="font-medium">{lastError}</span>
              <button
                onClick={clearError}
                className="font-bold underline shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}
          {children}
        </main>

        {/* Mobile Bottom Nav */}
        <nav className="no-print lg:hidden fixed bottom-0 inset-x-0 bg-[#131624] border-t border-white/10 px-1 py-1.5 flex items-center justify-start sm:justify-around overflow-x-auto gap-1 z-30">
          {DESK_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            const badge =
              item.id === "tasks" && openFlagsCount > 0
                ? openFlagsCount
                : undefined;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`relative flex flex-col items-center justify-center py-1 px-3 rounded-xl text-[10px] font-semibold min-h-[44px] shrink-0 ${
                  active ? "text-[#E6C97A]" : "text-slate-400"
                }`}
              >
                <Icon className="w-4 h-4 mb-0.5" />
                {item.short}
                {badge !== undefined && (
                  <span className="absolute top-1 right-2 h-2 w-2 rounded-full bg-red-500" />
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
