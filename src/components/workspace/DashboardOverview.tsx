"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BellRing,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  DollarSign,
  Flag,
  Lock,
  MapPin,
  Plus,
  Sparkles,
  Target,
  TrendingUp,
  Truck,
} from "lucide-react";
import { ROLE_META } from "@/config/brand";
import { useRefinery } from "@/context/RefineryStore";
import {
  computeSaleBalances,
  evaluateGoalHealth,
  evaluateTaskEscalation,
  formatDateTime,
  formatMoney,
} from "@/lib/escalation";
import type { WorkspaceTab } from "@/components/workspace/WorkspaceShell";
import type { TaskStatus } from "@/types/refinery";

interface DashboardOverviewProps {
  onNavigate: (tab: WorkspaceTab) => void;
}

export function DashboardOverview({ onNavigate }: DashboardOverviewProps) {
  const {
    currentUser,
    currentUserRoles,
    organizations,
    users,
    consultations,
    goals,
    projects,
    tasks,
    sales,
    leads,
    settings,
    activeRoleFocus,
    inspectedOrgId,
    setInspectedOrgId,
    createTask,
    updateTaskStatus,
  } = useRefinery();

  const [quickTaskTitle, setQuickTaskTitle] = useState("");
  const [quickTaskPrivate, setQuickTaskPrivate] = useState(false);

  if (!currentUser) return null;

  const heldRoles = currentUserRoles.map((r) => r.role);
  const isCeo = heldRoles.includes("ceo");
  const isExecCoach = heldRoles.includes("execution_coach");
  const isExecTeamOnly =
    heldRoles.includes("execution_team") && !isCeo && !isExecCoach;
  const isBusinessOwner =
    heldRoles.includes("business_owner") && !isCeo && !isExecCoach;

  const primaryOrg = organizations.find(
    (o) => o.id === currentUser.primaryOrganizationId
  );

  // Scoped tasks for "My Day" (Person-centric + Multi-Role Switcher support!)
  const myOwnTasks = tasks
    .filter((t) => {
      if (t.ownerId !== currentUser.id) return false;
      if (activeRoleFocus !== "all") {
        return !t.roleContext || t.roleContext === activeRoleFocus;
      }
      return true;
    })
    .sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime());

  // Scoped organization filter for metrics
  const matchesScope = (orgId: string) => {
    if (isBusinessOwner) return orgId === currentUser.primaryOrganizationId;
    if (inspectedOrgId !== "all") return orgId === inspectedOrgId;
    return true;
  };

  const scopedSales = sales.filter((s) => matchesScope(s.organizationId));
  const totalSalesMade = scopedSales.reduce((sum, s) => sum + s.saleAmount, 0);
  const totalCashCollected = scopedSales.reduce(
    (sum, s) => sum + s.amountPaid,
    0
  );
  const totalOutstanding = scopedSales.reduce(
    (sum, s) => sum + computeSaleBalances(s).balanceDue,
    0
  );

  const scopedLeads = leads.filter((l) => matchesScope(l.organizationId));
  const unclosedLeads = scopedLeads.filter(
    (l) => l.stage !== "closed_won" && l.stage !== "closed_lost"
  );

  const scopedGoals = goals.filter((g) => matchesScope(g.organizationId));
  const scopedProjects = projects.filter((p) => matchesScope(p.organizationId));
  const scopedPlanTasks = tasks.filter(
    (t) => !t.isPersonalSchedule && matchesScope(t.organizationId)
  );
  const activeRedFlags = scopedPlanTasks.filter(
    (t) => evaluateTaskEscalation(t, settings).isOverdue
  );

  // Refinery Team Delivery View for Business Owners (PDF Section 6, 8 & 9!)
  const refineryDeliveryTasks = isBusinessOwner
    ? tasks.filter(
        (t) =>
          t.organizationId === currentUser.primaryOrganizationId &&
          !t.isPersonalSchedule &&
          t.assigneeGroup === "refinery_team"
      )
    : [];

  const upcomingConsultations = consultations
    .filter((c) => matchesScope(c.organizationId))
    .sort(
      (a, b) =>
        new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime()
    );

  const handleQuickAddMyDay = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTaskTitle.trim()) return;
    const targetOrgId =
      inspectedOrgId !== "all"
        ? inspectedOrgId
        : currentUser.primaryOrganizationId;

    createTask({
      organizationId: targetOrgId,
      title: quickTaskTitle.trim(),
      ownerId: currentUser.id,
      assigneeGroup: isBusinessOwner ? "business_owner" : "coach",
      specialtyTag: "My Day Schedule",
      roleContext:
        activeRoleFocus !== "all"
          ? activeRoleFocus
          : currentUserRoles[0]?.role ?? "business_owner",
      dueAt: new Date(Date.now() + 8 * 3600 * 1000).toISOString(),
      isPersonalSchedule: true,
      isPrivateToOwner: quickTaskPrivate,
    });
    setQuickTaskTitle("");
    setQuickTaskPrivate(false);
  };

  return (
    <div className="space-y-6">
      {/* Executive Welcome Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#131624] via-[#1E2235] to-[#262C45] text-white p-6 shadow-md border border-white/10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#C59B47]/20 text-[#E6C97A] border border-[#C59B47]/40">
                <Sparkles className="w-3 h-3" />
                {isBusinessOwner
                  ? `${primaryOrg?.name} · Business Management System`
                  : inspectedOrgId !== "all"
                  ? `Inspecting: ${
                      organizations.find((o) => o.id === inspectedOrgId)?.name
                    }`
                  : "The Refinery Work System · Single Source of Truth"}
              </span>
              {activeRoleFocus !== "all" && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white/15 text-white">
                  Focused on: {ROLE_META[activeRoleFocus].label}
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mt-2">
              Welcome, {currentUser.fullName.split(" ")[0]}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
              {isExecTeamOnly
                ? "Here is everything on your table right now, ordered by deadline."
                : isBusinessOwner
                ? "Track your 90-day transformation plan, run your My Day schedule, log sales in seconds, and monitor Refinery creative delivery dates."
                : "Real-time visibility across responsibilities, hand-offs, red flags, and business sales health."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {!isExecTeamOnly && (
              <button
                onClick={() => onNavigate("sales")}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#C59B47] to-[#A97E2B] text-[#131624] font-bold text-xs sm:text-sm shadow-md hover:brightness-105 min-h-[44px]"
              >
                <DollarSign className="w-4 h-4" />
                Log a Sale
              </button>
            )}
            <button
              onClick={() => onNavigate("execution")}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-xs sm:text-sm min-h-[44px]"
            >
              View All Projects
              <ArrowRight className="w-4 h-4 text-[#DCBA6A]" />
            </button>
          </div>
        </div>
      </div>

      {/* Top KPI Cards (Filtered by Role!) */}
      {!isExecTeamOnly && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">
                My Open Tasks
              </span>
              <Clock className="w-4 h-4 text-[#9A7428]" />
            </div>
            <p className="text-2xl font-bold text-[#1E2235] mt-2">
              {myOwnTasks.filter((t) => t.status !== "delivered").length}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              {myOwnTasks.filter((t) => t.status === "delivered").length}{" "}
              delivered so far
            </p>
          </div>

          <div
            onClick={() => onNavigate("execution")}
            className={`cursor-pointer rounded-2xl border p-4 sm:p-5 shadow-xs transition-all ${
              activeRedFlags.length > 0
                ? "bg-red-50/70 border-red-200 hover:bg-red-50"
                : "bg-white border-slate-200"
            }`}
          >
            <div className="flex items-center justify-between">
              <span
                className={`text-xs font-semibold ${
                  activeRedFlags.length > 0 ? "text-red-700" : "text-slate-500"
                }`}
              >
                Red-Flag Risks
              </span>
              <AlertTriangle
                className={`w-4 h-4 ${
                  activeRedFlags.length > 0
                    ? "text-red-600"
                    : "text-emerald-600"
                }`}
              />
            </div>
            <p
              className={`text-2xl font-bold mt-2 ${
                activeRedFlags.length > 0 ? "text-red-700" : "text-emerald-700"
              }`}
            >
              {activeRedFlags.length}
            </p>
            <p className="text-[11px] text-slate-600 mt-1">
              {activeRedFlags.length > 0
                ? "Overdue tasks escalating risk"
                : "Zero overdue plan tasks"}
            </p>
          </div>

          <div
            onClick={() => onNavigate("sales")}
            className="cursor-pointer rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 shadow-xs hover:border-[#C59B47]/50 transition-all"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">
                Payments Collected
              </span>
              <TrendingUp className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="text-xl sm:text-2xl font-bold text-[#1E2235] mt-2 truncate">
              {formatMoney(totalCashCollected, "NGN")}
            </p>
            <p className="text-[11px] text-amber-700 font-medium mt-1 truncate">
              {totalOutstanding > 0
                ? `${formatMoney(totalOutstanding, "NGN")} installment balance`
                : `of ${formatMoney(totalSalesMade, "NGN")} sales made`}
            </p>
          </div>

          <div
            onClick={() => onNavigate("sales")}
            className="cursor-pointer rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 shadow-xs hover:border-[#C59B47]/50 transition-all"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">
                Open Leads Pipeline
              </span>
              <Target className="w-4 h-4 text-[#1E2235]" />
            </div>
            <p className="text-2xl font-bold text-[#1E2235] mt-2">
              {unclosedLeads.length}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              {scopedLeads.filter((l) => l.stage === "closed_won").length} closed
              won
            </p>
          </div>
        </div>
      )}

      {/* Main 2-Column Grid: Left = My Day & Action Tasks | Right = Role-Specific Context */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN (7 cols): Combined "My Day" & Personal Schedule */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl bg-white border border-slate-200/90 shadow-xs p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-base font-bold text-[#1E2235]">
                  My Day &amp; Assigned Responsibilities
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {currentUserRoles.length > 1
                    ? activeRoleFocus === "all"
                      ? "Combined across all roles you hold — click a role pill in the top bar to filter."
                      : `Filtered to ${ROLE_META[activeRoleFocus].label} responsibilities.`
                    : "Everything assigned directly to you, plus your self-added daily schedule."}
                </p>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 self-start sm:self-center">
                {myOwnTasks.length} item{myOwnTasks.length === 1 ? "" : "s"}
              </span>
            </div>

            {/* Quick 3-Second Add to My Day (PDF Section 9 & 13 Mobile-First Speed!) */}
            <form
              onSubmit={handleQuickAddMyDay}
              className="mt-4 flex flex-col sm:flex-row gap-2"
            >
              <input
                type="text"
                value={quickTaskTitle}
                onChange={(e) => setQuickTaskTitle(e.target.value)}
                placeholder='Quick add to My Day (e.g. "Take pricing course today", "Call supplier at 3pm")...'
                className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C59B47]"
              />
              <div className="flex items-center gap-2">
                {isBusinessOwner && (
                  <label
                    className="inline-flex items-center gap-1.5 text-[11px] text-slate-600 px-2.5 py-2 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer select-none"
                    title="Hide personal schedule item from coaches"
                  >
                    <input
                      type="checkbox"
                      checked={quickTaskPrivate}
                      onChange={(e) => setQuickTaskPrivate(e.target.checked)}
                      className="rounded accent-[#1E2235]"
                    />
                    <Lock className="w-3 h-3 text-slate-500" />
                    Private
                  </label>
                )}
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#1E2235] hover:bg-[#2A304A] text-white text-xs font-bold shrink-0 min-h-[42px]"
                >
                  <Plus className="w-4 h-4 text-[#DCBA6A]" />
                  Add Today
                </button>
              </div>
            </form>

            {/* Task List */}
            <div className="mt-4 space-y-2.5">
              {myOwnTasks.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500">
                  Nothing pending in this view! Add a daily item above or switch
                  roles.
                </div>
              ) : (
                myOwnTasks.map((task) => {
                  const ev = evaluateTaskEscalation(task, settings);
                  const proj = projects.find((p) => p.id === task.projectId);
                  return (
                    <div
                      key={task.id}
                      className={`rounded-xl border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        ev.isOverdue
                          ? "bg-red-50/70 border-red-200"
                          : ev.effectiveStatus === "delivered"
                          ? "bg-emerald-50/30 border-emerald-200/70"
                          : "bg-slate-50/70 border-slate-200/80"
                      }`}
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {task.roleContext && (
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                                ROLE_META[task.roleContext].badgeBg
                              }`}
                            >
                              {ROLE_META[task.roleContext].shortLabel}
                            </span>
                          )}
                          {task.isPersonalSchedule ? (
                            <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-200/80 text-slate-700">
                              My Day Schedule
                              {task.isPrivateToOwner ? " · Private" : ""}
                            </span>
                          ) : (
                            proj && (
                              <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-[#C59B47]/15 text-[#7D5B18] truncate max-w-[220px]">
                                {proj.title}
                              </span>
                            )
                          )}
                          {ev.isOverdue && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-600 text-white">
                              OVERDUE · {ev.daysLate}d late
                            </span>
                          )}
                        </div>

                        <p
                          className={`text-sm font-semibold ${
                            task.status === "delivered"
                              ? "line-through text-slate-400"
                              : "text-[#1E2235]"
                          }`}
                        >
                          {task.title}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Due: <strong>{formatDateTime(task.dueAt)}</strong>
                        </p>
                      </div>

                      <select
                        value={task.status}
                        onChange={(e) =>
                          updateTaskStatus(
                            task.id,
                            e.target.value as TaskStatus
                          )
                        }
                        className={`rounded-xl border px-3 py-2 text-xs font-bold shrink-0 ${
                          task.status === "delivered"
                            ? "bg-emerald-600 text-white border-emerald-700"
                            : ev.isOverdue
                            ? "bg-white text-red-700 border-red-300"
                            : "bg-white text-[#1E2235] border-slate-300"
                        }`}
                      >
                        <option value="not_started">Not Started</option>
                        <option value="in_progress">In Progress</option>
                        <option value="delivered">✓ Delivered</option>
                      </select>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* BUSINESS OWNER EXCLUSIVE: Refinery Creative Team Delivery View (PDF Section 6, 8 & 9!) */}
          {isBusinessOwner && (
            <div className="rounded-2xl bg-white border border-slate-200/90 shadow-xs p-5 sm:p-6">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-xl bg-[#1E2235] text-[#DCBA6A] flex items-center justify-center">
                    <Truck className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-[#1E2235]">
                      The Refinery Team Delivery Schedule
                    </h2>
                    <p className="text-xs text-slate-500">
                      Live delivery dates for your Brand Designer, Videographer,
                      Editor &amp; Social Media Manager
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-4 space-y-2.5">
                {refineryDeliveryTasks.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4 text-center">
                    No Refinery team deliverables scheduled yet.
                  </p>
                ) : (
                  refineryDeliveryTasks.map((t) => {
                    const specialist = users.find((u) => u.id === t.ownerId);
                    const ev = evaluateTaskEscalation(t, settings);
                    return (
                      <div
                        key={t.id}
                        className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-indigo-100 text-indigo-800">
                              {t.specialtyTag || "Refinery Specialist"}
                            </span>
                            <span className="text-xs text-slate-500">
                              {specialist?.fullName}
                            </span>
                          </div>
                          <p className="text-sm font-semibold text-[#1E2235] mt-1">
                            {t.title}
                          </p>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            Expected Delivery:{" "}
                            <strong>{formatDateTime(t.dueAt)}</strong>
                          </p>
                        </div>

                        <span
                          className={`self-start sm:self-center px-3 py-1 rounded-full text-xs font-bold ${
                            t.status === "delivered"
                              ? "bg-emerald-100 text-emerald-800"
                              : ev.isOverdue
                              ? "bg-red-100 text-red-700"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {t.status === "delivered"
                            ? "✓ Delivered"
                            : ev.isOverdue
                            ? `Delayed (${ev.daysLate}d)`
                            : t.status === "in_progress"
                            ? "In Production"
                            : "Scheduled"}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN (5 cols): Client Health Portfolio / Periodic Goals / Consultations & Reminders */}
        <div className="lg:col-span-5 space-y-6">
          {/* CEO & Execution Coach: All Client Accounts Master Portfolio */}
          {(isCeo || isExecCoach) && (
            <div className="rounded-2xl bg-white border border-slate-200/90 shadow-xs p-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-bold text-[#1E2235] flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-[#9A7428]" />
                  Organizations &amp; Client Health
                </h2>
                {inspectedOrgId !== "all" && (
                  <button
                    onClick={() => setInspectedOrgId("all")}
                    className="text-xs font-semibold text-[#9A7428] hover:underline"
                  >
                    Show All
                  </button>
                )}
              </div>
              <p className="text-xs text-slate-500 mb-3">
                Click any business below to jump directly into its account,
                tasks, and sales numbers:
              </p>

              <div className="space-y-2.5">
                {organizations.map((org) => {
                  const orgGoals = goals.filter(
                    (g) => g.organizationId === org.id
                  );
                  const hasRisk = orgGoals.some(
                    (g) =>
                      evaluateGoalHealth(g, projects, tasks, settings)
                        .riskStatus === "at_risk"
                  );
                  const orgSales = sales
                    .filter((s) => s.organizationId === org.id)
                    .reduce((acc, s) => acc + s.amountPaid, 0);
                  const selected = inspectedOrgId === org.id;

                  return (
                    <button
                      key={org.id}
                      onClick={() =>
                        setInspectedOrgId(selected ? "all" : org.id)
                      }
                      className={`w-full text-left rounded-xl border p-3.5 transition-all ${
                        selected
                          ? "bg-[#1E2235] text-white border-[#C59B47]"
                          : "bg-slate-50/70 hover:bg-slate-100 border-slate-200"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold truncate">
                          {org.name}
                        </span>
                        {hasRisk ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-600 text-white shrink-0">
                            <Flag className="w-2.5 h-2.5" />
                            At Risk
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-700 shrink-0">
                            <CheckCircle2 className="w-2.5 h-2.5" />
                            Healthy
                          </span>
                        )}
                      </div>
                      <div
                        className={`flex items-center justify-between text-[11px] mt-1.5 ${
                          selected ? "text-slate-300" : "text-slate-500"
                        }`}
                      >
                        <span>{org.industry}</span>
                        <span className="font-semibold">
                          Collected: {formatMoney(orgSales, "NGN")}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Active 90-Day Periodic Goals Snapshot */}
          {!isExecTeamOnly && scopedGoals.length > 0 && (
            <div className="rounded-2xl bg-white border border-slate-200/90 shadow-xs p-5">
              <h2 className="text-sm font-bold text-[#1E2235] flex items-center gap-2 mb-3">
                <Target className="w-4 h-4 text-[#9A7428]" />
                90-Day Periodic Goal Progress
              </h2>
              <div className="space-y-3">
                {scopedGoals.map((g) => {
                  const gh = evaluateGoalHealth(g, projects, tasks, settings);
                  return (
                    <div
                      key={g.id}
                      className="rounded-xl border border-slate-200 p-3.5 bg-slate-50/50"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-bold text-[#1E2235]">
                          {g.title}
                        </p>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            gh.riskStatus === "at_risk"
                              ? "bg-red-100 text-red-700"
                              : "bg-emerald-100 text-emerald-800"
                          }`}
                        >
                          {gh.riskStatus === "at_risk" ? "At Risk" : "On Track"}
                        </span>
                      </div>
                      <div className="mt-2 h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            gh.riskStatus === "at_risk"
                              ? "bg-red-500"
                              : "bg-[#C59B47]"
                          }`}
                          style={{ width: `${gh.progressPct}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1.5">
                        <span>{gh.progressPct}% progress</span>
                        <span>{Math.max(0, gh.daysRemaining)} days left</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Upcoming Consultations (Date, Time & Venue) + Project Reminders (PDF Section 8 & 11) */}
          {!isExecTeamOnly && (
            <div className="rounded-2xl bg-white border border-slate-200/90 shadow-xs p-5 space-y-4">
              <div>
                <h2 className="text-sm font-bold text-[#1E2235] flex items-center gap-2 mb-2.5">
                  <Calendar className="w-4 h-4 text-[#9A7428]" />
                  Consultation Schedule (Date, Time &amp; Venue)
                </h2>
                {upcomingConsultations.slice(0, 2).map((c) => (
                  <div
                    key={c.id}
                    className="rounded-xl bg-[#1E2235] text-white p-3.5 mb-2 last:mb-0"
                  >
                    <p className="text-xs font-bold text-[#E6C97A]">
                      {c.title}
                    </p>
                    <p className="text-[11px] text-slate-200 mt-1">
                      {formatDateTime(c.scheduledAt)}
                    </p>
                    <p className="text-[11px] text-slate-300 mt-0.5 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-[#DCBA6A] shrink-0" />
                      <span className="truncate">{c.venue}</span>
                    </p>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-slate-100">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 mb-2">
                  <BellRing className="w-3.5 h-3.5 text-[#9A7428]" />
                  Reminders Grouped by Project
                </h3>
                <div className="space-y-2">
                  {scopedProjects
                    .filter((p) => p.reminderNote)
                    .map((p) => (
                      <div
                        key={p.id}
                        className="rounded-lg bg-amber-50/70 border border-amber-200/70 p-2.5 text-xs"
                      >
                        <p className="font-bold text-[#1E2235]">{p.title}</p>
                        <p className="text-amber-900 mt-0.5">
                          {p.reminderNote}
                        </p>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}

          {/* Role Responsibilities Clarity Card */}
          <div className="rounded-2xl bg-white border border-slate-200/90 shadow-xs p-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
              Your Defined Responsibilities in The Refinery
            </h2>
            <div className="space-y-2.5">
              {currentUserRoles.map((ra) => (
                <div
                  key={ra.id}
                  className="rounded-xl bg-slate-50 border border-slate-200/80 p-3"
                >
                  <span className="text-xs font-bold text-[#1E2235]">
                    {ra.specialty || ROLE_META[ra.role].label}
                  </span>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {ra.responsibilities}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
