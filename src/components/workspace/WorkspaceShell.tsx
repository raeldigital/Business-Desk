"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Bell,
  Briefcase,
  Building2,
  CalendarCheck,
  CheckCheck,
  ChevronDown,
  DollarSign,
  FileSpreadsheet,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  Printer,
  RotateCcw,
  Settings,
  Users,
  X,
} from "lucide-react";
import { RefineryLogo } from "@/components/brand/RefineryLogo";
import { ROLE_META } from "@/config/brand";
import { useRefinery } from "@/context/RefineryStore";
import { evaluateTaskEscalation, formatDateTime } from "@/lib/escalation";
import type { RoleCode } from "@/types/refinery";

export type WorkspaceTab =
  | "dashboard"
  | "consultations"
  | "execution"
  | "sales"
  | "settings";

interface WorkspaceShellProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  children: React.ReactNode;
}

export function WorkspaceShell({
  activeTab,
  onSelectTab,
  children,
}: WorkspaceShellProps) {
  const router = useRouter();
  const {
    currentUser,
    currentUserRoles,
    users,
    roles,
    organizations,
    tasks,
    notifications,
    settings,
    activeRoleFocus,
    setActiveRoleFocus,
    inspectedOrgId,
    setInspectedOrgId,
    signInByUserId,
    signOut,
    markAllNotificationsRead,
    resetDemoWorkspace,
  } = useRefinery();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [switcherOpen, setSwitcherOpen] = useState(false);

  if (!currentUser) return null;

  const heldRoleCodes = currentUserRoles.map((r) => r.role);
  const isCeo = heldRoleCodes.includes("ceo");
  const isExecCoach = heldRoleCodes.includes("execution_coach");
  const isExecTeamOnly =
    heldRoleCodes.includes("execution_team") && !isCeo && !isExecCoach;
  const isSalesOnly =
    (heldRoleCodes.includes("sales_member") ||
      heldRoleCodes.includes("sales_lead")) &&
    !isCeo &&
    !isExecCoach;
  const isBusinessOwner = heldRoleCodes.includes("business_owner");

  const userNotifs = notifications.filter(
    (n) => n.recipientId === currentUser.id
  );
  const unreadCount = userNotifs.filter((n) => !n.isRead).length;

  // Count visible red flags for badge
  const visibleTasksForBadge = tasks.filter((t) => {
    if (t.isPersonalSchedule) return false;
    if (isCeo || isExecCoach) {
      return inspectedOrgId === "all" || t.organizationId === inspectedOrgId;
    }
    if (isBusinessOwner) {
      return t.organizationId === currentUser.primaryOrganizationId;
    }
    return t.ownerId === currentUser.id;
  });

  const redFlagCount = visibleTasksForBadge.filter(
    (t) => evaluateTaskEscalation(t, settings).isOverdue
  ).length;

  const navItems: {
    id: WorkspaceTab;
    label: string;
    icon: React.ElementType;
    show: boolean;
    badge?: number;
  }[] = [
    {
      id: "dashboard",
      label: isBusinessOwner
        ? "My Business & My Day"
        : isExecTeamOnly
        ? "My Assigned Tasks"
        : "Command & My Day",
      icon: LayoutDashboard,
      show: true,
    },
    {
      id: "consultations",
      label: "Consultations & Plans",
      icon: CalendarCheck,
      show: isCeo || isExecCoach || isBusinessOwner,
    },
    {
      id: "execution",
      label: isExecTeamOnly
        ? "Deliverables & Deadlines"
        : isBusinessOwner
        ? "Goals, Projects & Delivery"
        : "Goals, Projects & Tasks",
      icon: Briefcase,
      show: true,
      badge: redFlagCount > 0 ? redFlagCount : undefined,
    },
    {
      id: "sales",
      label: isBusinessOwner
        ? "Sales Log & Leads"
        : "Sales, Payments & Health",
      icon: DollarSign,
      show: isCeo || isExecCoach || isSalesOnly || isBusinessOwner,
    },
    {
      id: "settings",
      label: "System Rules & Config",
      icon: Settings,
      show: isCeo,
    },
  ];

  const primaryOrg = organizations.find(
    (o) => o.id === currentUser.primaryOrganizationId
  );

  return (
    <div className="min-h-screen flex bg-[#F7F8FA]">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:flex lg:w-68 lg:flex-col lg:fixed lg:inset-y-0 bg-[#131624] text-white border-r border-white/10 z-30">
        <div className="h-20 px-5 flex items-center justify-between border-b border-white/10">
          <RefineryLogo variant="dark" size="sm" />
        </div>

        {/* Active Organization Pill */}
        <div className="px-4 pt-4 pb-2">
          <div className="rounded-xl bg-white/[0.06] border border-white/10 p-3">
            <p className="text-[10px] uppercase tracking-wider text-[#DCBA6A] font-bold">
              {isCeo || isExecCoach ? "Workspace Scope" : "Isolated Workspace"}
            </p>
            {isCeo || isExecCoach ? (
              <div className="mt-1.5 relative">
                <select
                  value={inspectedOrgId}
                  onChange={(e) => setInspectedOrgId(e.target.value)}
                  className="w-full appearance-none bg-[#1E2235] text-white text-xs font-semibold rounded-lg pl-2.5 pr-7 py-2 border border-white/15 focus:outline-none focus:border-[#C59B47]"
                >
                  <option value="all">All Businesses (Master View)</option>
                  {organizations.map((org) => (
                    <option key={org.id} value={org.id}>
                      {org.isInternal ? `★ ${org.name}` : org.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            ) : (
              <div className="flex items-center gap-2 mt-1">
                <Building2 className="w-4 h-4 text-[#DCBA6A] shrink-0" />
                <span className="text-xs font-semibold text-white truncate">
                  {primaryOrg?.name}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto">
          {navItems
            .filter((item) => item.show)
            .map((item) => {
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
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`px-2 py-0.5 text-[11px] font-bold rounded-full ${
                        active
                          ? "bg-[#131624] text-[#E6C97A]"
                          : "bg-red-600 text-white"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
        </nav>

        {/* Bottom Footer Actions */}
        <div className="p-4 border-t border-white/10 space-y-2">
          <Link
            href="/?public=1"
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
          >
            <Globe className="w-3.5 h-3.5" />
            View Public Landing Page
          </Link>
          <button
            onClick={() => window.print()}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            Export / Print PDF Report
          </button>
          <button
            onClick={() => {
              signOut();
              router.push("/login");
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-red-300 hover:text-red-200 hover:bg-red-500/10 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-68 flex flex-col min-w-0">
        {/* Top Sticky Header */}
        <header className="no-print sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
          <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              {/* Multi-Role Switcher Bar (PDF Section 3 & Open Decision #6!) */}
              {currentUserRoles.length > 1 ? (
                <div className="flex items-center gap-1.5 overflow-x-auto py-1">
                  <span className="hidden sm:inline text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1">
                    Active Role:
                  </span>
                  <button
                    onClick={() => setActiveRoleFocus("all")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                      activeRoleFocus === "all"
                        ? "bg-[#1E2235] text-[#E6C97A] shadow-sm"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    All My Roles ({currentUserRoles.length})
                  </button>
                  {currentUserRoles.map((ra) => (
                    <button
                      key={ra.id}
                      onClick={() => setActiveRoleFocus(ra.role as RoleCode)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                        activeRoleFocus === ra.role
                          ? "bg-[#C59B47] text-[#131624] shadow-sm"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {ROLE_META[ra.role].shortLabel}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-2 min-w-0">
                  <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#1E2235] text-[#E6C97A] truncate">
                    {currentUserRoles[0]?.specialty ||
                      (currentUserRoles[0]
                        ? ROLE_META[currentUserRoles[0].role].label
                        : "Member")}
                  </span>
                  <span className="hidden sm:inline text-xs text-slate-500 truncate">
                    {primaryOrg?.name}
                  </span>
                </div>
              )}
            </div>

            {/* Right Controls: Notifications + Instant Demo Role Switcher */}
            <div className="flex items-center gap-2.5 shrink-0">
              {redFlagCount > 0 && (
                <button
                  onClick={() => onSelectTab("execution")}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-50 border border-red-200 text-red-700 text-xs font-bold hover:bg-red-100 transition-colors"
                >
                  <AlertTriangle className="w-3.5 h-3.5 text-red-600" />
                  {redFlagCount} Red Flag{redFlagCount > 1 ? "s" : ""}
                </button>
              )}

              {/* Notifications Dropdown */}
              <div className="relative">
                <button
                  onClick={() => {
                    setNotifOpen((o) => !o);
                    setSwitcherOpen(false);
                  }}
                  className="relative p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition-colors"
                  aria-label="Notifications"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white shadow-2xl border border-slate-200 z-50 overflow-hidden">
                    <div className="px-4 py-3 bg-[#1E2235] text-white flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider">
                        Alerts &amp; Escalations
                      </span>
                      {unreadCount > 0 && (
                        <button
                          onClick={markAllNotificationsRead}
                          className="inline-flex items-center gap-1 text-[11px] text-[#DCBA6A] hover:underline"
                        >
                          <CheckCheck className="w-3.5 h-3.5" />
                          Mark read
                        </button>
                      )}
                    </div>
                    <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                      {userNotifs.length === 0 ? (
                        <p className="p-6 text-center text-xs text-slate-500">
                          No alerts right now. All deadlines on track!
                        </p>
                      ) : (
                        userNotifs.map((n) => (
                          <div
                            key={n.id}
                            className={`p-3.5 text-xs ${
                              n.isRead ? "bg-white" : "bg-amber-50/40"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`font-bold ${
                                  n.kind === "red_flag"
                                    ? "text-red-700"
                                    : "text-[#1E2235]"
                                }`}
                              >
                                {n.title}
                              </span>
                              <span className="text-[10px] text-slate-400 shrink-0">
                                {formatDateTime(n.createdAt)}
                              </span>
                            </div>
                            <p className="text-slate-600 mt-1 leading-relaxed">
                              {n.body}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* User Profile / Quick Role Tester */}
              <div className="relative">
                <button
                  onClick={() => {
                    setSwitcherOpen((o) => !o);
                    setNotifOpen(false);
                  }}
                  className="inline-flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition-colors"
                >
                  <div className="h-7 w-7 rounded-lg bg-[#1E2235] text-[#E6C97A] font-bold text-xs flex items-center justify-center">
                    {currentUser.avatarInitials}
                  </div>
                  <div className="hidden sm:block text-left">
                    <p className="text-xs font-bold text-[#1E2235] leading-none">
                      {currentUser.fullName.split(" ")[0]}
                    </p>
                    <p className="text-[10px] text-slate-500 mt-0.5 leading-none">
                      Switch View
                    </p>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {switcherOpen && (
                  <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-white shadow-2xl border border-slate-200 z-50 overflow-hidden">
                    <div className="px-4 py-3 bg-[#131624] text-white">
                      <p className="text-xs font-bold">{currentUser.fullName}</p>
                      <p className="text-[11px] text-slate-400">
                        {currentUser.email}
                      </p>
                    </div>

                    <div className="p-2 border-b border-slate-100">
                      <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        Instant Role Switcher (Demo Testing)
                      </p>
                      <div className="max-h-60 overflow-y-auto space-y-1 mt-1">
                        {users.map((u) => {
                          const uRoles = roles.filter((r) => r.userId === u.id);
                          const active = u.id === currentUser.id;
                          return (
                            <button
                              key={u.id}
                              onClick={() => {
                                signInByUserId(u.id);
                                setSwitcherOpen(false);
                                onSelectTab("dashboard");
                              }}
                              className={`w-full text-left px-2.5 py-2 rounded-lg text-xs flex items-center justify-between ${
                                active
                                  ? "bg-[#1E2235] text-white font-semibold"
                                  : "hover:bg-slate-100 text-slate-700"
                              }`}
                            >
                              <div className="truncate pr-2">
                                <p className="truncate">{u.fullName}</p>
                                <p
                                  className={`text-[10px] truncate ${
                                    active ? "text-[#DCBA6A]" : "text-slate-500"
                                  }`}
                                >
                                  {uRoles
                                    .map(
                                      (r) =>
                                        r.specialty || ROLE_META[r.role].shortLabel
                                    )
                                    .join(" + ")}
                                </p>
                              </div>
                              {active && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#C59B47] text-[#131624] font-bold">
                                  Active
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="p-2 flex items-center justify-between gap-2 bg-slate-50">
                      <button
                        onClick={() => {
                          resetDemoWorkspace();
                          setSwitcherOpen(false);
                        }}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium text-slate-600 hover:bg-slate-200/70"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Reset Seed Data
                      </button>
                      <button
                        onClick={() => {
                          signOut();
                          router.push("/login");
                        }}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-red-600 hover:bg-red-50"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="no-print fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-black/60"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="relative w-72 max-w-[85vw] bg-[#131624] text-white flex flex-col justify-between p-4 z-10">
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-white/10">
                  <RefineryLogo variant="dark" size="sm" />
                  <button
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {(isCeo || isExecCoach) && (
                  <div className="mt-4">
                    <label className="text-[10px] uppercase tracking-wider text-[#DCBA6A] font-bold">
                      Client Scope
                    </label>
                    <select
                      value={inspectedOrgId}
                      onChange={(e) => setInspectedOrgId(e.target.value)}
                      className="mt-1 w-full bg-[#1E2235] text-white text-xs font-semibold rounded-lg px-3 py-2 border border-white/15"
                    >
                      <option value="all">All Businesses</option>
                      {organizations.map((org) => (
                        <option key={org.id} value={org.id}>
                          {org.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="mt-4 space-y-1">
                  {navItems
                    .filter((i) => i.show)
                    .map((item) => {
                      const Icon = item.icon;
                      const active = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => {
                            onSelectTab(item.id);
                            setMobileMenuOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-medium ${
                            active
                              ? "bg-[#C59B47] text-[#131624] font-bold"
                              : "text-slate-300 hover:bg-white/5"
                          }`}
                        >
                          <span className="inline-flex items-center gap-3">
                            <Icon className="w-4 h-4" />
                            {item.label}
                          </span>
                          {item.badge !== undefined && (
                            <span className="px-2 py-0.5 text-[11px] rounded-full bg-red-600 text-white font-bold">
                              {item.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                </div>
              </div>

              <div className="pt-4 border-t border-white/10 space-y-2">
                <button
                  onClick={() => {
                    signOut();
                    router.push("/login");
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold text-red-300 hover:bg-red-500/10"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Active View Body */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10 max-w-7xl w-full mx-auto">
          {children}
        </main>

        {/* Mobile Bottom Quick Navigation Bar (Mobile-First Client & Staff Speed!) */}
        <nav className="no-print lg:hidden fixed bottom-0 inset-x-0 bg-[#131624] border-t border-white/10 px-2 py-1.5 flex items-center justify-around z-30">
          {navItems
            .filter((i) => i.show)
            .slice(0, 4)
            .map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectTab(item.id)}
                  className={`relative flex flex-col items-center justify-center py-1.5 px-3 rounded-xl text-[10px] font-semibold min-h-[44px] ${
                    active ? "text-[#E6C97A]" : "text-slate-400"
                  }`}
                >
                  <Icon className="w-4 h-4 mb-0.5" />
                  <span className="truncate max-w-[76px]">
                    {item.id === "dashboard"
                      ? "My Day"
                      : item.id === "consultations"
                      ? "Plans"
                      : item.id === "execution"
                      ? "Projects"
                      : "Sales"}
                  </span>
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
