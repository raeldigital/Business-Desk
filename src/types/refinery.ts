export type RoleCode =
  | "ceo"
  | "execution_coach"
  | "execution_team"
  | "sales_lead"
  | "sales_member"
  | "cko"
  | "business_owner";

export type TaskStatus = "not_started" | "in_progress" | "delivered" | "overdue";

export type ProjectType = "target" | "action" | "hybrid";

export type RiskStatus = "on_track" | "due_soon" | "at_risk" | "completed";

export type LeadStage =
  | "new"
  | "contacted"
  | "proposal"
  | "closed_won"
  | "closed_lost";

export interface SystemSettings {
  /** Section 16 #2: Hours past due_at before raising a Red Flag (0 = immediate) */
  redFlagGraceHours: number;
  /** Section 16 #2: Hours before due_at to show an early Amber warning */
  amberWarningHours: number;
  /** Section 16 #3: Require Senior Coach/CEO approval before tasks publish to team */
  requireCeoApproval: boolean;
  /** Section 16 #4: Allow Senior Coach & Execution Coach to view client sales logs */
  coachSeesClientSales: boolean;
  /** Section 16 #6: Default multi-role behavior ('combined' | 'single_role') */
  multiRoleDefaultMode: "combined" | "single_role";
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  isInternal: boolean;
  industry: string;
  contactEmail: string;
  contactPhone?: string;
  createdAt: string;
}

export interface RoleAssignment {
  id: string;
  userId: string;
  organizationId: string;
  role: RoleCode;
  specialty?: string;
  responsibilities?: string;
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  title: string;
  primaryOrganizationId: string;
  avatarInitials: string;
}

export interface Consultation {
  id: string;
  organizationId: string;
  seniorCoachId: string;
  executionCoachId: string;
  title: string;
  scheduledAt: string;
  venue: string;
  overviewSummary: string;
  executionPlanSummary: string;
  internalCoachNotes?: string;
  status: "scheduled" | "completed" | "handed_off";
  createdAt: string;
}

export interface PeriodicGoal {
  id: string;
  organizationId: string;
  consultationId?: string;
  title: string;
  description: string;
  periodDays: number;
  startDate: string;
  targetDate: string;
  metricLabel: string;
  currency: string;
  baselineValue: number;
  targetValue: number;
  currentValue: number;
}

export interface Project {
  id: string;
  organizationId: string;
  goalId: string;
  executionCoachId: string;
  title: string;
  description: string;
  projectType: ProjectType;
  targetNumber?: number;
  currentNumber?: number;
  unitLabel?: string;
  dueDate: string;
  approvalStatus: "draft" | "pending_ceo_approval" | "approved";
  reminderNote?: string;
}

export interface TaskItem {
  id: string;
  organizationId: string;
  goalId?: string;
  projectId?: string;
  title: string;
  description?: string;
  /** Strictly ONE owner (staff member OR business owner) */
  ownerId: string;
  assignedById: string;
  assigneeGroup: "refinery_team" | "business_owner" | "sales_team" | "coach";
  specialtyTag?: string;
  roleContext?: RoleCode;
  /** Strictly ONE deadline */
  dueAt: string;
  status: TaskStatus;
  isPersonalSchedule: boolean;
  isPrivateToOwner: boolean;
  deliveredAt?: string;
  createdAt: string;
}

export interface TaskActivityLog {
  id: string;
  taskId: string;
  organizationId: string;
  actorId: string;
  action: "created" | "status_changed" | "deadline_changed" | "reassigned";
  summary: string;
  createdAt: string;
}

export interface LeadItem {
  id: string;
  organizationId: string;
  ownerId: string;
  contactName: string;
  companyName?: string;
  contactInfo: string;
  source: "referral" | "inbound" | "outbound" | "ads" | "social";
  stage: LeadStage;
  expectedValue: number;
  currency: string;
  notes?: string;
  createdAt: string;
}

export interface SaleRecord {
  id: string;
  organizationId: string;
  leadId?: string;
  recordedById: string;
  customerName: string;
  description: string;
  currency: string;
  /** Sale made */
  saleAmount: number;
  /** Payment received so far */
  amountPaid: number;
  soldAt: string;
  notes?: string;
}

export interface NotificationItem {
  id: string;
  recipientId: string;
  organizationId: string;
  projectId?: string;
  taskId?: string;
  kind: "red_flag" | "due_soon" | "handoff" | "consultation_prep" | "delivery_update";
  title: string;
  body: string;
  isRead: boolean;
  createdAt: string;
}
