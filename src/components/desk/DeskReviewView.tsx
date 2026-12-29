"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  MessageCircle,
  Printer,
  Sparkles,
} from "lucide-react";
import { useBusinessDesk } from "@/context/BusinessDeskStore";
import { computeSalesHealth } from "@/lib/business-health";
import { formatCurrency } from "@/lib/industry-templates";

export function DeskReviewView() {
  const {
    activeBusiness,
    canSeeMoney,
    orders,
    expenses,
    tasks,
    checkIns,
    stockItems,
    liveFlags,
    users,
  } = useBusinessDesk();

  const [aiFixes, setAiFixes] = useState<string[] | null>(null);
  const [aiProvider, setAiProvider] = useState<string>("");
  const [aiSkill, setAiSkill] = useState<string>("");
  const [loadingAi, setLoadingAi] = useState(false);

  if (!activeBusiness) return null;

  const cur = activeBusiness.currency;
  const bizOrders = orders.filter((o) => o.businessId === activeBusiness.id);
  const bizExpenses = expenses.filter((e) => e.businessId === activeBusiness.id);
  const bizTasks = tasks.filter((t) => t.businessId === activeBusiness.id);
  const bizCheckIns = checkIns.filter((c) => c.businessId === activeBusiness.id);
  const lowStock = stockItems.filter(
    (s) => s.businessId === activeBusiness.id && s.quantity <= s.reorderLevel
  );

  const health = computeSalesHealth(
    bizOrders,
    bizExpenses,
    activeBusiness.monthlySalesTarget
  );
  const openRedFlags = liveFlags.filter(
    (f) => f.status === "open" && f.severity === "red"
  );
  const doneTasks = bizTasks.filter((t) => t.status === "done").length;
  const taskRate =
    bizTasks.length > 0 ? Math.round((doneTasks / bizTasks.length) * 100) : 100;
  const checkInGoalRate =
    bizCheckIns.length > 0
      ? Math.round(
          (bizCheckIns.filter((c) => c.metTodayGoal).length / bizCheckIns.length) *
            100
        )
      : 100;

  // Composite Weekly Business Health Score (0-100)
  const overallScore = Math.max(
    0,
    Math.min(
      100,
      Math.round(
        health.healthPct * 0.4 +
          taskRate * 0.35 +
          checkInGoalRate * 0.25 -
          openRedFlags.length * 5
      )
    )
  );

  const defaultFixes: string[] = [
    openRedFlags.length > 0
      ? `Resolve ${openRedFlags.length} open red flag(s) — complete overdue work or reschedule with a logged reason.`
      : "Maintain zero overdue tasks across all active roles.",
    health.outstandingBalances > 0
      ? `Collect ${formatCurrency(health.outstandingBalances, cur)} in pending customer balances to lift Sales Health above 90%.`
      : "Keep deposit collection strong and push new leads into orders.",
    lowStock.length > 0
      ? `Reorder low-stock items immediately: ${lowStock.map((s) => s.name).join(", ")}.`
      : "Review daily closing check-in blockers every evening at closing time.",
  ];

  const handleRunGroqReview = async () => {
    setLoadingAi(true);
    try {
      const res = await fetch("/api/ai/coaching", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessName: activeBusiness.name,
          industry: activeBusiness.industry,
          salesHealthPct: health.healthPct,
          outstandingBalances: health.outstandingBalances,
          currency: cur,
          openRedFlags: openRedFlags.length,
          lowStockItems: lowStock.map((s) => s.name),
          recentBlockers: bizCheckIns
            .map((c) => c.blockerNote)
            .filter(Boolean)
            .slice(0, 3),
        }),
      });
      const data = await res.json();
      if (Array.isArray(data.topThreeFixes)) {
        setAiFixes(data.topThreeFixes);
        setAiSkill(data.skillFocus || "");
        setAiProvider(data.provider || "groq");
      }
    } finally {
      setLoadingAi(false);
    }
  };

  const fixesToShow = aiFixes ?? defaultFixes;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
        <div>
          <h1 className="text-2xl font-bold text-[#1E2235]">
            1-Page Weekly Review
          </h1>
          <p className="text-xs sm:text-sm text-slate-600">
            Sales, cash, tasks, team check-ins, overall health score, and three
            things to fix next week.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleRunGroqReview}
            disabled={loadingAi}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#C59B47] to-[#AD822F] text-[#131624] font-bold text-xs disabled:opacity-60"
          >
            <Sparkles className="w-4 h-4" />
            {loadingAi ? "Analyzing..." : "Refresh AI Fixes (Groq)"}
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#1E2235] text-white text-xs font-semibold"
          >
            <Printer className="w-4 h-4 text-[#DCBA6A]" />
            Print / PDF
          </button>
        </div>
      </div>

      {/* Printable 1-Page Executive Sheet */}
      <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-[#131624] text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#DCBA6A]">
              Business Desk Weekly Executive Review
            </p>
            <h2 className="text-2xl font-bold mt-1">{activeBusiness.name}</h2>
            <p className="text-xs text-slate-300 mt-0.5">
              Generated {new Date().toLocaleDateString("en-US", { dateStyle: "long" })}
            </p>
          </div>
          <div className="rounded-2xl bg-white/10 border border-white/15 px-5 py-3 text-center">
            <p className="text-[10px] uppercase tracking-wider text-slate-300">
              Weekly Health Score
            </p>
            <p className="text-3xl font-bold text-[#E6C97A]">{overallScore}/100</p>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* 4 Pillars */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
              <span className="text-[11px] font-semibold text-slate-500">
                Sales Health
              </span>
              <p className="text-xl font-bold text-[#1E2235] mt-1">
                {canSeeMoney ? `${health.healthPct}%` : "Restricted"}
              </p>
              <p className="text-[11px] text-slate-500">{health.label}</p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
              <span className="text-[11px] font-semibold text-slate-500">
                Cash at Hand
              </span>
              <p className="text-xl font-bold text-emerald-700 mt-1">
                {canSeeMoney ? formatCurrency(health.cashAtHand, cur) : "Restricted"}
              </p>
              <p className="text-[11px] text-slate-500">
                {canSeeMoney ? `Profit: ${formatCurrency(health.profit, cur)}` : ""}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
              <span className="text-[11px] font-semibold text-slate-500">
                Tasks Completed
              </span>
              <p className="text-xl font-bold text-[#1E2235] mt-1">
                {doneTasks}/{bizTasks.length} ({taskRate}%)
              </p>
              <p className="text-[11px] text-red-600 font-medium">
                {openRedFlags.length} open red flags
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
              <span className="text-[11px] font-semibold text-slate-500">
                Team Check-Ins
              </span>
              <p className="text-xl font-bold text-[#1E2235] mt-1">
                {checkInGoalRate}% met goal
              </p>
              <p className="text-[11px] text-slate-500">
                {bizCheckIns.length} check-ins logged
              </p>
            </div>
          </div>

          {/* Three Things to Fix Next Week */}
          <div className="rounded-2xl bg-[#C59B47]/[0.08] border border-[#C59B47]/40 p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#1E2235] uppercase tracking-wider">
                Three Things to Fix Next Week
              </h3>
              {aiProvider && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600">
                  {aiProvider}
                </span>
              )}
            </div>
            <ol className="space-y-2.5">
              {fixesToShow.map((fix, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 text-sm text-[#1E2235]"
                >
                  <span className="h-6 w-6 rounded-full bg-[#1E2235] text-[#E6C97A] text-xs font-bold flex items-center justify-center shrink-0">
                    {i + 1}
                  </span>
                  <span className="pt-0.5 font-medium">{fix}</span>
                </li>
              ))}
            </ol>
            {aiSkill && (
              <p className="text-xs text-[#7D5B18] pt-2 border-t border-[#C59B47]/20">
                <strong>Recommended Capacity Building Focus:</strong> {aiSkill}
              </p>
            )}
          </div>

          {/* 1-Tap WhatsApp Escalation Alerts for Open Flags */}
          {openRedFlags.length > 0 && (
            <div className="space-y-2 no-print">
              <h3 className="text-xs font-bold uppercase tracking-wider text-red-700 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                Send Instant WhatsApp Alerts for Open Flags
              </h3>
              {openRedFlags.map((flag) => {
                const person = users.find((u) => u.id === flag.userId);
                const msg = encodeURIComponent(
                  `Hi ${person?.fullName.split(" ")[0]}, Business Desk alert from ${activeBusiness.name}: "${flag.title}". Please complete with proof or notify your manager.`
                );
                return (
                  <div
                    key={flag.id}
                    className="rounded-xl border border-red-200 bg-red-50/50 p-3 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-[#1E2235]">{flag.title}</p>
                      <p className="text-slate-600">Assignee: {person?.fullName}</p>
                    </div>
                    <a
                      href={`https://wa.me/?text=${msg}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold shrink-0"
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                    </a>
                  </div>
                );
              })}
            </div>
          )}

          {openRedFlags.length === 0 && (
            <p className="text-xs text-emerald-700 font-semibold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> All tasks &amp; deadlines are clear
              this week!
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
