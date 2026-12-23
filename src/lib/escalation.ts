import { BRAND } from "@/config/brand";
import type {
  PeriodicGoal,
  Project,
  RiskStatus,
  SaleRecord,
  SystemSettings,
  TaskItem,
} from "@/types/refinery";

export interface TaskEscalationResult {
  effectiveStatus: TaskItem["status"];
  isOverdue: boolean;
  isDueSoon: boolean;
  daysLate: number;
  hoursUntilDue: number;
  badgeLabel: string;
}

export function evaluateTaskEscalation(
  task: TaskItem,
  settings: SystemSettings,
  now: Date = new Date()
): TaskEscalationResult {
  if (task.status === "delivered") {
    return {
      effectiveStatus: "delivered",
      isOverdue: false,
      isDueSoon: false,
      daysLate: 0,
      hoursUntilDue: 0,
      badgeLabel: "Delivered",
    };
  }

  const dueMs = new Date(task.dueAt).getTime();
  const graceMs = settings.redFlagGraceHours * 3600 * 1000;
  const diffMs = dueMs - now.getTime();
  const hoursUntilDue = Math.round(diffMs / (3600 * 1000));

  if (now.getTime() > dueMs + graceMs || task.status === "overdue") {
    const overdueMs = Math.max(now.getTime() - dueMs, 3600 * 1000);
    const daysLate = Math.max(1, Math.ceil(overdueMs / (24 * 3600 * 1000)));
    return {
      effectiveStatus: "overdue",
      isOverdue: true,
      isDueSoon: false,
      daysLate,
      hoursUntilDue,
      badgeLabel: `${daysLate}d late`,
    };
  }

  const isDueSoon =
    diffMs > 0 && diffMs <= settings.amberWarningHours * 3600 * 1000;

  return {
    effectiveStatus: task.status,
    isOverdue: false,
    isDueSoon,
    daysLate: 0,
    hoursUntilDue,
    badgeLabel: isDueSoon
      ? `Due in ${Math.max(1, hoursUntilDue)}h`
      : task.status === "in_progress"
      ? "In Progress"
      : "Not Started",
  };
}

export interface ProjectHealthSummary {
  riskStatus: RiskStatus;
  overdueCount: number;
  dueSoonCount: number;
  totalTasks: number;
  deliveredTasks: number;
  progressPct: number;
  daysLeft: number;
  escalationReason?: string;
}

export function evaluateProjectHealth(
  project: Project,
  tasks: TaskItem[],
  settings: SystemSettings,
  now: Date = new Date()
): ProjectHealthSummary {
  const projectTasks = tasks.filter(
    (t) => t.projectId === project.id && !t.isPersonalSchedule
  );
  let overdueCount = 0;
  let dueSoonCount = 0;
  let deliveredTasks = 0;

  for (const t of projectTasks) {
    const ev = evaluateTaskEscalation(t, settings, now);
    if (ev.effectiveStatus === "delivered") deliveredTasks += 1;
    else if (ev.isOverdue) overdueCount += 1;
    else if (ev.isDueSoon) dueSoonCount += 1;
  }

  const taskPct =
    projectTasks.length > 0
      ? Math.round((deliveredTasks / projectTasks.length) * 100)
      : 0;

  const targetPct =
    project.targetNumber && project.targetNumber > 0
      ? Math.min(
          100,
          Math.round(((project.currentNumber ?? 0) / project.targetNumber) * 100)
        )
      : 0;

  let progressPct = taskPct;
  if (project.projectType === "target") {
    progressPct = targetPct;
  } else if (project.projectType === "hybrid") {
    progressPct =
      projectTasks.length > 0
        ? Math.round((targetPct + taskPct) / 2)
        : targetPct;
  }

  const daysLeft = Math.ceil(
    (new Date(project.dueDate).getTime() - now.getTime()) / (24 * 3600 * 1000)
  );

  let riskStatus: RiskStatus = "on_track";
  let escalationReason: string | undefined;

  if (progressPct >= 100 && overdueCount === 0 && projectTasks.length > 0) {
    riskStatus = "completed";
  } else if (overdueCount > 0) {
    riskStatus = "at_risk";
    escalationReason = `${project.title} at risk: ${overdueCount} task${
      overdueCount > 1 ? "s" : ""
    } overdue`;
  } else if (dueSoonCount > 0 || (daysLeft <= 2 && progressPct < 100)) {
    riskStatus = "due_soon";
  }

  return {
    riskStatus,
    overdueCount,
    dueSoonCount,
    totalTasks: projectTasks.length,
    deliveredTasks,
    progressPct,
    daysLeft,
    escalationReason,
  };
}

export interface GoalHealthSummary {
  riskStatus: RiskStatus;
  atRiskProjects: number;
  overdueTasksTotal: number;
  progressPct: number;
  daysRemaining: number;
}

export function evaluateGoalHealth(
  goal: PeriodicGoal,
  projects: Project[],
  tasks: TaskItem[],
  settings: SystemSettings,
  now: Date = new Date()
): GoalHealthSummary {
  const goalProjects = projects.filter((p) => p.goalId === goal.id);
  const evals = goalProjects.map((p) =>
    evaluateProjectHealth(p, tasks, settings, now)
  );

  const atRiskProjects = evals.filter((e) => e.riskStatus === "at_risk").length;
  const dueSoonProjects = evals.filter((e) => e.riskStatus === "due_soon").length;
  const overdueTasksTotal = evals.reduce((sum, e) => sum + e.overdueCount, 0);

  const avgProjectPct =
    evals.length > 0
      ? Math.round(
          evals.reduce((sum, e) => sum + e.progressPct, 0) / evals.length
        )
      : 0;

  const metricPct =
    goal.targetValue > goal.baselineValue
      ? Math.max(
          0,
          Math.min(
            100,
            Math.round(
              ((goal.currentValue - goal.baselineValue) /
                (goal.targetValue - goal.baselineValue)) *
                100
            )
          )
        )
      : avgProjectPct;

  const progressPct =
    evals.length > 0 ? Math.round((avgProjectPct + metricPct) / 2) : metricPct;

  const daysRemaining = Math.ceil(
    (new Date(goal.targetDate).getTime() - now.getTime()) / (24 * 3600 * 1000)
  );

  let riskStatus: RiskStatus = "on_track";
  if (atRiskProjects > 0) riskStatus = "at_risk";
  else if (dueSoonProjects > 0) riskStatus = "due_soon";
  else if (progressPct >= 100) riskStatus = "completed";

  return {
    riskStatus,
    atRiskProjects,
    overdueTasksTotal,
    progressPct,
    daysRemaining,
  };
}

export function computeSaleBalances(sale: SaleRecord) {
  const balanceDue = Math.max(0, sale.saleAmount - sale.amountPaid);
  const status: "paid_in_full" | "part_paid" | "unpaid" =
    sale.amountPaid >= sale.saleAmount
      ? "paid_in_full"
      : sale.amountPaid > 0
      ? "part_paid"
      : "unpaid";
  return { balanceDue, status };
}

export function formatMoney(amount: number, currency: string = "NGN"): string {
  const found = BRAND.currencies.find((c) => c.code === currency);
  const symbol = found ? found.symbol : `${currency} `;
  return `${symbol}${amount.toLocaleString("en-US", {
    maximumFractionDigits: 0,
  })}`;
}

export function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
