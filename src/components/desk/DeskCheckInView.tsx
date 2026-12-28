"use client";

import React, { useState } from "react";
import { AlertCircle, CheckCircle2, ClipboardCheck } from "lucide-react";
import { useBusinessDesk } from "@/context/BusinessDeskStore";

export function DeskCheckInView() {
  const {
    currentUser,
    activeBusiness,
    canManage,
    users,
    tasks,
    checkIns,
    submitDailyCheckIn,
  } = useBusinessDesk();

  const [fulfilled, setFulfilled] = useState(true);
  const [metGoal, setMetGoal] = useState(true);
  const [blocker, setBlocker] = useState("");
  const [savedBanner, setSavedBanner] = useState(false);

  if (!currentUser || !activeBusiness) return null;

  const myTasks = tasks.filter(
    (t) => t.businessId === activeBusiness.id && t.ownerId === currentUser.id
  );
  const myDoneCount = myTasks.filter((t) => t.status === "done").length;

  const bizCheckIns = checkIns
    .filter((c) => c.businessId === activeBusiness.id)
    .filter((c) => (canManage ? true : c.userId === currentUser.id))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitDailyCheckIn({
      fulfilledResponsibilities: fulfilled,
      metTodayGoal: metGoal,
      blockerNote: blocker,
    });
    setBlocker("");
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E2235]">
          Daily Closing Check-In
        </h1>
        <p className="text-xs sm:text-sm text-slate-600">
          At closing time, every worker answers 3 quick questions — compared
          automatically against their actual tasks.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-white border border-[#C59B47]/40 shadow-sm p-5 sm:p-6 space-y-5"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5 text-[#9A7428]" />
            <h2 className="text-base font-bold text-[#1E2235]">
              Submit Today&rsquo;s Check-In
            </h2>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
            Actual tasks: {myDoneCount}/{myTasks.length} done
          </span>
        </div>

        <div className="space-y-3">
          <p className="text-sm font-semibold text-[#1E2235]">
            1. Did you fulfil your responsibilities today?
          </p>
          <div className="grid grid-cols-2 gap-3 max-w-xs">
            <button
              type="button"
              onClick={() => setFulfilled(true)}
              className={`py-2.5 rounded-xl border text-xs font-bold ${
                fulfilled
                  ? "bg-emerald-600 text-white border-emerald-700"
                  : "bg-slate-50 text-slate-700 border-slate-200"
              }`}
            >
              Yes
            </button>
            <button
              type="button"
              onClick={() => setFulfilled(false)}
              className={`py-2.5 rounded-xl border text-xs font-bold ${
                !fulfilled
                  ? "bg-red-600 text-white border-red-700"
                  : "bg-slate-50 text-slate-700 border-slate-200"
              }`}
            >
              No
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-sm font-semibold text-[#1E2235]">
            2. Did you meet today&rsquo;s goal?
          </p>
          <div className="grid grid-cols-2 gap-3 max-w-xs">
            <button
              type="button"
              onClick={() => setMetGoal(true)}
              className={`py-2.5 rounded-xl border text-xs font-bold ${
                metGoal
                  ? "bg-emerald-600 text-white border-emerald-700"
                  : "bg-slate-50 text-slate-700 border-slate-200"
              }`}
            >
              Yes
            </button>
            <button
              type="button"
              onClick={() => setMetGoal(false)}
              className={`py-2.5 rounded-xl border text-xs font-bold ${
                !metGoal
                  ? "bg-amber-600 text-white border-amber-700"
                  : "bg-slate-50 text-slate-700 border-slate-200"
              }`}
            >
              No (Counts as miss)
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#1E2235] mb-1.5">
            3. What blocked you today?
          </label>
          <textarea
            rows={2}
            value={blocker}
            onChange={(e) => setBlocker(e.target.value)}
            placeholder="Power issue, waiting on fabric, customer delayed response, or 'Nothing blocked me'..."
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#C59B47] to-[#AD822F] text-[#131624] font-bold text-sm"
          >
            Submit Closing Check-In
          </button>
          {savedBanner && (
            <span className="text-xs font-bold text-emerald-700 inline-flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> Saved!
            </span>
          )}
        </div>
      </form>

      {/* Check-In History vs Actual Task Comparison */}
      <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3">
        <h2 className="text-base font-bold text-[#1E2235]">
          {canManage ? "Team Check-Ins vs. Actual Tasks" : "My Check-In History"}
        </h2>
        {bizCheckIns.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">
            No check-ins recorded yet.
          </p>
        ) : (
          bizCheckIns.map((ci) => {
            const person = users.find((u) => u.id === ci.userId);
            const gapFlag = ci.metTodayGoal && ci.actualTasksDone < ci.actualTasksTotal;
            return (
              <div
                key={ci.id}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-sm text-[#1E2235]">
                      {person?.fullName}
                    </span>
                    <span className="text-slate-400 ml-2">{ci.checkInDate}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`px-2 py-0.5 rounded-full font-bold ${
                        ci.metTodayGoal
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {ci.metTodayGoal ? "Met Goal" : "Did Not Meet Goal"}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 font-semibold text-slate-700">
                      Actual: {ci.actualTasksDone}/{ci.actualTasksTotal} tasks
                    </span>
                  </div>
                </div>
                {ci.blockerNote && (
                  <p className="text-slate-600">
                    <strong>Blocker:</strong> {ci.blockerNote}
                  </p>
                )}
                {gapFlag && (
                  <p className="text-amber-800 inline-flex items-center gap-1 font-medium">
                    <AlertCircle className="w-3.5 h-3.5" />
                    Note: Self-reported &ldquo;Met Goal&rdquo; while{" "}
                    {ci.actualTasksTotal - ci.actualTasksDone} task(s) remain open.
                  </p>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
