"use client";

import React, { useState } from "react";
import {
  Calendar,
  CheckCircle2,
  FileText,
  Lock,
  MapPin,
  Plus,
  Send,
  UserCheck,
  X,
} from "lucide-react";
import { useRefinery } from "@/context/RefineryStore";
import { formatDateTime } from "@/lib/escalation";

export function ConsultationsView() {
  const {
    currentUser,
    currentUserRoles,
    organizations,
    users,
    roles,
    consultations,
    inspectedOrgId,
    createConsultationAndPlan,
  } = useRefinery();

  const [showNewForm, setShowNewForm] = useState(false);

  const heldRoles = currentUserRoles.map((r) => r.role);
  const isCeo = heldRoles.includes("ceo");
  const isExecCoach = heldRoles.includes("execution_coach");
  const isBusinessOwner =
    heldRoles.includes("business_owner") && !isCeo && !isExecCoach;

  const clientOrgs = organizations.filter((o) => !o.isInternal);
  const coaches = users.filter((u) =>
    roles.some(
      (r) =>
        r.userId === u.id &&
        (r.role === "execution_coach" || r.role === "ceo")
    )
  );

  // Form state
  const [orgId, setOrgId] = useState(clientOrgs[0]?.id || organizations[0]?.id || "");
  const [execCoachId, setExecCoachId] = useState("user-tunde");
  const [title, setTitle] = useState("");
  const [scheduledAt, setScheduledAt] = useState(
    new Date(Date.now() + 3 * 24 * 3600 * 1000).toISOString().slice(0, 16)
  );
  const [venue, setVenue] = useState("The Refinery Executive Boardroom, Lekki");
  const [overviewSummary, setOverviewSummary] = useState("");
  const [executionPlanSummary, setExecutionPlanSummary] = useState("");
  const [internalCoachNotes, setInternalCoachNotes] = useState("");
  const [goalTitle, setGoalTitle] = useState("");
  const [goalTarget, setGoalTarget] = useState("20000000");

  const visibleConsultations = consultations.filter((c) => {
    if (isBusinessOwner && currentUser) {
      return c.organizationId === currentUser.primaryOrganizationId;
    }
    if (inspectedOrgId !== "all") {
      return c.organizationId === inspectedOrgId;
    }
    return true;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !orgId) return;
    createConsultationAndPlan({
      organizationId: orgId,
      executionCoachId: execCoachId,
      title: title.trim(),
      scheduledAt: new Date(scheduledAt).toISOString(),
      venue: venue.trim() || "TBD",
      overviewSummary: overviewSummary.trim(),
      executionPlanSummary: executionPlanSummary.trim(),
      internalCoachNotes: internalCoachNotes.trim() || undefined,
      goalTitle: goalTitle.trim() || undefined,
      goalMetricLabel: "Monthly Revenue",
      goalBaseline: 0,
      goalTarget: Number(goalTarget) || 10000000,
      goalCurrency: "NGN",
    });
    setTitle("");
    setOverviewSummary("");
    setExecutionPlanSummary("");
    setInternalCoachNotes("");
    setGoalTitle("");
    setShowNewForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#9A7428]">
            Step 1 &amp; 2 · Consultation Hand-Off
          </span>
          <h1 className="text-2xl font-bold text-[#1E2235] tracking-tight mt-0.5">
            Consultations, Overviews &amp; Execution Plans
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Every consultation produces a{" "}
            <strong>Consultation Overview</strong> (what was found) and an{" "}
            <strong>Execution Plan</strong> handed off directly to the
            Execution Coach.
          </p>
        </div>

        {(isCeo || isExecCoach) && (
          <button
            onClick={() => setShowNewForm((s) => !s)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1E2235] hover:bg-[#2A304A] text-white text-sm font-semibold shadow-sm transition-all min-h-[44px]"
          >
            {showNewForm ? (
              <>
                <X className="w-4 h-4" />
                Close Builder
              </>
            ) : (
              <>
                <Plus className="w-4 h-4 text-[#DCBA6A]" />
                Log Consultation &amp; Hand Off Plan
              </>
            )}
          </button>
        )}
      </div>

      {/* New Consultation & Plan Form */}
      {showNewForm && (isCeo || isExecCoach) && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl bg-white border border-[#C59B47]/40 shadow-lg p-6 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-bold text-[#1E2235]">
                New Consultation Overview &amp; Execution Plan
              </h2>
              <p className="text-xs text-slate-500">
                Automatically generates a &ldquo;Prepare for this session&rdquo;
                task and alerts the assigned Execution Coach.
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Business / Organization *
              </label>
              <select
                value={orgId}
                onChange={(e) => setOrgId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#C59B47]"
              >
                {organizations.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name} {o.isInternal ? "(Internal)" : ""}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Execution Coach Hand-Off *
              </label>
              <select
                value={execCoachId}
                onChange={(e) => setExecCoachId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#C59B47]"
              >
                {coaches.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.fullName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Session Date &amp; Time *
              </label>
              <input
                type="datetime-local"
                required
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C59B47]"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Consultation Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Q1 Revenue Turnaround & Rebrand Consultation"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C59B47]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Venue (Physical Address or Virtual Link) *
              </label>
              <input
                type="text"
                required
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                placeholder="e.g. The Refinery Boardroom / Zoom"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C59B47]"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Consultation Overview (What was found) *
              </label>
              <textarea
                rows={3}
                required
                value={overviewSummary}
                onChange={(e) => setOverviewSummary(e.target.value)}
                placeholder="Summarize key diagnostic findings, revenue leaks, and brand gaps..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C59B47]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Consultation Execution Plan (Goal &amp; Projects) *
              </label>
              <textarea
                rows={3}
                required
                value={executionPlanSummary}
                onChange={(e) => setExecutionPlanSummary(e.target.value)}
                placeholder="Outline the 90-day goal and major projects for the Execution Coach..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C59B47]"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 bg-slate-50 rounded-xl p-4 border border-slate-200/80">
            <div>
              <label className="block text-xs font-semibold text-[#1E2235] mb-1">
                Auto-Create 90-Day Periodic Goal (Optional)
              </label>
              <input
                type="text"
                value={goalTitle}
                onChange={(e) => setGoalTitle(e.target.value)}
                placeholder="e.g. 5x Monthly Revenue in 90 Days"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#C59B47]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1E2235] mb-1">
                Target Revenue / Metric Number
              </label>
              <input
                type="number"
                value={goalTarget}
                onChange={(e) => setGoalTarget(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#C59B47]"
              />
            </div>
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-amber-800 mb-1">
              <Lock className="w-3.5 h-3.5" />
              Private Internal Coach Notes (Hidden from Business Owner)
            </label>
            <input
              type="text"
              value={internalCoachNotes}
              onChange={(e) => setInternalCoachNotes(e.target.value)}
              placeholder="Internal notes for the Execution Coach only..."
              className="w-full rounded-xl border border-amber-200 bg-amber-50/40 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#C59B47]"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#C59B47] to-[#A97E2B] text-[#131624] font-bold text-sm shadow-md hover:brightness-105"
            >
              <Send className="w-4 h-4" />
              Save &amp; Hand Off to Execution Coach
            </button>
          </div>
        </form>
      )}

      {/* Consultation Cards */}
      <div className="space-y-4">
        {visibleConsultations.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center">
            <FileText className="w-8 h-8 text-slate-300 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-[#1E2235]">
              No consultations logged yet for this workspace
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Once your Senior Coach completes your diagnostic session, the
              Consultation Overview &amp; Execution Plan appear right here.
            </p>
          </div>
        ) : (
          visibleConsultations.map((c) => {
            const org = organizations.find((o) => o.id === c.organizationId);
            const senior = users.find((u) => u.id === c.seniorCoachId);
            const execCoach = users.find((u) => u.id === c.executionCoachId);

            return (
              <div
                key={c.id}
                className="rounded-2xl bg-white border border-slate-200/90 shadow-sm overflow-hidden"
              >
                <div className="px-6 py-4 bg-[#1E2235] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#C59B47]/20 text-[#E6C97A] border border-[#C59B47]/40">
                        {org?.name}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-300">
                        <CheckCircle2 className="w-3 h-3" />
                        {c.status === "handed_off"
                          ? "Handed Off to Execution Coach"
                          : c.status}
                      </span>
                    </div>
                    <h2 className="text-lg font-bold mt-1.5">{c.title}</h2>
                  </div>

                  <div className="text-xs text-slate-300 space-y-1 sm:text-right shrink-0">
                    <p className="inline-flex items-center gap-1.5 sm:justify-end">
                      <Calendar className="w-3.5 h-3.5 text-[#DCBA6A]" />
                      <span>{formatDateTime(c.scheduledAt)}</span>
                    </p>
                    <p className="flex items-center gap-1.5 sm:justify-end">
                      <MapPin className="w-3.5 h-3.5 text-[#DCBA6A] shrink-0" />
                      <span className="truncate max-w-xs">{c.venue}</span>
                    </p>
                  </div>
                </div>

                <div className="p-6 grid md:grid-cols-2 gap-6">
                  <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Consultation Overview (What Was Found)
                    </p>
                    <p className="text-sm text-slate-700 mt-2 leading-relaxed">
                      {c.overviewSummary}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#C59B47]/[0.07] border border-[#C59B47]/30 p-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#8C681F]">
                      Consultation Execution Plan (Goal &amp; Projects)
                    </p>
                    <p className="text-sm text-[#1E2235] mt-2 leading-relaxed font-medium">
                      {c.executionPlanSummary}
                    </p>
                  </div>
                </div>

                {/* Coaches & Private Notes Footer */}
                <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="flex flex-wrap items-center gap-4 text-slate-600">
                    <span className="inline-flex items-center gap-1.5">
                      <UserCheck className="w-3.5 h-3.5 text-[#1E2235]" />
                      Senior Coach: <strong>{senior?.fullName}</strong>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <UserCheck className="w-3.5 h-3.5 text-[#9A7428]" />
                      Execution Coach: <strong>{execCoach?.fullName}</strong>
                    </span>
                  </div>

                  {/* Private Coach Notes strictly hidden from Business Owners! */}
                  {(isCeo || isExecCoach) && c.internalCoachNotes && (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-100/70 text-amber-900 border border-amber-200">
                      <Lock className="w-3 h-3 shrink-0" />
                      <span className="font-medium">
                        Private Coach Note: {c.internalCoachNotes}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
