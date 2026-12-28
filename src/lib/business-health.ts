import type {
  DailyCheckIn,
  DeskExpense,
  DeskSaleOrder,
  DeskTask,
  EscalationFlag,
  Project,
  ProjectStatus,
} from "@/types/business-desk";

export type SalesHealthBand = "green" | "amber" | "red";

export interface SalesHealthResult {
  moneyCollected: number;
  totalOrdersAmount: number;
  outstandingBalances: number;
  totalExpenses: number;
  totalDebts: number;
  cashAtHand: number;
  profit: number;
  shareOfMonthGone: number;
  expectedByNow: number;
  healthPct: number;
  band: SalesHealthBand;
  label: string;
}

/**
 * Exact Sales Health Formula from Business Desk Developer Blueprint (Page 3):
 *   Sales Health = money collected ÷ (monthly target × share of month gone)
 *   - Green: >= 90%
 *   - Amber: 60% to 89%
 *   - Red:   < 60%
 */
export function computeSalesHealth(
  orders: DeskSaleOrder[],
  expenses: DeskExpense[],
  monthlyTarget: number,
  now: Date = new Date()
): SalesHealthResult {
  const moneyCollected = orders.reduce(
    (sum, o) => sum + o.payments.reduce((pSum, p) => pSum + p.amount, 0),
    0
  );
  const totalOrdersAmount = orders.reduce((sum, o) => sum + o.totalAmount, 0);
  const outstandingBalances = Math.max(0, totalOrdersAmount - moneyCollected);

  const regularExpenses = expenses
    .filter((e) => !e.isDebt)
    .reduce((sum, e) => sum + e.amount, 0);
  const totalDebts = expenses
    .filter((e) => e.isDebt)
    .reduce((sum, e) => sum + e.amount, 0);
  const totalExpenses = regularExpenses;
  const cashAtHand = moneyCollected - regularExpenses;
  const profit = totalOrdersAmount - regularExpenses - totalDebts;

  const daysInMonth = new Date(
    now.getFullYear(),
    now.getMonth() + 1,
    0
  ).getDate();
  const shareOfMonthGone = Math.min(
    1,
    Math.max(1 / daysInMonth, now.getDate() / daysInMonth)
  );
  const expectedByNow = monthlyTarget * shareOfMonthGone;
  const rawPct =
    expectedByNow > 0 ? (moneyCollected / expectedByNow) * 100 : 100;
  const healthPct = Math.round(rawPct);

  let band: SalesHealthBand = "green";
  let label = "Healthy (On Pace)";
  if (healthPct < 60) {
    band = "red";
    label = "Critical (Below 60%)";
  } else if (healthPct < 90) {
    band = "amber";
    label = "Watch (60%–89%)";
  }

  return {
    moneyCollected,
    totalOrdersAmount,
    outstandingBalances,
    totalExpenses,
    totalDebts,
    cashAtHand,
    profit,
    shareOfMonthGone,
    expectedByNow,
    healthPct,
    band,
    label,
  };
}

export function getOrderPaid(order: DeskSaleOrder): number {
  return order.payments.reduce((sum, p) => sum + p.amount, 0);
}

export function getOrderBalance(order: DeskSaleOrder): number {
  return Math.max(0, order.totalAmount - getOrderPaid(order));
}

export interface TaskTimingEval {
  isDone: boolean;
  isDueIn2Hours: boolean;
  isMissed: boolean;
  isMissed2Days: boolean;
  daysLate: number;
  hoursUntilDue: number;
  statusLabel: string;
}

export function evaluateTaskTiming(
  task: DeskTask,
  now: Date = new Date()
): TaskTimingEval {
  if (task.status === "done") {
    return {
      isDone: true,
      isDueIn2Hours: false,
      isMissed: false,
      isMissed2Days: false,
      daysLate: 0,
      hoursUntilDue: 0,
      statusLabel: "Done",
    };
  }

  const dueMs = new Date(task.dueAt).getTime();
  const diffMs = dueMs - now.getTime();
  const hoursUntilDue = diffMs / 3_600_000;

  if (diffMs < 0) {
    const daysLate = Math.max(1, Math.ceil(Math.abs(diffMs) / 86_400_000));
    const isMissed2Days = Math.abs(diffMs) >= 2 * 86_400_000;
    return {
      isDone: false,
      isDueIn2Hours: false,
      isMissed: true,
      isMissed2Days,
      daysLate,
      hoursUntilDue: Math.round(hoursUntilDue),
      statusLabel: `${daysLate}d overdue`,
    };
  }

  const isDueIn2Hours = hoursUntilDue <= 2;
  return {
    isDone: false,
    isDueIn2Hours,
    isMissed: false,
    isMissed2Days: false,
    daysLate: 0,
    hoursUntilDue: Math.max(0, Math.round(hoursUntilDue * 10) / 10),
    statusLabel: isDueIn2Hours
      ? `Due in ${Math.max(5, Math.round(hoursUntilDue * 60))}m`
      : task.status === "submitted"
      ? "Awaiting Approval"
      : task.status === "in_progress"
      ? "In Progress"
      : "Not Started",
  };
}

/**
 * Generates live escalation flags matching Business Desk Page 2-3:
 *  - Task due in 2 hours -> Reminder to assignee
 *  - Deadline or check-in missed -> Flag & notification; linked project at risk
 *  - Missed for 2 days -> Manager told
 *  - Three misses in a week -> Owner told
 */
export function computeLiveFlags(
  businessId: string,
  tasks: DeskTask[],
  checkIns: DailyCheckIn[],
  userNames: Map<string, string>,
  clearedFlagIds: Record<string, { reason: string; clearedAt: string }>,
  now: Date = new Date()
): EscalationFlag[] {
  const flags: EscalationFlag[] = [];
  const weekAgoMs = now.getTime() - 7 * 86_400_000;
  const missesPerUserThisWeek = new Map<string, number>();

  for (const task of tasks) {
    if (task.businessId !== businessId) continue;
    const timing = evaluateTaskTiming(task, now);
    const ownerName = userNames.get(task.ownerId) ?? "Staff";

    if (timing.isDone) continue;

    // 1. Task due in 2 hours -> Reminder to assignee
    if (timing.isDueIn2Hours) {
      const id = `flag-2h-${task.id}`;
      const cleared = clearedFlagIds[id];
      flags.push({
        id,
        businessId,
        taskId: task.id,
        projectId: task.projectId,
        userId: task.ownerId,
        kind: "due_soon_2h",
        severity: "amber",
        audience: "assignee",
        title: `Due in under 2 hours: ${task.title}`,
        message: `Reminder for ${ownerName} — finish and attach proof before deadline.`,
        status: cleared ? "cleared" : "open",
        clearedReason: cleared?.reason,
        clearedAt: cleared?.clearedAt,
        createdAt: task.dueAt,
      });
    }

    // 2. Missed deadline -> Flag + linked project at risk
    if (timing.isMissed) {
      const id = `flag-missed-${task.id}`;
      const cleared = clearedFlagIds[id];
      if (!cleared) {
        const dueMs = new Date(task.dueAt).getTime();
        if (dueMs >= weekAgoMs) {
          missesPerUserThisWeek.set(
            task.ownerId,
            (missesPerUserThisWeek.get(task.ownerId) ?? 0) + 1
          );
        }
      }
      flags.push({
        id,
        businessId,
        taskId: task.id,
        projectId: task.projectId,
        userId: task.ownerId,
        kind: "deadline_missed",
        severity: "red",
        audience: "assignee",
        title: `Deadline missed (${timing.daysLate}d): ${task.title}`,
        message: `${ownerName} missed this deadline. Linked project is marked At Risk until completed or rescheduled with a reason.`,
        status: cleared ? "cleared" : "open",
        clearedReason: cleared?.reason,
        clearedAt: cleared?.clearedAt,
        createdAt: task.dueAt,
      });
    }

    // 3. Missed for 2 days -> Manager told
    if (timing.isMissed2Days) {
      const id = `flag-2d-${task.id}`;
      const cleared = clearedFlagIds[id];
      flags.push({
        id,
        businessId,
        taskId: task.id,
        projectId: task.projectId,
        userId: task.ownerId,
        kind: "missed_2_days",
        severity: "red",
        audience: "manager",
        title: `Manager alert (2+ days late): ${task.title}`,
        message: `${ownerName} is ${timing.daysLate} days overdue. Manager must step in, reassign, or reschedule with a reason.`,
        status: cleared ? "cleared" : "open",
        clearedReason: cleared?.reason,
        clearedAt: cleared?.clearedAt,
        createdAt: task.dueAt,
      });
    }
  }

  // Count missed check-ins this week too (check-in where user didn't meet goal)
  for (const ci of checkIns) {
    if (ci.businessId !== businessId) continue;
    const ciMs = new Date(ci.createdAt).getTime();
    if (!ci.metTodayGoal && ciMs >= weekAgoMs) {
      missesPerUserThisWeek.set(
        ci.userId,
        (missesPerUserThisWeek.get(ci.userId) ?? 0) + 1
      );
    }
  }

  // 4. Three misses in a week -> Owner told
  for (const [userId, count] of missesPerUserThisWeek.entries()) {
    if (count >= 3) {
      const ownerName = userNames.get(userId) ?? "Team Member";
      const id = `flag-3wk-${businessId}-${userId}`;
      const cleared = clearedFlagIds[id];
      flags.push({
        id,
        businessId,
        userId,
        kind: "three_misses_week",
        severity: "red",
        audience: "owner",
        title: `Owner alert: ${ownerName} has ${count} misses this week`,
        message: `Triggered by 3+ missed deadlines or unmet daily check-ins within 7 days. Review workload or coach directly.`,
        status: cleared ? "cleared" : "open",
        clearedReason: cleared?.reason,
        clearedAt: cleared?.clearedAt,
        createdAt: now.toISOString(),
      });
    }
  }

  return flags.sort((a, b) => {
    if (a.status !== b.status) return a.status === "open" ? -1 : 1;
    if (a.severity !== b.severity) return a.severity === "red" ? -1 : 1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}

export function computeProjectStatus(
  project: Project,
  tasks: DeskTask[],
  now: Date = new Date()
): { status: ProjectStatus; overdueCount: number; doneCount: number; total: number; pct: number } {
  const pTasks = tasks.filter((t) => t.projectId === project.id);
  const total = pTasks.length;
  const doneCount = pTasks.filter((t) => t.status === "done").length;
  const overdueCount = pTasks.filter((t) => evaluateTaskTiming(t, now).isMissed).length;
  const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;

  let status: ProjectStatus = "on_track";
  if (total > 0 && doneCount === total) status = "completed";
  else if (overdueCount >= 2) status = "off_track";
  else if (overdueCount === 1) status = "at_risk";

  return { status, overdueCount, doneCount, total, pct };
}
