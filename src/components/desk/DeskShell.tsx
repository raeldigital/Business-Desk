"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Building2,
  CheckSquare,
  ChevronDown,
  ClipboardCheck,
  DollarSign,
  FileBarChart2,
  Globe,
  LayoutDashboard,
  LogOut,
  Package,
  RotateCcw,
  Sparkles,
  Users,
} from "lucide-react";
import { RefineryLogo } from "@/components/brand/RefineryLogo";
import { useBusinessDesk } from "@/context/BusinessDeskStore";

export type DeskTab =
  | "home"
  | "tasks"
  | "checkin"
  | "money"
  | "operations"
  | "review"
  | "growth"
  | "team";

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
    users,
    signInById,
    signOut,
    resetDemoState,
  } = useBusinessDesk();

  const [switcherOpen, setSwitcherOpen] = useState(false);

  if (!currentUser || !activeBusiness) return null;

  const openFlagsCount = liveFlags.filter((f) => f.status === "open").length;

  const navItems: {
    id: DeskTab;
    label: string;
    short: string;
    icon: React.ElementType;
    badge?: number;
  }[] = [
    { id: "home", label: "Dashboard", short: "Home", icon: LayoutDashboard },
    {
      id: "tasks",
      label: "Tasks & Flags",
      short: "Tasks",
      icon: CheckSquare,
      badge: openFlagsCount > 0 ? openFlagsCount : undefined,
    },
    { id: "checkin", label: "Daily Check-In", short: "Check-In", icon: ClipboardCheck },
    { id: "money", label: "Orders & Money", short: "Money", icon: DollarSign },
    { id: "operations", label: "Stock & Clients", short: "Stock", icon: Package },
    { id: "review", label: "Weekly Review", short: "Review", icon: FileBarChart2 },
    { id: "growth", label: "AI & Learning", short: "AI", icon: Sparkles },
    { id: "team", label: "Team & Rules", short: "Team", icon: Users },
  ];

  return (
    <div className="min-h-screen flex bg-[#F7F8FA]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-[#131624] text-white border-r border-white/10 z-30">
        <div className="h-18 px-5 flex items-center gap-2.5 border-b border-white/10">
          <RefineryLogo variant="dark" size="sm" showSubtitle={false} />
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#DCBA6A] border-l border-white/15 pl-2.5">
            Desk
          </span>
        </div>

        {/* Multi-Business Switcher (1 login, several businesses!) */}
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

        <nav className="flex-1 px-3 py-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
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
                {item.badge !== undefined && (
                  <span
                    className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                      active ? "bg-[#131624] text-[#E6C97A]" : "bg-red-600 text-white"
                    }`}
                  >
                    {item.badge}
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
          <button
            onClick={() => {
              signOut();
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
        <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-slate-200/80 h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className="lg:hidden font-bold text-sm text-[#1E2235] truncate">
              {activeBusiness.name}
            </span>
            <div className="hidden lg:flex items-center gap-1.5">
              {currentUser.isPlatformAdmin && (
                <span className="px-2.5 py-1 rounded-lg bg-[#1E2235] text-[#DCBA6A] text-xs font-bold">
                  Platform Admin / Consultant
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

            <div className="relative">
              <button
                onClick={() => setSwitcherOpen((o) => !o)}
                className="inline-flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50"
              >
                <span className="h-7 w-7 rounded-lg bg-[#1E2235] text-[#E6C97A] text-xs font-bold flex items-center justify-center">
                  {currentUser.avatarInitials}
                </span>
                <span className="hidden sm:inline text-xs font-bold text-[#1E2235]">
                  {currentUser.fullName.split(" ")[0]}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {switcherOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white shadow-2xl border border-slate-200 z-50 overflow-hidden">
                  <div className="px-4 py-3 bg-[#131624] text-white">
                    <p className="text-xs font-bold">{currentUser.fullName}</p>
                    <p className="text-[11px] text-slate-400">
                      {currentUser.emailOrPhone}
                    </p>
                  </div>
                  <div className="p-2 max-h-60 overflow-y-auto space-y-1">
                    <p className="px-2 py-1 text-[10px] font-bold uppercase text-slate-400">
                      Switch Demo User
                    </p>
                    {users.map((u) => (
                      <button
                        key={u.id}
                        onClick={() => {
                          signInById(u.id);
                          setSwitcherOpen(false);
                          onSelectTab("home");
                        }}
                        className={`w-full text-left px-2.5 py-2 rounded-lg text-xs ${
                          u.id === currentUser.id
                            ? "bg-[#1E2235] text-white font-semibold"
                            : "hover:bg-slate-100 text-slate-700"
                        }`}
                      >
                        {u.fullName}
                      </button>
                    ))}
                  </div>
                  <div className="p-2 border-t border-slate-100 flex items-center justify-between bg-slate-50">
                    <button
                      onClick={() => {
                        resetDemoState();
                        setSwitcherOpen(false);
                      }}
                      className="inline-flex items-center gap-1 text-[11px] text-slate-600 px-2 py-1 hover:bg-slate-200/70 rounded"
                    >
                      <RotateCcw className="w-3 h-3" /> Reset Demo
                    </button>
                    <button
                      onClick={() => {
                        signOut();
                        router.push("/login");
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-600 px-2 py-1 hover:bg-red-50 rounded"
                    >
                      <LogOut className="w-3 h-3" /> Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10 max-w-6xl w-full mx-auto">
          {children}
        </main>

        {/* Mobile Bottom Nav (scrollable for all tabs on small screens) */}
        <nav className="no-print lg:hidden fixed bottom-0 inset-x-0 bg-[#131624] border-t border-white/10 px-1 py-1.5 flex items-center justify-start sm:justify-around overflow-x-auto gap-1 z-30">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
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
                {item.badge !== undefined && (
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
