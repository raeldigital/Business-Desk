"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  BellRing,
  CheckCircle2,
  Clock,
  Flag,
  History,
  MessageCircle,
  Plus,
  ShieldCheck,
  Target,
  User,
  X,
} from "lucide-react";
import { BRAND } from "@/config/brand";
import { useRefinery } from "@/context/RefineryStore";
import {
  evaluateGoalHealth,
  evaluateProjectHealth,
  evaluateTaskEscalation,
  formatDateTime,
  formatMoney,
  formatShortDate,
} from "@/lib/escalation";
import type { ProjectType, TaskStatus } from "@/types/refinery";

export function ExecutionEngineView() {
  const {
    currentUser,
    currentUserRoles,
    organizations,
    users,
    roles,
    goals,
    projects,
    tasks,
    taskLogs,
    settings,
    inspectedOrgId,
    createProject,
    approveProject,
    updateProjectProgressCount,
    createTask,
    updateTaskStatus,
  } = useRefinery();

  const [showProjectForm, setShowProjectForm] = useState(false);
  const [taskModalProjectId, setTaskModalProjectId] = useState<string | null>(
    null
  );
  const [showLogs, setShowLogs] = useState(false);

  // New Project Form state
  const [projGoalId, setProjGoalId] = useState(goals[0]?.id || "");
  const [projTitle, setProjTitle] = useState("");
  const [projDesc, setProjDesc] = useState("");
  const [projType, setProjType] = useState<ProjectType>("action");
  const [projTargetNum, setProjTargetNum] = useState("50");
  const [projUnitLabel, setProjUnitLabel] = useState("customers reached");
  const [projDueDate, setProjDueDate] = useState(
    new Date(Date.now() + 21 * 24 * 3600 * 1000).toISOString().split("T")[0]
  );
  const [projReminder, setProjReminder] = useState("");

  // New 1-Owner, 1-Deadline Task Form state
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDesc, setTaskDesc] = useState("");
  const [taskOwnerId, setTaskOwnerId] = useState("user-kemi");
  const [taskDueAt, setTaskDueAt] = useState(
    new Date(Date.now() + 48 * 3600 * 1000).toISOString().slice(0, 16)
  );
  const [taskSpecialty, setTaskSpecialty] = useState("Brand Designer");

  if (!currentUser) return null;

  const heldRoles = currentUserRoles.map((r) => r.role);
  const isCeo = heldRoles.includes("ceo");
  const isExecCoach = heldRoles.includes("execution_coach");
  const isExecTeamOnly =
    heldRoles.includes("execution_team") && !isCeo && !isExecCoach;
  const isBusinessOwner =
    heldRoles.includes("business_owner") && !isCeo && !isExecCoach;

  const visibleGoals = goals.filter((g) => {
    if (isBusinessOwner) return g.organizationId === currentUser.primaryOrganizationId;
    if (isExecTeamOnly) {
      return tasks.some(
        (t) => t.goalId === g.id && t.ownerId === currentUser.id
      );
    }
    if (inspectedOrgId !== "all") return g.organizationId === inspectedOrgId;
    return true;
  });

  const visibleProjects = projects.filter((p) => {
    if (
      settings.requireCeoApproval &&
      p.approvalStatus !== "approved" &&
      !isCeo &&
      !isExecCoach
    ) {
      return false;
    }
    if (isBusinessOwner) return p.organizationId === currentUser.primaryOrganizationId;
    if (isExecTeamOnly) {
      return tasks.some(
        (t) => t.projectId === p.id && t.ownerId === currentUser.id
      );
    }
    if (inspectedOrgId !== "all") return p.organizationId === inspectedOrgId;
    return true;
  });

  const visiblePlanTasks = tasks.filter((t) => {
    if (t.isPersonalSchedule) return false;
    if (isExecTeamOnly) return t.ownerId === currentUser.id;
    if (isBusinessOwner) return t.organizationId === currentUser.primaryOrganizationId;
    if (inspectedOrgId !== "all") return t.organizationId === inspectedOrgId;
    return true;
  });

  const overdueTasks = visiblePlanTasks.filter(
    (t) => evaluateTaskEscalation(t, settings).isOverdue
  );

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    const g = goals.find((x) => x.id === projGoalId);
    if (!g || !projTitle.trim()) return;
    createProject({
      organizationId: g.organizationId,
      goalId: g.id,
      title: projTitle.trim(),
      description: projDesc.trim(),
      projectType: projType,
      targetNumber: projType !== "action" ? Number(projTargetNum) || 50 : undefined,
      unitLabel: projType !== "action" ? projUnitLabel.trim() : undefined,
      dueDate: projDueDate,
      reminderNote: projReminder.trim() || undefined,
    });
    setProjTitle("");
    setProjDesc("");
    setProjReminder("");
    setShowProjectForm(false);
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    const proj = projects.find((p) => p.id === taskModalProjectId);
    if (!proj || !taskTitle.trim() || !taskOwnerId || !taskDueAt) return;

    const ownerRoles = roles.filter((r) => r.userId === taskOwnerId);
    const isOwnerClient = ownerRoles.some((r) => r.role === "business_owner");
    const isOwnerSales = ownerRoles.some(
      (r) => r.role === "sales_member" || r.role === "sales_lead"
    );

    createTask({
      organizationId: proj.organizationId,
      goalId: proj.goalId,
      projectId: proj.id,
      title: taskTitle.trim(),
      description: taskDesc.trim() || undefined,
      ownerId: taskOwnerId,
      assigneeGroup: isOwnerClient
        ? "business_owner"
        : isOwnerSales
        ? "sales_team"
        : "refinery_team",
      specialtyTag: isOwnerClient ? "Owner Action" : taskSpecialty,
      roleContext: isOwnerClient
        ? "business_owner"
        : isOwnerSales
        ? "sales_member"
        : "execution_team",
      dueAt: new Date(taskDueAt).toISOString(),
    });
    setTaskTitle("");
    setTaskDesc("");
    setTaskModalProjectId(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#9A7428]">
            One Task · One Owner · One Deadline
          </span>
          <h1 className="text-2xl font-bold text-[#1E2235] tracking-tight mt-0.5">
            {isExecTeamOnly
              ? "My Assigned Deliverables & Deadlines"
              : isBusinessOwner
              ? "My 90-Day Goals, Owner Tasks & Refinery Delivery"
              : "Goals, Projects, Task Assignment & Red Flags"}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {isExecTeamOnly
              ? "You see only tasks assigned directly to you. Update status as you deliver."
              : "Missed deadlines automatically raise a Red Flag from the Task → Project → Periodic Goal."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setShowLogs((s) => !s)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
          >
            <History className="w-4 h-4 text-slate-500" />
            Activity History ({taskLogs.length})
          </button>

          {(isCeo || isExecCoach) && (
            <button
              onClick={() => setShowProjectForm((s) => !s)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1E2235] hover:bg-[#2A304A] text-white text-sm font-semibold shadow-sm min-h-[44px]"
            >
              <Plus className="w-4 h-4 text-[#DCBA6A]" />
              New Project
            </button>
          )}
        </div>
      </div>

      {/* Live Automatic Red-Flag Escalation Banner */}
      {overdueTasks.length > 0 && (
        <div className="rounded-2xl bg-red-50 border-2 border-red-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-red-900">
                Red Flag Escalation Active: {overdueTasks.length} Overdue Task
                {overdueTasks.length > 1 ? "s" : ""} Putting Goal at Risk
              </h2>
              <p className="text-xs text-red-800/90 mt-0.5 leading-relaxed">
                {overdueTasks.map((t) => {
                  const ev = evaluateTaskEscalation(t, settings);
                  const owner = users.find((u) => u.id === t.ownerId);
                  return `${owner?.fullName} (${ev.daysLate}d late on "${t.title}")`;
                }).join(" · ")}
              </p>
            </div>
          </div>
          <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg bg-red-600 text-white shrink-0 self-start sm:self-center">
            Mark Delivered to Clear Flag
          </span>
        </div>
      )}

      {/* New Project Builder (Target / Action / Hybrid) */}
      {showProjectForm && (isCeo || isExecCoach) && (
        <form
          onSubmit={handleCreateProject}
          className="rounded-2xl bg-white border border-[#C59B47]/40 shadow-lg p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#1E2235]">
              Create Project Under Periodic Goal
            </h2>
            <button
              type="button"
              onClick={() => setShowProjectForm(false)}
              className="p-1 text-slate-400 hover:text-slate-700"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Parent Periodic Goal *
              </label>
              <select
                value={projGoalId}
                onChange={(e) => setProjGoalId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white"
              >
                {goals.map((g) => {
                  const org = organizations.find((o) => o.id === g.organizationId);
                  return (
                    <option key={g.id} value={g.id}>
                      [{org?.name}] {g.title}
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Project Type (PDF Section 5)
              </label>
              <select
                value={projType}
                onChange={(e) => setProjType(e.target.value as ProjectType)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white"
              >
                <option value="action">Action Project (Tasks completed)</option>
                <option value="target">Target Project (Number to reach, e.g. 50)</option>
                <option value="hybrid">Hybrid (Target number + Action tasks)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Project Due Date *
              </label>
              <input
                type="date"
                required
                value={projDueDate}
                onChange={(e) => setProjDueDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Project Title *
              </label>
              <input
                type="text"
                required
                value={projTitle}
                onChange={(e) => setProjTitle(e.target.value)}
                placeholder="e.g. Consult 50 Businesses / Complete Rebranding"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Project Reminder Note (Shown in Reminders)
              </label>
              <input
                type="text"
                value={projReminder}
                onChange={(e) => setProjReminder(e.target.value)}
                placeholder="e.g. Learn how to register the business"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          {projType !== "action" && (
            <div className="grid sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Target Number (e.g. 50)
                </label>
                <input
                  type="number"
                  value={projTargetNum}
                  onChange={(e) => setProjTargetNum(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Unit Label (e.g. businesses consulted)
                </label>
                <input
                  type="text"
                  value={projUnitLabel}
                  onChange={(e) => setProjUnitLabel(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Description
            </label>
            <textarea
              rows={2}
              value={projDesc}
              onChange={(e) => setProjDesc(e.target.value)}
              placeholder="What outcome does this project move forward?"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowProjectForm(false)}
              className="px-4 py-2 rounded-xl text-sm text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#C59B47] text-[#131624] font-bold text-sm hover:brightness-105"
            >
              Create Project
            </button>
          </div>
        </form>
      )}

      {/* Goals -> Projects -> Tasks Chain */}
      <div className="space-y-8">
        {visibleGoals.map((goal) => {
          const org = organizations.find((o) => o.id === goal.organizationId);
          const goalHealth = evaluateGoalHealth(
            goal,
            visibleProjects,
            tasks,
            settings
          );
          const goalProjects = visibleProjects.filter(
            (p) => p.goalId === goal.id
          );

          return (
            <section
              key={goal.id}
              className={`rounded-2xl bg-white border shadow-sm overflow-hidden ${
                goalHealth.riskStatus === "at_risk"
                  ? "border-red-300 ring-1 ring-red-200"
                  : "border-slate-200/90"
              }`}
            >
              {/* Goal Header */}
              <div className="p-5 sm:p-6 bg-gradient-to-r from-[#1E2235] to-[#262C45] text-white">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#C59B47]/20 text-[#E6C97A] border border-[#C59B47]/40">
                        {org?.name}
                      </span>
                      <span className="text-[11px] text-slate-300">
                        {goal.periodDays}-Day Periodic Goal ·{" "}
                        {Math.max(0, goalHealth.daysRemaining)} days left
                      </span>
                      {goalHealth.riskStatus === "at_risk" ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-600 text-white">
                          <Flag className="w-3 h-3" />
                          GOAL AT RISK ({goalHealth.overdueTasksTotal} overdue)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                          <CheckCircle2 className="w-3 h-3" />
                          On Track
                        </span>
                      )}
                    </div>
                    <h2 className="text-xl font-bold mt-2 flex items-center gap-2">
                      <Target className="w-5 h-5 text-[#DCBA6A] shrink-0" />
                      {goal.title}
                    </h2>
                    <p className="text-xs text-slate-300 mt-1 max-w-3xl">
                      {goal.description}
                    </p>
                  </div>

                  {/* Metric Progress Box */}
                  <div className="rounded-xl bg-white/10 border border-white/15 px-4 py-3 min-w-[210px] shrink-0">
                    <p className="text-[10px] uppercase tracking-wider text-slate-300 font-semibold">
                      {goal.metricLabel}
                    </p>
                    <p className="text-lg font-bold text-[#E6C97A] mt-0.5">
                      {goal.metricLabel.toLowerCase().includes("revenue")
                        ? `${formatMoney(goal.currentValue, goal.currency)} / ${formatMoney(
                            goal.targetValue,
                            goal.currency
                          )}`
                        : `${goal.currentValue} / ${goal.targetValue}`}
                    </p>
                    <div className="mt-2 h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          goalHealth.riskStatus === "at_risk"
                            ? "bg-red-500"
                            : "bg-[#DCBA6A]"
                        }`}
                        style={{ width: `${goalHealth.progressPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Projects Inside Goal */}
              <div className="p-5 sm:p-6 space-y-5 bg-[#F8F9FB]">
                {goalProjects.length === 0 ? (
                  <p className="text-xs text-slate-500 italic">
                    No projects assigned under this goal yet.
                  </p>
                ) : (
                  goalProjects.map((project) => {
                    const pHealth = evaluateProjectHealth(
                      project,
                      tasks,
                      settings
                    );
                    const pTasks = visiblePlanTasks.filter(
                      (t) => t.projectId === project.id
                    );

                    return (
                      <div
                        key={project.id}
                        className={`rounded-2xl bg-white border p-5 shadow-xs ${
                          pHealth.riskStatus === "at_risk"
                            ? "border-red-300"
                            : "border-slate-200"
                        }`}
                      >
                        {/* Project Top Row */}
                        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-4 border-b border-slate-100">
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                                {project.projectType} project
                              </span>
                              {project.approvalStatus ===
                                "pending_ceo_approval" && (
                                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-200">
                                  Pending CEO Approval
                                </span>
                              )}
                              {pHealth.riskStatus === "at_risk" ? (
                                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-red-100 text-red-700 border border-red-200">
                                  <AlertTriangle className="w-3 h-3" />
                                  {pHealth.escalationReason}
                                </span>
                              ) : pHealth.riskStatus === "due_soon" ? (
                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                                  <Clock className="w-3 h-3" />
                                  Due Soon
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                                  <CheckCircle2 className="w-3 h-3" />
                                  On Track · {pHealth.progressPct}%
                                </span>
                              )}
                            </div>

                            <h3 className="text-base font-bold text-[#1E2235]">
                              {project.title}
                            </h3>
                            <p className="text-xs text-slate-600">
                              {project.description}
                            </p>

                            {project.reminderNote && (
                              <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#8C681F] bg-[#C59B47]/10 px-2.5 py-1 rounded-lg mt-1">
                                <BellRing className="w-3.5 h-3.5 shrink-0" />
                                Reminder: {project.reminderNote}
                              </p>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            {/* Target Project Counter (e.g. 23 of 50!) */}
                            {project.targetNumber !== undefined && (
                              <div className="flex items-center gap-2 rounded-xl bg-slate-50 border border-slate-200 px-3 py-1.5">
                                <div className="text-xs">
                                  <span className="font-bold text-[#1E2235]">
                                    {project.currentNumber ?? 0} of{" "}
                                    {project.targetNumber}
                                  </span>{" "}
                                  <span className="text-slate-500">
                                    {project.unitLabel}
                                  </span>
                                </div>
                                {!isExecTeamOnly && (
                                  <button
                                    onClick={() =>
                                      updateProjectProgressCount(
                                        project.id,
                                        (project.currentNumber ?? 0) + 1
                                      )
                                    }
                                    className="px-2 py-0.5 rounded-lg bg-[#1E2235] text-[#E6C97A] text-xs font-bold hover:brightness-110"
                                    title="Increment target progress"
                                  >
                                    +1
                                  </button>
                                )}
                              </div>
                            )}

                            {isCeo &&
                              project.approvalStatus ===
                                "pending_ceo_approval" && (
                                <button
                                  onClick={() => approveProject(project.id)}
                                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
                                >
                                  <ShieldCheck className="w-3.5 h-3.5" />
                                  Approve &amp; Publish
                                </button>
                              )}

                            {(isCeo || isExecCoach) && (
                              <button
                                onClick={() => setTaskModalProjectId(project.id)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1E2235] text-white text-xs font-semibold hover:bg-[#2A304A]"
                              >
                                <Plus className="w-3.5 h-3.5 text-[#DCBA6A]" />
                                Assign 1-Owner Task
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Tasks Table / Cards */}
                        <div className="mt-4 space-y-2.5">
                          {pTasks.length === 0 ? (
                            <p className="text-xs text-slate-400 italic py-2">
                              No tasks assigned yet under this project.
                            </p>
                          ) : (
                            pTasks.map((task) => {
                              const ev = evaluateTaskEscalation(task, settings);
                              const owner = users.find(
                                (u) => u.id === task.ownerId
                              );
                              const canUpdateStatus =
                                isCeo ||
                                isExecCoach ||
                                task.ownerId === currentUser.id;

                              const whatsappText = encodeURIComponent(
                                `Hi ${owner?.fullName.split(" ")[0]}, friendly Refinery Work System reminder: "${task.title}" under ${project.title} is ${ev.isOverdue ? `${ev.daysLate} day(s) overdue` : `due ${formatShortDate(task.dueAt)}`}. Please update status in the portal.`
                              );

                              return (
                                <div
                                  key={task.id}
                                  className={`rounded-xl border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all ${
                                    ev.isOverdue
                                      ? "bg-red-50/70 border-red-200"
                                      : ev.isDueSoon
                                      ? "bg-amber-50/50 border-amber-200"
                                      : ev.effectiveStatus === "delivered"
                                      ? "bg-emerald-50/30 border-emerald-200/70"
                                      : "bg-slate-50/70 border-slate-200/80"
                                  }`}
                                >
                                  <div className="space-y-1 min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <span
                                        className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                                          task.assigneeGroup === "business_owner"
                                            ? "bg-[#1E2235] text-[#E6C97A]"
                                            : "bg-indigo-100 text-indigo-800"
                                        }`}
                                      >
                                        {task.specialtyTag ||
                                          (task.assigneeGroup === "business_owner"
                                            ? "Owner Action"
                                            : "Refinery Team")}
                                      </span>

                                      {ev.isOverdue && (
                                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-600 text-white">
                                          <AlertTriangle className="w-3 h-3" />
                                          OVERDUE · {ev.daysLate}d late
                                        </span>
                                      )}
                                      {ev.isDueSoon && (
                                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500 text-white">
                                          <Clock className="w-3 h-3" />
                                          {ev.badgeLabel}
                                        </span>
                                      )}
                                    </div>

                                    <p
                                      className={`text-sm font-semibold ${
                                        ev.effectiveStatus === "delivered"
                                          ? "line-through text-slate-500"
                                          : "text-[#1E2235]"
                                      }`}
                                    >
                                      {task.title}
                                    </p>

                                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                                      <span className="inline-flex items-center gap-1 font-medium">
                                        <User className="w-3.5 h-3.5 text-slate-400" />
                                        Owner:{" "}
                                        <strong className="text-[#1E2235]">
                                          {owner?.fullName}
                                        </strong>
                                      </span>
                                      <span className="inline-flex items-center gap-1">
                                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                                        Deadline:{" "}
                                        <strong>
                                          {formatDateTime(task.dueAt)}
                                        </strong>
                                      </span>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-2 shrink-0">
                                    {(isCeo || isExecCoach) &&
                                      (ev.isOverdue || ev.isDueSoon) &&
                                      owner?.phone && (
                                        <a
                                          href={`https://wa.me/${owner.phone.replace(
                                            /[^0-9]/g,
                                            ""
                                          )}?text=${whatsappText}`}
                                          target="_blank"
                                          rel="noreferrer"
                                          className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg bg-emerald-600 text-white text-[11px] font-semibold hover:bg-emerald-700"
                                          title="Send 1-tap WhatsApp reminder"
                                        >
                                          <MessageCircle className="w-3.5 h-3.5" />
                                          Nudge
                                        </a>
                                      )}

                                    {canUpdateStatus ? (
                                      <select
                                        value={task.status}
                                        onChange={(e) =>
                                          updateTaskStatus(
                                            task.id,
                                            e.target.value as TaskStatus
                                          )
                                        }
                                        className={`rounded-xl border px-3 py-2 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[#C59B47] ${
                                          task.status === "delivered"
                                            ? "bg-emerald-600 text-white border-emerald-700"
                                            : ev.isOverdue
                                            ? "bg-white text-red-700 border-red-300"
                                            : "bg-white text-[#1E2235] border-slate-300"
                                        }`}
                                      >
                                        <option value="not_started">
                                          Not Started
                                        </option>
                                        <option value="in_progress">
                                          In Progress
                                        </option>
                                        <option value="delivered">
                                          ✓ Delivered
                                        </option>
                                      </select>
                                    ) : (
                                      <span className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 text-slate-700">
                                        {ev.badgeLabel}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </section>
          );
        })}
      </div>

      {/* Assign 1-Owner, 1-Deadline Task Modal */}
      {taskModalProjectId && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateTask}
            className="w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden"
          >
            <div className="px-6 py-4 bg-[#1E2235] text-white flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#DCBA6A]">
                  Strict Rule: 1 Task · 1 Owner · 1 Deadline
                </p>
                <h3 className="text-base font-bold mt-0.5">
                  Assign Task Under Project
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setTaskModalProjectId(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Task Title (Simple, concrete deliverable) *
                </label>
                <input
                  type="text"
                  required
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="e.g. Shoot 60s client testimonial video / Call 20 VIP buyers"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C59B47]"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Single Owner (Staff OR Business Owner) *
                  </label>
                  <select
                    value={taskOwnerId}
                    onChange={(e) => setTaskOwnerId(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white"
                  >
                    {users.map((u) => {
                      const uRole = roles.find((r) => r.userId === u.id);
                      return (
                        <option key={u.id} value={u.id}>
                          {u.fullName} ({uRole?.specialty || uRole?.role})
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Required Deadline *
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={taskDueAt}
                    onChange={(e) => setTaskDueAt(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Specialty / Function Tag
                </label>
                <select
                  value={taskSpecialty}
                  onChange={(e) => setTaskSpecialty(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white"
                >
                  {BRAND.executionSpecialties.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                  <option value="Owner Action">Business Owner Action</option>
                  <option value="Sales Closing">Sales Closing</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Details / Notes
                </label>
                <textarea
                  rows={2}
                  value={taskDesc}
                  onChange={(e) => setTaskDesc(e.target.value)}
                  placeholder="Optional instructions or delivery checklist..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                />
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setTaskModalProjectId(null)}
                className="px-4 py-2 rounded-xl text-sm text-slate-600 hover:bg-slate-200/70"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#C59B47] to-[#A97E2B] text-[#131624] font-bold text-sm"
              >
                Assign Task
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Traceable Task Activity Log Drawer */}
      {showLogs && (
        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-[#1E2235] flex items-center gap-2">
              <History className="w-4 h-4 text-[#9A7428]" />
              Traceable Task Activity Audit Trail
            </h3>
            <button
              onClick={() => setShowLogs(false)}
              className="text-xs text-slate-500 hover:text-slate-800"
            >
              Hide
            </button>
          </div>
          <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto">
            {taskLogs.map((log) => (
              <div
                key={log.id}
                className="py-2.5 flex items-center justify-between gap-4 text-xs"
              >
                <span className="text-slate-700">{log.summary}</span>
                <span className="text-slate-400 shrink-0">
                  {formatDateTime(log.createdAt)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
