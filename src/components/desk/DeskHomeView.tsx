"use client";

import React from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  DollarSign,
  Lock,
  Target,
} from "lucide-react";
import { useBusinessDesk } from "@/context/BusinessDeskStore";
import {
  computeProjectStatus,
  computeSalesHealth,
  evaluateTaskTiming,
} from "@/lib/business-health";
import { formatCurrency } from "@/lib/industry-templates";
import type { DeskTab } from "@/components/desk/DeskShell";

export function DeskHomeView({ onNavigate }: { onNavigate: (t: DeskTab) => void }) {
  const {
    currentUser,
    activeBusiness,
    canManage,
    canSeeMoney,
    isOwner,
    orders,
    expenses,
    tasks,
    projects,
    goals,
    checkIns,
    liveFlags,
    users,
    memberships,
  } = useBusinessDesk();

  if (!currentUser || !activeBusiness) return null;

  const bizOrders = orders.filter((o) => o.businessId === activeBusiness.id);
  const bizExpenses = expenses.filter((e) => e.businessId === activeBusiness.id);
  const bizTasks = tasks.filter((t) => t.businessId === activeBusiness.id);
  const bizProjects = projects.filter((p) => p.businessId === activeBusiness.id);
  const bizGoals = goals.filter((g) => g.businessId === activeBusiness.id);
  const todayStr = new Date().toISOString().slice(0, 10);
  const todayCheckIns = checkIns.filter(
    (c) => c.businessId === activeBusiness.id && c.checkInDate === todayStr
  );

  const health = computeSalesHealth(
    bizOrders,
    bizExpenses,
    activeBusiness.monthlySalesTarget
  );

  const openFlags = liveFlags.filter((f) => f.status === "open");
  const myTasks = bizTasks.filter(
    (t) => t.ownerId === currentUser.id && t.status !== "done"
  );
  const activeMembers = memberships.filter(
    (m) => m.businessId === activeBusiness.id && m.status === "active"
  );
  const myCheckedInToday = todayCheckIns.some(
    (c) => c.userId === currentUser.id
  );

  const bandStyles = {
    green: "bg-emerald-50 border-emerald-200 text-emerald-900",
    amber: "bg-amber-50 border-amber-200 text-amber-900",
    red: "bg-red-50 border-red-200 text-red-900",
  }[health.band];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl bg-gradient-to-r from-[#131624] to-[#232942] text-white p-6">
        <p className="text-[11px] font-bold uppercase tracking-widest text-[#DCBA6A]">
          {activeBusiness.name} · {activeBusiness.industry}
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold mt-1">
          Hello, {currentUser.fullName.split(" ")[0]}
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 mt-1">
          {canManage
            ? "Here is your team's live accountability, flags, check-ins, and sales pace."
            : "Here are your tasks, deadlines, and daily closing check-in."}
        </p>
        {!myCheckedInToday && (
          <button
            onClick={() => onNavigate("checkin")}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#C59B47] to-[#AD822F] text-[#131624] text-xs font-bold"
          >
            <ClipboardCheck className="w-4 h-4" />
            Submit Today&rsquo;s Closing Check-In
          </button>
        )}
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Sales Health Card (Strictly respects owner's staffCanSeeMoney rule!) */}
        {canSeeMoney ? (
          <div
            onClick={() => onNavigate("money")}
            className={`cursor-pointer rounded-2xl border p-4 shadow-xs ${bandStyles}`}
          >
            <div className="flex items-center justify-between text-xs font-semibold">
              <span>Sales Health</span>
              <DollarSign className="w-4 h-4" />
            </div>
            <p className="text-2xl font-bold mt-1.5">{health.healthPct}%</p>
            <p className="text-[11px] mt-0.5 font-medium">{health.label}</p>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-slate-500">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span>Money Totals</span>
              <Lock className="w-4 h-4" />
            </div>
            <p className="text-sm font-bold mt-2 text-slate-700">Hidden</p>
            <p className="text-[11px] mt-0.5">Owner restricted access</p>
          </div>
        )}

        <div
          onClick={() => onNavigate("tasks")}
          className={`cursor-pointer rounded-2xl border p-4 shadow-xs ${
            openFlags.length > 0
              ? "bg-red-50 border-red-200 text-red-900"
              : "bg-white border-slate-200"
          }`}
        >
          <div className="flex items-center justify-between text-xs font-semibold">
            <span>Open Flags</span>
            <AlertTriangle className="w-4 h-4" />
          </div>
          <p className="text-2xl font-bold mt-1.5">{openFlags.length}</p>
          <p className="text-[11px] mt-0.5">
            {openFlags.filter((f) => f.severity === "red").length} red ·{" "}
            {openFlags.filter((f) => f.severity === "amber").length} 2h reminders
          </p>
        </div>

        <div
          onClick={() => onNavigate("tasks")}
          className="cursor-pointer rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
        >
          <span className="text-xs font-semibold text-slate-500">My Open Tasks</span>
          <p className="text-2xl font-bold text-[#1E2235] mt-1.5">{myTasks.length}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {myTasks.filter((t) => evaluateTaskTiming(t).isMissed).length} overdue
          </p>
        </div>

        <div
          onClick={() => onNavigate("checkin")}
          className="cursor-pointer rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
        >
          <span className="text-xs font-semibold text-slate-500">
            Today&rsquo;s Check-Ins
          </span>
          <p className="text-2xl font-bold text-[#1E2235] mt-1.5">
            {todayCheckIns.length} / {activeMembers.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {todayCheckIns.filter((c) => c.metTodayGoal).length} met today&rsquo;s goal
          </p>
        </div>
      </div>

      {/* Main 2 Columns */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Left: Flags & My Tasks */}
        <div className="lg:col-span-7 space-y-5">
          {openFlags.length > 0 && (
            <div className="rounded-2xl bg-white border border-red-200 p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-red-800 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" />
                  Active Escalation Flags
                </h2>
                <button
                  onClick={() => onNavigate("tasks")}
                  className="text-xs font-bold text-red-700 hover:underline inline-flex items-center gap-1"
                >
                  Resolve <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              {openFlags.slice(0, 4).map((flag) => (
                <div
                  key={flag.id}
                  className={`rounded-xl border p-3 text-xs ${
                    flag.severity === "red"
                      ? "bg-red-50/70 border-red-200"
                      : "bg-amber-50/70 border-amber-200"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#1E2235]">{flag.title}</span>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-white border border-slate-200">
                      To: {flag.audience}
                    </span>
                  </div>
                  <p className="text-slate-600 mt-1">{flag.message}</p>
                </div>
              ))}
            </div>
          )}

          <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#1E2235]">My Open Tasks</h2>
              <button
                onClick={() => onNavigate("tasks")}
                className="text-xs font-bold text-[#9A7428] hover:underline"
              >
                Open Task Board
              </button>
            </div>
            {myTasks.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">
                All caught up! No open tasks assigned to you.
              </p>
            ) : (
              myTasks.map((t) => {
                const ev = evaluateTaskTiming(t);
                return (
                  <div
                    key={t.id}
                    className={`rounded-xl border p-3 flex items-center justify-between gap-3 ${
                      ev.isMissed
                        ? "bg-red-50/60 border-red-200"
                        : ev.isDueIn2Hours
                        ? "bg-amber-50/60 border-amber-200"
                        : "bg-slate-50 border-slate-200"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#1E2235] truncate">
                        {t.title}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Repeat: {t.repeat} · {ev.statusLabel}
                      </p>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                        ev.isMissed
                          ? "bg-red-600 text-white"
                          : ev.isDueIn2Hours
                          ? "bg-amber-500 text-white"
                          : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {ev.statusLabel}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Money Summary + Goals/Projects + Team Check-Ins */}
        <div className="lg:col-span-5 space-y-5">
          {canSeeMoney && (
            <div className="rounded-2xl bg-[#1E2235] text-white p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#DCBA6A]">
                  Money Snapshot ({activeBusiness.currency})
                </span>
                <span className="text-xs text-slate-300">
                  Target: {formatCurrency(activeBusiness.monthlySalesTarget, activeBusiness.currency)}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-white/10 p-3">
                  <span className="text-slate-300">Collected</span>
                  <p className="text-base font-bold text-emerald-300 mt-0.5">
                    {formatCurrency(health.moneyCollected, activeBusiness.currency)}
                  </p>
                </div>
                <div className="rounded-xl bg-white/10 p-3">
                  <span className="text-slate-300">Cash at Hand</span>
                  <p className="text-base font-bold text-white mt-0.5">
                    {formatCurrency(health.cashAtHand, activeBusiness.currency)}
                  </p>
                </div>
                <div className="rounded-xl bg-white/10 p-3">
                  <span className="text-slate-300">Balances Owed</span>
                  <p className="text-base font-bold text-amber-300 mt-0.5">
                    {formatCurrency(health.outstandingBalances, activeBusiness.currency)}
                  </p>
                </div>
                <div className="rounded-xl bg-white/10 p-3">
                  <span className="text-slate-300">Profit</span>
                  <p className="text-base font-bold text-[#E6C97A] mt-0.5">
                    {formatCurrency(health.profit, activeBusiness.currency)}
                  </p>
                </div>
              </div>
            </div>
          )}

          {bizProjects.length > 0 && (
            <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-3">
              <h2 className="text-sm font-bold text-[#1E2235] flex items-center gap-2">
                <Target className="w-4 h-4 text-[#9A7428]" />
                Goals &amp; Projects Status
              </h2>
              {bizGoals[0] && (
                <p className="text-xs font-semibold text-slate-600">
                  {bizGoals[0].title}
                </p>
              )}
              {bizProjects.map((p) => {
                const st = computeProjectStatus(p, bizTasks);
                return (
                  <div
                    key={p.id}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#1E2235]">
                        {p.title}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                          st.status === "on_track" || st.status === "completed"
                            ? "bg-emerald-100 text-emerald-800"
                            : st.status === "at_risk"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {st.status.replace("_", " ")}
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          st.status === "off_track"
                            ? "bg-red-500"
                            : st.status === "at_risk"
                            ? "bg-amber-500"
                            : "bg-emerald-600"
                        }`}
                        style={{ width: `${st.pct}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-slate-500">
                      {p.phase} · {st.doneCount}/{st.total} tasks done
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {isOwner && (
            <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-2.5">
              <h2 className="text-sm font-bold text-[#1E2235]">
                Who Checked In Today
              </h2>
              {activeMembers.map((m) => {
                const u = users.find((x) => x.id === m.userId);
                const ci = todayCheckIns.find((c) => c.userId === m.userId);
                return (
                  <div
                    key={m.id}
                    className="flex items-center justify-between text-xs py-1.5 border-b border-slate-100 last:border-0"
                  >
                    <span className="font-semibold text-[#1E2235]">{u?.fullName}</span>
                    {ci ? (
                      <span
                        className={`inline-flex items-center gap-1 font-bold ${
                          ci.metTodayGoal ? "text-emerald-700" : "text-amber-700"
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {ci.metTodayGoal ? "Met Goal" : "Missed Goal"} ({ci.actualTasksDone}/{ci.actualTasksTotal})
                      </span>
                    ) : (
                      <span className="text-slate-400 font-medium">Not checked in yet</span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
