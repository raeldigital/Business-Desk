"use client";

import React, { useState } from "react";
import {
  BookOpen,
  Building2,
  CheckCircle2,
  Mic,
  PlayCircle,
  Plus,
  Sparkles,
} from "lucide-react";
import { useBusinessDesk } from "@/context/BusinessDeskStore";
import type { Business, LessonItem } from "@/types/business-desk";

export function DeskGrowthView() {
  const {
    currentUser,
    activeBusiness,
    businesses,
    users,
    memberships,
    meetings,
    lessons,
    saveMeetingWithDrafts,
    approveMeetingActionToTask,
    publishLesson,
    updateSubscriptionTier,
  } = useBusinessDesk();

  const [mtgTitle, setMtgTitle] = useState("");
  const [mtgNotes, setMtgNotes] = useState("");
  const [drafting, setDrafting] = useState(false);
  const [providerLabel, setProviderLabel] = useState("");

  // Platform Admin lesson publisher
  const [lesTitle, setLesTitle] = useState("");
  const [lesSummary, setLesSummary] = useState("");
  const [lesCat, setLesCat] = useState<LessonItem["category"]>("sales");

  if (!currentUser || !activeBusiness) return null;

  const activeMembers = memberships
    .filter((m) => m.businessId === activeBusiness.id && m.status === "active")
    .map((m) => users.find((u) => u.id === m.userId))
    .filter((u): u is NonNullable<typeof u> => Boolean(u));

  const bizMeetings = meetings.filter((m) => m.businessId === activeBusiness.id);
  const visibleLessons = lessons.filter(
    (l) =>
      l.isPublished &&
      (l.industry === "all" || l.industry === activeBusiness.industry)
  );

  const handleDraftWithGroq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mtgNotes.trim()) return;
    setDrafting(true);
    try {
      const res = await fetch("/api/ai/meeting-actions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: mtgTitle || "Team Meeting",
          notes: mtgNotes,
          industry: activeBusiness.industry,
          teamNames: activeMembers.map((u) => u.fullName),
        }),
      });
      const data = await res.json();
      if (Array.isArray(data.actions)) {
        saveMeetingWithDrafts(mtgTitle || "Team Meeting", mtgNotes, data.actions);
        setProviderLabel(data.provider || "groq");
        setMtgTitle("");
        setMtgNotes("");
      }
    } finally {
      setDrafting(false);
    }
  };

  const handlePublishLesson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lesTitle.trim()) return;
    publishLesson(lesTitle, lesSummary, lesCat, "all", "video", 10);
    setLesTitle("");
    setLesSummary("");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E2235]">
          Meetings AI, Capacity Building &amp; Admin
        </h1>
        <p className="text-xs sm:text-sm text-slate-600">
          Paste meeting notes or transcripts so Groq AI drafts action points — a
          human approves each one before it becomes a live task.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: Meeting Notes -> Groq AI Action Drafting */}
        <div className="lg:col-span-7 space-y-5">
          <form
            onSubmit={handleDraftWithGroq}
            className="rounded-2xl bg-white border border-[#C59B47]/40 p-5 space-y-3 shadow-xs"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#1E2235] flex items-center gap-2">
                <Mic className="w-4 h-4 text-[#9A7428]" />
                Meeting Notes → AI Action Points (Groq)
              </h2>
              {providerLabel && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                  {providerLabel}
                </span>
              )}
            </div>
            <input
              value={mtgTitle}
              onChange={(e) => setMtgTitle(e.target.value)}
              placeholder="Meeting title (e.g. Monday Production Standup)"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
            <textarea
              required
              rows={4}
              value={mtgNotes}
              onChange={(e) => setMtgNotes(e.target.value)}
              placeholder="Paste meeting notes or voice-note transcript here... e.g. 'Musa to finish 4 reception outfits by Thursday. Adaeze to call unpaid balances tomorrow.'"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <button
              type="submit"
              disabled={drafting}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#C59B47] to-[#AD822F] text-[#131624] font-bold text-xs disabled:opacity-60"
            >
              <Sparkles className="w-4 h-4" />
              {drafting ? "Drafting Action Points..." : "Draft Action Points with AI"}
            </button>
          </form>

          {/* Drafted Meetings & Human Approval Gate */}
          <div className="space-y-4">
            {bizMeetings.map((m) => (
              <div
                key={m.id}
                className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3"
              >
                <div>
                  <h3 className="text-sm font-bold text-[#1E2235]">{m.title}</h3>
                  <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">
                    {m.notesText}
                  </p>
                </div>
                <div className="space-y-2">
                  {m.draftActions.map((da) => {
                    const matchedOwner =
                      activeMembers.find((u) =>
                        u.fullName
                          .toLowerCase()
                          .includes(da.suggestedOwnerName.split(" ")[0].toLowerCase())
                      ) || activeMembers[0];

                    return (
                      <div
                        key={da.id}
                        className="rounded-xl border border-slate-200 bg-slate-50 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-[#1E2235]">{da.title}</p>
                          <p className="text-[11px] text-slate-500">
                            Suggested: {matchedOwner?.fullName || da.suggestedOwnerName} ·
                            Due in {da.dueInDays}d
                          </p>
                        </div>
                        {da.approved ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold shrink-0">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Task Created
                          </span>
                        ) : (
                          <button
                            onClick={() =>
                              matchedOwner &&
                              approveMeetingActionToTask(m.id, da.id, matchedOwner.id)
                            }
                            className="px-3 py-1.5 rounded-lg bg-[#1E2235] text-white font-bold shrink-0"
                          >
                            Approve → Task
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT: Capacity Building Library & Platform Admin Panel */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3 shadow-xs">
            <h2 className="text-sm font-bold text-[#1E2235] flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#9A7428]" />
              Weekly Capacity Building Library
            </h2>
            <div className="space-y-2.5">
              {visibleLessons.map((les) => (
                <div
                  key={les.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-1 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-[#C59B47]/20 text-[#7D5B18]">
                      {les.category.replace("_", " ")}
                    </span>
                    <span className="text-[11px] text-slate-400 inline-flex items-center gap-1">
                      <PlayCircle className="w-3.5 h-3.5" /> {les.durationMinutes}m{" "}
                      {les.format}
                    </span>
                  </div>
                  <p className="font-bold text-[#1E2235] pt-0.5">{les.title}</p>
                  <p className="text-slate-600 leading-relaxed">{les.summary}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Platform Admin Only: Businesses, Subscriptions & Publish Lessons */}
          {currentUser.isPlatformAdmin && (
            <div className="rounded-2xl bg-[#131624] text-white p-5 space-y-4">
              <h2 className="text-sm font-bold flex items-center gap-2 text-[#E6C97A]">
                <Building2 className="w-4 h-4" />
                Platform Admin · Businesses &amp; Subscriptions
              </h2>
              <div className="space-y-2">
                {businesses.map((b) => (
                  <div
                    key={b.id}
                    className="rounded-xl bg-white/10 p-3 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-bold truncate">{b.name}</p>
                      <p className="text-[10px] text-slate-300 capitalize">
                        {b.industry} · Consultant:{" "}
                        {b.consultantAccessGranted ? "Granted" : "Private"}
                      </p>
                    </div>
                    <select
                      value={b.subscriptionTier}
                      onChange={(e) =>
                        updateSubscriptionTier(
                          b.id,
                          e.target.value as Business["subscriptionTier"]
                        )
                      }
                      className="rounded-lg bg-[#1E2235] border border-white/20 px-2 py-1 text-[11px] font-bold text-[#DCBA6A]"
                    >
                      <option value="free">Free</option>
                      <option value="growth">Growth</option>
                      <option value="enterprise">Enterprise</option>
                    </select>
                  </div>
                ))}
              </div>

              <form onSubmit={handlePublishLesson} className="pt-3 border-t border-white/10 space-y-2">
                <p className="text-[11px] font-bold uppercase text-slate-300">
                  Publish Learning Lesson
                </p>
                <input
                  required
                  value={lesTitle}
                  onChange={(e) => setLesTitle(e.target.value)}
                  placeholder="Lesson title"
                  className="w-full rounded-lg bg-white/10 border border-white/15 px-3 py-1.5 text-xs text-white placeholder:text-slate-400"
                />
                <input
                  required
                  value={lesSummary}
                  onChange={(e) => setLesSummary(e.target.value)}
                  placeholder="Short takeaway summary"
                  className="w-full rounded-lg bg-white/10 border border-white/15 px-3 py-1.5 text-xs text-white placeholder:text-slate-400"
                />
                <div className="flex gap-2">
                  <select
                    value={lesCat}
                    onChange={(e) => setLesCat(e.target.value as LessonItem["category"])}
                    className="rounded-lg bg-[#1E2235] border border-white/15 px-2.5 py-1.5 text-xs"
                  >
                    <option value="sales">Sales</option>
                    <option value="leadership">Leadership</option>
                    <option value="industry_skill">Industry Skill</option>
                  </select>
                  <button
                    type="submit"
                    className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-[#C59B47] text-[#131624] font-bold text-xs py-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" /> Publish
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
