"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Plus,
  Repeat,
  ShieldCheck,
  X,
} from "lucide-react";
import { useBusinessDesk } from "@/context/BusinessDeskStore";
import {
  computeProjectStatus,
  evaluateTaskTiming,
} from "@/lib/business-health";
import type { TaskRepeat, TaskStatus } from "@/types/business-desk";

export function DeskTasksView() {
  const {
    currentUser,
    activeBusiness,
    canManage,
    users,
    memberships,
    projects,
    tasks,
    liveFlags,
    createTask,
    updateTaskStatus,
    rescheduleTaskWithReason,
    approveTask,
  } = useBusinessDesk();

  const [showNew, setShowNew] = useState(false);
  const [title, setTitle] = useState("");
  const [ownerId, setOwnerId] = useState("");
  const [projectId, setProjectId] = useState("");
  const [dueAt, setDueAt] = useState(
    new Date(Date.now() + 24 * 3_600_000).toISOString().slice(0, 16)
  );
  const [repeat, setRepeat] = useState<TaskRepeat>("none");
  const [sopGuide, setSopGuide] = useState("");
  const [requiresApproval, setRequiresApproval] = useState(false);

  // Proof completion modal
  const [proofTaskId, setProofTaskId] = useState<string | null>(null);
  const [proofNote, setProofNote] = useState("");
  const [proofUrl, setProofUrl] = useState("");

  // Manager reschedule-with-reason modal (Blueprint Page 3: clears flag!)
  const [rescheduleTaskId, setRescheduleTaskId] = useState<string | null>(null);
  const [newDue, setNewDue] = useState(
    new Date(Date.now() + 48 * 3_600_000).toISOString().slice(0, 16)
  );
  const [rescheduleReason, setRescheduleReason] = useState("");

  if (!currentUser || !activeBusiness) return null;

  const activeMembers = memberships
    .filter((m) => m.businessId === activeBusiness.id && m.status === "active")
    .map((m) => users.find((u) => u.id === m.userId))
    .filter((u): u is NonNullable<typeof u> => Boolean(u));

  const bizProjects = projects.filter((p) => p.businessId === activeBusiness.id);
  const bizTasks = tasks
    .filter((t) => t.businessId === activeBusiness.id)
    .filter((t) => (canManage ? true : t.ownerId === currentUser.id))
    .sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime());

  const openFlags = liveFlags.filter((f) => f.status === "open");

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    createTask({
      title,
      ownerId: ownerId || activeMembers[0]?.id || currentUser.id,
      projectId: projectId || undefined,
      dueAt: new Date(dueAt).toISOString(),
      repeat,
      sopGuide,
      requiresApproval,
    });
    setTitle("");
    setSopGuide("");
    setShowNew(false);
  };

  const handleProofSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!proofTaskId) return;
    const t = tasks.find((x) => x.id === proofTaskId);
    const nextStatus: TaskStatus = t?.requiresApproval ? "submitted" : "done";
    updateTaskStatus(proofTaskId, nextStatus, proofNote, proofUrl);
    setProofTaskId(null);
    setProofNote("");
    setProofUrl("");
  };

  const handleReschedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rescheduleTaskId || !rescheduleReason.trim()) return;
    rescheduleTaskWithReason(
      rescheduleTaskId,
      new Date(newDue).toISOString(),
      rescheduleReason
    );
    setRescheduleTaskId(null);
    setRescheduleReason("");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#1E2235]">
            Tasks, Projects &amp; Flags
          </h1>
          <p className="text-xs sm:text-sm text-slate-600">
            Every task has one owner, a deadline, repeat rule, SOP guide, and
            proof of completion.
          </p>
        </div>
        {canManage && (
          <button
            onClick={() => setShowNew((s) => !s)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1E2235] text-white text-sm font-semibold min-h-[44px]"
          >
            <Plus className="w-4 h-4 text-[#DCBA6A]" />
            Delegate Task
          </button>
        )}
      </div>

      {/* Delegate Task Form */}
      {showNew && canManage && (
        <form
          onSubmit={handleCreateTask}
          className="rounded-2xl bg-white border border-[#C59B47]/40 shadow-md p-5 space-y-3.5"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#1E2235]">
              Delegate 1-Owner Task
            </h2>
            <button type="button" onClick={() => setShowNew(false)}>
              <X className="w-4 h-4 text-slate-400" />
            </button>
          </div>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Task title (clear action) *"
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
          />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <select
              value={ownerId || activeMembers[0]?.id || ""}
              onChange={(e) => setOwnerId(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs bg-white"
            >
              {activeMembers.map((u) => (
                <option key={u.id} value={u.id}>
                  Owner: {u.fullName}
                </option>
              ))}
            </select>
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs bg-white"
            >
              <option value="">No linked project</option>
              {bizProjects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
            <input
              type="datetime-local"
              required
              value={dueAt}
              onChange={(e) => setDueAt(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs"
            />
            <select
              value={repeat}
              onChange={(e) => setRepeat(e.target.value as TaskRepeat)}
              className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs bg-white"
            >
              <option value="none">One-time task</option>
              <option value="daily">Repeats Daily</option>
              <option value="weekly">Repeats Weekly</option>
              <option value="monthly">Repeats Monthly</option>
            </select>
          </div>
          <textarea
            rows={2}
            value={sopGuide}
            onChange={(e) => setSopGuide(e.target.value)}
            placeholder="Step-by-step SOP guide for recurring work (optional)..."
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={requiresApproval}
                onChange={(e) => setRequiresApproval(e.target.checked)}
                className="accent-[#1E2235]"
              />
              Requires manager approval after proof submission
            </label>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#C59B47] to-[#AD822F] text-[#131624] font-bold text-xs"
            >
              Assign Task
            </button>
          </div>
        </form>
      )}

      {/* Active Flags Panel */}
      {openFlags.length > 0 && (
        <div className="rounded-2xl bg-red-50 border border-red-200 p-4 space-y-2">
          <p className="text-xs font-bold text-red-900 flex items-center gap-1.5 uppercase tracking-wider">
            <AlertTriangle className="w-4 h-4" />
            {openFlags.length} Active Escalation Flag{openFlags.length > 1 ? "s" : ""} (Clears on Completion or Reschedule With Reason)
          </p>
          {openFlags.map((f) => (
            <div
              key={f.id}
              className="rounded-xl bg-white border border-red-200/80 px-3.5 py-2.5 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div>
                <p className="font-bold text-[#1E2235]">{f.title}</p>
                <p className="text-slate-600">{f.message}</p>
              </div>
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-red-100 text-red-700 self-start sm:self-center">
                {f.kind.replace(/_/g, " ")} → {f.audience}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Project Status Pills */}
      {bizProjects.length > 0 && (
        <div className="grid sm:grid-cols-2 gap-3">
          {bizProjects.map((p) => {
            const st = computeProjectStatus(p, bizTasks);
            return (
              <div
                key={p.id}
                className="rounded-xl bg-white border border-slate-200 p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#1E2235] truncate">{p.title}</p>
                  <p className="text-[11px] text-slate-500">
                    {p.phase} · {st.doneCount}/{st.total} done ({st.pct}%)
                  </p>
                </div>
                <span
                  className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-full shrink-0 ${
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
            );
          })}
        </div>
      )}

      {/* Task Cards */}
      <div className="space-y-3">
        {bizTasks.map((task) => {
          const ev = evaluateTaskTiming(task);
          const owner = users.find((u) => u.id === task.ownerId);
          return (
            <div
              key={task.id}
              className={`rounded-2xl bg-white border p-4 sm:p-5 space-y-2.5 ${
                ev.isMissed
                  ? "border-red-300 bg-red-50/30"
                  : ev.isDueIn2Hours
                  ? "border-amber-300 bg-amber-50/30"
                  : "border-slate-200"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                        task.status === "done"
                          ? "bg-emerald-100 text-emerald-800"
                          : ev.isMissed
                          ? "bg-red-600 text-white"
                          : ev.isDueIn2Hours
                          ? "bg-amber-500 text-white"
                          : task.status === "submitted"
                          ? "bg-indigo-100 text-indigo-800"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {ev.statusLabel}
                    </span>
                    {task.repeat !== "none" && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                        <Repeat className="w-3 h-3" /> {task.repeat}
                      </span>
                    )}
                    {task.requiresApproval && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                        Needs Approval
                      </span>
                    )}
                  </div>
                  <h3
                    className={`text-sm sm:text-base font-bold ${
                      task.status === "done"
                        ? "line-through text-slate-400"
                        : "text-[#1E2235]"
                    }`}
                  >
                    {task.title}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Owner: <strong className="text-[#1E2235]">{owner?.fullName}</strong>{" "}
                    · Due:{" "}
                    <strong>
                      {new Date(task.dueAt).toLocaleString("en-US", {
                        month: "short",
                        day: "numeric",
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </strong>
                  </p>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {task.status === "submitted" && canManage && (
                    <button
                      onClick={() => approveTask(task.id)}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" /> Approve
                    </button>
                  )}

                  {task.status !== "done" && (
                    <button
                      onClick={() => {
                        setProofTaskId(task.id);
                        setProofNote(task.proofNote || "");
                        setProofUrl(task.proofUrl || "");
                      }}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#1E2235] text-white text-xs font-semibold"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#DCBA6A]" />
                      {task.requiresApproval ? "Submit Proof" : "Done + Proof"}
                    </button>
                  )}

                  {canManage && task.status !== "done" && (
                    <button
                      onClick={() => {
                        setRescheduleTaskId(task.id);
                        setRescheduleReason("");
                      }}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700"
                    >
                      <CalendarClock className="w-3.5 h-3.5" /> Reschedule
                    </button>
                  )}
                </div>
              </div>

              {task.sopGuide && (
                <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 text-xs text-slate-600 whitespace-pre-line">
                  <span className="font-bold text-[#1E2235] inline-flex items-center gap-1 mb-1">
                    <BookOpen className="w-3.5 h-3.5 text-[#9A7428]" /> Step-by-Step Guide
                  </span>
                  <br />
                  {task.sopGuide}
                </div>
              )}

              {task.proofNote && (
                <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                  <strong>Proof:</strong> {task.proofNote}
                  {task.proofUrl && (
                    <>
                      {" · "}
                      <a
                        href={task.proofUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="underline font-semibold"
                      >
                        View link
                      </a>
                    </>
                  )}
                </p>
              )}

              {task.rescheduleReason && (
                <p className="text-[11px] text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5">
                  <strong>Flag cleared via reschedule:</strong> {task.rescheduleReason}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Proof of Completion Modal */}
      {proofTaskId && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleProofSubmit}
            className="w-full max-w-md rounded-2xl bg-white p-6 space-y-4 shadow-2xl"
          >
            <h3 className="text-base font-bold text-[#1E2235]">
              Attach Proof of Completion
            </h3>
            <textarea
              required
              rows={3}
              value={proofNote}
              onChange={(e) => setProofNote(e.target.value)}
              placeholder="Describe what was completed (e.g. photo uploaded, 6 clients called, receipt #)..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <input
              value={proofUrl}
              onChange={(e) => setProofUrl(e.target.value)}
              placeholder="Optional link (photo Drive link / receipt / post URL)"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setProofTaskId(null)}
                className="px-4 py-2 text-sm text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-sm"
              >
                Save &amp; Finish
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Manager Reschedule-with-Reason Modal (Blueprint Rule: clears flag!) */}
      {rescheduleTaskId && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleReschedule}
            className="w-full max-w-md rounded-2xl bg-white p-6 space-y-4 shadow-2xl"
          >
            <h3 className="text-base font-bold text-[#1E2235]">
              Reschedule Task &amp; Clear Flag
            </h3>
            <p className="text-xs text-slate-500">
              A logged reason is required to clear an escalation flag.
            </p>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                New Deadline *
              </label>
              <input
                type="datetime-local"
                required
                value={newDue}
                onChange={(e) => setNewDue(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Reason for Reschedule *
              </label>
              <textarea
                required
                rows={2}
                value={rescheduleReason}
                onChange={(e) => setRescheduleReason(e.target.value)}
                placeholder="e.g. Client requested fitting pushed to Monday due to travel."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRescheduleTaskId(null)}
                className="px-4 py-2 text-sm text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#1E2235] text-white font-bold text-sm"
              >
                Reschedule &amp; Clear Flag
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
