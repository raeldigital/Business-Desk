import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  BaseRoleType,
  Business,
  CustomerRecord,
  CustomRole,
  DailyCheckIn,
  DeskAuditLog,
  DeskExpense,
  DeskInvite,
  DeskSaleOrder,
  DeskTask,
  DeskUser,
  DraftMeetingAction,
  Goal,
  IndustryKey,
  LessonItem,
  MeetingRecord,
  Membership,
  PaymentEntry,
  Project,
  PurchaseRecord,
  StockItem,
  TaskRepeat,
  TaskStatus,
  WorkflowStage,
} from "@/types/business-desk";
import { INDUSTRY_TEMPLATES } from "@/lib/industry-templates";

export interface WorkspaceSnapshot {
  currentUser: DeskUser | null;
  businesses: Business[];
  roles: CustomRole[];
  users: DeskUser[];
  memberships: Membership[];
  invites: DeskInvite[];
  goals: Goal[];
  projects: Project[];
  tasks: DeskTask[];
  checkIns: DailyCheckIn[];
  orders: DeskSaleOrder[];
  expenses: DeskExpense[];
  stockItems: StockItem[];
  purchases: PurchaseRecord[];
  customers: CustomerRecord[];
  meetings: MeetingRecord[];
  lessons: LessonItem[];
  auditLogs: DeskAuditLog[];
}

export const EMPTY_SNAPSHOT: WorkspaceSnapshot = {
  currentUser: null,
  businesses: [],
  roles: [],
  users: [],
  memberships: [],
  invites: [],
  goals: [],
  projects: [],
  tasks: [],
  checkIns: [],
  orders: [],
  expenses: [],
  stockItems: [],
  purchases: [],
  customers: [],
  meetings: [],
  lessons: [],
  auditLogs: [],
};

function initialsOf(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .map((p) => p[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "BD"
  );
}

// --- Clean Row Mappers (snake_case <-> camelCase) ---
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapBusiness = (r: any): Business => ({
  id: r.id,
  name: r.name,
  slug: r.slug,
  industry: r.industry as IndustryKey,
  currency: r.currency,
  monthlySalesTarget: Number(r.monthly_sales_target || 0),
  staffCanSeeMoney: Boolean(r.staff_can_see_money),
  consultantAccessGranted: Boolean(r.consultant_access_granted),
  workflowStages: (r.workflow_stages as WorkflowStage[]) || [],
  subscriptionTier: r.subscription_tier || "free",
  ndpaConsentAt: r.ndpa_consent_at || r.created_at,
  createdAt: r.created_at,
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapUser = (r: any): DeskUser => ({
  id: r.id,
  fullName: r.full_name,
  emailOrPhone: r.email_or_phone,
  avatarInitials: initialsOf(r.full_name || "U"),
  isPlatformAdmin: Boolean(r.is_platform_admin),
  isConsultant: Boolean(r.is_consultant),
  createdAt: r.created_at,
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapRole = (r: any): CustomRole => ({
  id: r.id,
  businessId: r.business_id,
  key: r.role_key as BaseRoleType,
  name: r.name,
  description: r.description || "",
  isSystem: Boolean(r.is_system),
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapMembership = (r: any): Membership => ({
  id: r.id,
  businessId: r.business_id,
  userId: r.user_id,
  roleIds: r.role_ids || [],
  status: r.status,
  invitedBy: r.invited_by || undefined,
  inviteAcceptedAt: r.invite_accepted_at || undefined,
  removedAt: r.removed_at || undefined,
  createdAt: r.created_at,
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapInvite = (r: any): DeskInvite => ({
  id: r.id,
  businessId: r.business_id,
  fullName: r.full_name,
  emailOrPhone: r.email_or_phone,
  roleIds: r.role_ids || [],
  token: r.token,
  status: r.status,
  invitedBy: r.invited_by || "",
  createdAt: r.created_at,
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapGoal = (r: any): Goal => ({
  id: r.id,
  businessId: r.business_id,
  title: r.title,
  description: r.description || "",
  periodDays: Number(r.period_days || 90),
  startDate: r.start_date,
  targetDate: r.target_date,
  targetAmount: r.target_amount ? Number(r.target_amount) : undefined,
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapProject = (r: any): Project => ({
  id: r.id,
  businessId: r.business_id,
  goalId: r.goal_id || "",
  title: r.title,
  description: r.description || "",
  phase: r.phase || "Phase 1",
  dueDate: r.due_date,
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapTask = (r: any): DeskTask => ({
  id: r.id,
  businessId: r.business_id,
  projectId: r.project_id || undefined,
  title: r.title,
  description: r.description || undefined,
  ownerId: r.owner_id,
  assignedById: r.assigned_by || r.owner_id,
  dueAt: r.due_at,
  status: r.status as TaskStatus,
  repeat: (r.repeat_rule || "none") as TaskRepeat,
  sopGuide: r.sop_guide || undefined,
  proofNote: r.proof_note || undefined,
  proofUrl: r.proof_url || undefined,
  requiresApproval: Boolean(r.requires_approval),
  approvedBy: r.approved_by || undefined,
  rescheduleReason: r.reschedule_reason || undefined,
  rescheduledBy: r.rescheduled_by || undefined,
  rescheduledAt: r.rescheduled_at || undefined,
  completedAt: r.completed_at || undefined,
  createdAt: r.created_at,
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapCheckIn = (r: any): DailyCheckIn => ({
  id: r.id,
  businessId: r.business_id,
  userId: r.user_id,
  checkInDate: r.check_in_date,
  fulfilledResponsibilities: Boolean(r.fulfilled_responsibilities),
  metTodayGoal: Boolean(r.met_today_goal),
  blockerNote: r.blocker_note || "",
  actualTasksTotal: Number(r.actual_tasks_total || 0),
  actualTasksDone: Number(r.actual_tasks_done || 0),
  createdAt: r.created_at,
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapExpense = (r: any): DeskExpense => ({
  id: r.id,
  businessId: r.business_id,
  category: r.category,
  description: r.description,
  amount: Number(r.amount || 0),
  isDebt: Boolean(r.is_debt),
  recordedBy: r.recorded_by || "",
  spentAt: r.spent_at,
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapStock = (r: any): StockItem => ({
  id: r.id,
  businessId: r.business_id,
  name: r.name,
  quantity: Number(r.quantity || 0),
  unit: r.unit || "pcs",
  reorderLevel: Number(r.reorder_level || 0),
  updatedAt: r.updated_at,
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapPurchase = (r: any): PurchaseRecord => ({
  id: r.id,
  businessId: r.business_id,
  stockItemId: r.stock_item_id || undefined,
  description: r.description,
  quantity: Number(r.quantity || 1),
  totalCost: Number(r.total_cost || 0),
  receiptNote: r.receipt_note || undefined,
  recordedBy: r.recorded_by || "",
  purchasedAt: r.purchased_at,
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapCustomer = (r: any): CustomerRecord => ({
  id: r.id,
  businessId: r.business_id,
  fullName: r.full_name,
  phone: r.phone || "",
  email: r.email || undefined,
  notes: r.notes || undefined,
  followUpDate: r.follow_up_date || undefined,
  createdAt: r.created_at,
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapMeeting = (r: any): MeetingRecord => ({
  id: r.id,
  businessId: r.business_id,
  title: r.title,
  notesText: r.notes_text || "",
  draftActions: (r.draft_actions as DraftMeetingAction[]) || [],
  approvedAt: r.approved_at || undefined,
  createdBy: r.created_by || "",
  createdAt: r.created_at,
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapLesson = (r: any): LessonItem => ({
  id: r.id,
  industry: r.industry || "all",
  category: r.category || "leadership",
  title: r.title,
  summary: r.summary || "",
  format: r.format || "video",
  durationMinutes: Number(r.duration_minutes || 10),
  contentUrl: r.content_url || undefined,
  isPublished: Boolean(r.is_published),
  createdAt: r.created_at,
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapAudit = (r: any): DeskAuditLog => ({
  id: r.id,
  businessId: r.business_id,
  actorId: r.actor_id || "",
  entityType: r.entity_type,
  entityId: r.entity_id,
  summary: r.summary,
  createdAt: r.created_at,
});

/**
 * Fetches all RLS-scoped data for the signed-in user in parallel.
 * Server-side Supabase RLS automatically filters every table to authorized businesses.
 */
export async function fetchWorkspaceSnapshot(
  sb: SupabaseClient,
  authUserId: string
): Promise<WorkspaceSnapshot> {
  const [
    userRes,
    bizRes,
    rolesRes,
    usersRes,
    memRes,
    invRes,
    goalsRes,
    projRes,
    tasksRes,
    ciRes,
    ordRes,
    payRes,
    expRes,
    stkRes,
    purRes,
    custRes,
    mtgRes,
    lesRes,
    audRes,
  ] = await Promise.all([
    sb.from("desk_users").select("*").eq("id", authUserId).maybeSingle(),
    sb.from("businesses").select("*").order("created_at", { ascending: false }),
    sb.from("business_roles").select("*").order("created_at", { ascending: true }),
    sb.from("desk_users").select("*"),
    sb.from("memberships").select("*"),
    sb.from("business_invites").select("*").order("created_at", { ascending: false }),
    sb.from("desk_goals").select("*").order("created_at", { ascending: false }),
    sb.from("desk_projects").select("*").order("created_at", { ascending: false }),
    sb.from("desk_tasks").select("*").order("due_at", { ascending: true }),
    sb.from("daily_check_ins").select("*").order("created_at", { ascending: false }),
    sb.from("desk_orders").select("*").order("created_at", { ascending: false }),
    sb.from("desk_payments").select("*").order("paid_at", { ascending: true }),
    sb.from("desk_expenses").select("*").order("spent_at", { ascending: false }),
    sb.from("stock_items").select("*").order("updated_at", { ascending: false }),
    sb.from("purchases").select("*").order("purchased_at", { ascending: false }),
    sb.from("customers").select("*").order("created_at", { ascending: false }),
    sb.from("meetings").select("*").order("created_at", { ascending: false }),
    sb.from("lessons").select("*").order("created_at", { ascending: false }),
    sb.from("desk_audit_logs").select("*").order("created_at", { ascending: false }).limit(60),
  ]);

  const paymentsByOrder = new Map<string, PaymentEntry[]>();
  for (const p of payRes.data || []) {
    const arr = paymentsByOrder.get(p.order_id) || [];
    arr.push({
      id: p.id,
      amount: Number(p.amount || 0),
      paidAt: p.paid_at,
      method: p.method,
      note: p.note || undefined,
    });
    paymentsByOrder.set(p.order_id, arr);
  }

  const orders: DeskSaleOrder[] = (ordRes.data || []).map((o) => ({
    id: o.id,
    businessId: o.business_id,
    customerId: o.customer_id || undefined,
    customerName: o.customer_name,
    customerPhone: o.customer_phone || undefined,
    description: o.description,
    stageId: o.stage_id,
    totalAmount: Number(o.total_amount || 0),
    payments: paymentsByOrder.get(o.id) || [],
    recordedBy: o.recorded_by || "",
    createdAt: o.created_at,
  }));

  return {
    currentUser: userRes.data ? mapUser(userRes.data) : null,
    businesses: (bizRes.data || []).map(mapBusiness),
    roles: (rolesRes.data || []).map(mapRole),
    users: (usersRes.data || []).map(mapUser),
    memberships: (memRes.data || []).map(mapMembership),
    invites: (invRes.data || []).map(mapInvite),
    goals: (goalsRes.data || []).map(mapGoal),
    projects: (projRes.data || []).map(mapProject),
    tasks: (tasksRes.data || []).map(mapTask),
    checkIns: (ciRes.data || []).map(mapCheckIn),
    orders,
    expenses: (expRes.data || []).map(mapExpense),
    stockItems: (stkRes.data || []).map(mapStock),
    purchases: (purRes.data || []).map(mapPurchase),
    customers: (custRes.data || []).map(mapCustomer),
    meetings: (mtgRes.data || []).map(mapMeeting),
    lessons: (lesRes.data || []).map(mapLesson),
    auditLogs: (audRes.data || []).map(mapAudit),
  };
}

export async function provisionBusinessInSupabase(
  sb: SupabaseClient,
  authUserId: string,
  input: {
    ownerName: string;
    email: string;
    businessName: string;
    industry: IndustryKey;
    currency: string;
    monthlySalesTarget: number;
  }
) {
  const tpl = INDUSTRY_TEMPLATES[input.industry];
  const slug = `${input.businessName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")}-${Math.random().toString(36).slice(2, 6)}`;

  // 1. Ensure desk_users profile exists
  await sb.from("desk_users").upsert({
    id: authUserId,
    full_name: input.ownerName.trim(),
    email_or_phone: input.email.trim().toLowerCase(),
  });

  // 2. Create Business
  const { data: biz, error: bizErr } = await sb
    .from("businesses")
    .insert({
      owner_id: authUserId,
      name: input.businessName.trim(),
      slug,
      industry: input.industry,
      currency: input.currency || tpl.defaultCurrency,
      monthly_sales_target: Math.max(0, input.monthlySalesTarget),
      workflow_stages: tpl.workflowStages,
      ndpa_consent_at: new Date().toISOString(),
    })
    .select("*")
    .single();
  if (bizErr || !biz) throw new Error(bizErr?.message || "Failed to create business");

  // 3. Create industry roles
  const { data: insertedRoles, error: roleErr } = await sb
    .from("business_roles")
    .insert(
      tpl.defaultRoles.map((r) => ({
        business_id: biz.id,
        role_key: r.key,
        name: r.name,
        description: r.description,
        is_system: true,
      }))
    )
    .select("*");
  if (roleErr) throw new Error(roleErr.message);

  const ownerRole = (insertedRoles || []).find((r) => r.role_key === "owner");

  // 4. Create active owner membership
  await sb.from("memberships").insert({
    business_id: biz.id,
    user_id: authUserId,
    role_ids: ownerRole ? [ownerRole.id] : [],
    status: "active",
  });

  // 5. Create starter 90-day Goal, Project & sample tasks
  const targetDate = new Date(Date.now() + 90 * 86_400_000).toISOString().slice(0, 10);
  const { data: goal } = await sb
    .from("desk_goals")
    .insert({
      business_id: biz.id,
      title: `90-Day ${tpl.label} Growth Goal`,
      description: `Hit ${input.currency} ${input.monthlySalesTarget.toLocaleString()} / month consistently.`,
      period_days: 90,
      target_date: targetDate,
      target_amount: input.monthlySalesTarget,
    })
    .select("id")
    .single();

  const { data: proj } = await sb
    .from("desk_projects")
    .insert({
      business_id: biz.id,
      goal_id: goal?.id || null,
      title: `${tpl.label} First-30-Days Execution`,
      description: `Workflow: ${tpl.tagline}`,
      phase: "Phase 1 · Launch",
      due_date: new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10),
    })
    .select("id")
    .single();

  if (tpl.sampleTasks.length > 0) {
    await sb.from("desk_tasks").insert(
      tpl.sampleTasks.map((st) => ({
        business_id: biz.id,
        project_id: proj?.id || null,
        title: st.title,
        owner_id: authUserId,
        assigned_by: authUserId,
        due_at: new Date(Date.now() + st.dueOffsetHours * 3_600_000).toISOString(),
        repeat_rule: st.repeat,
        sop_guide: st.sopGuide,
        requires_approval: Boolean(st.requiresApproval),
      }))
    );
  }

  return biz.id as string;
}

export async function writeAuditLog(
  sb: SupabaseClient,
  businessId: string,
  actorId: string,
  entityType: DeskAuditLog["entityType"],
  entityId: string,
  summary: string
) {
  await sb.from("desk_audit_logs").insert({
    business_id: businessId,
    actor_id: actorId,
    entity_type: entityType,
    entity_id: entityId,
    summary,
  });
}
