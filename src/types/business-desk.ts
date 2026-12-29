// ============================================================================
// BUSINESS DESK (by The Refinery) — Complete V1 + V2 + V3 Domain Types
// Aligned 1-to-1 with the 4-page Business Desk Developer Blueprint
// ============================================================================

export type IndustryKey = "general" | "fashion" | "restaurant" | "salon";

export type BaseRoleType =
  | "owner"
  | "manager"
  | "sales"
  | "stock"
  | "production"
  | "creative"
  | "platform_admin"
  | "consultant";

export type TaskStatus = "not_started" | "in_progress" | "done" | "submitted";
export type TaskRepeat = "none" | "daily" | "weekly" | "monthly";
export type ProjectStatus = "on_track" | "at_risk" | "off_track" | "completed";
export type FlagKind =
  | "due_soon_2h"
  | "deadline_missed"
  | "checkin_missed"
  | "missed_2_days"
  | "three_misses_week";
export type FlagSeverity = "amber" | "red";
export type FlagAudience = "assignee" | "manager" | "owner";

export interface CustomRole {
  id: string;
  businessId: string;
  key: BaseRoleType;
  name: string;
  description: string;
  isSystem: boolean;
}

export interface WorkflowStage {
  id: string;
  label: string;
  order: number;
}

export interface Business {
  id: string;
  name: string;
  slug: string;
  industry: IndustryKey;
  currency: string;
  monthlySalesTarget: number;
  staffCanSeeMoney: boolean;
  consultantAccessGranted: boolean;
  consultantName?: string;
  workflowStages: WorkflowStage[];
  subscriptionTier: "free" | "growth" | "enterprise";
  ndpaConsentAt: string;
  createdAt: string;
}

export interface DeskUser {
  id: string;
  fullName: string;
  emailOrPhone: string;
  avatarInitials: string;
  isPlatformAdmin?: boolean;
  isConsultant?: boolean;
  createdAt: string;
}

export interface Membership {
  id: string;
  businessId: string;
  userId: string;
  roleIds: string[];
  status: "active" | "invited" | "removed";
  invitedBy?: string;
  inviteToken?: string;
  inviteAcceptedAt?: string;
  removedAt?: string;
  createdAt: string;
}

export interface DeskInvite {
  id: string;
  businessId: string;
  fullName: string;
  emailOrPhone: string;
  roleIds: string[];
  token: string;
  status: "pending" | "accepted" | "revoked";
  invitedBy: string;
  createdAt: string;
}

export interface Goal {
  id: string;
  businessId: string;
  title: string;
  description: string;
  periodDays: number;
  startDate: string;
  targetDate: string;
  targetAmount?: number;
}

export interface Project {
  id: string;
  businessId: string;
  goalId: string;
  title: string;
  description: string;
  phase: string;
  dueDate: string;
}

export interface DeskTask {
  id: string;
  businessId: string;
  projectId?: string;
  title: string;
  description?: string;
  ownerId: string;
  assignedById: string;
  dueAt: string;
  status: TaskStatus;
  repeat: TaskRepeat;
  sopGuide?: string;
  proofNote?: string;
  proofUrl?: string;
  completedAt?: string;
  rescheduleReason?: string;
  rescheduledBy?: string;
  rescheduledAt?: string;
  requiresApproval?: boolean;
  approvedBy?: string;
  createdAt: string;
}

export interface DailyCheckIn {
  id: string;
  businessId: string;
  userId: string;
  checkInDate: string;
  fulfilledResponsibilities: boolean;
  metTodayGoal: boolean;
  blockerNote: string;
  actualTasksTotal: number;
  actualTasksDone: number;
  createdAt: string;
}

export interface EscalationFlag {
  id: string;
  businessId: string;
  taskId?: string;
  projectId?: string;
  userId: string;
  kind: FlagKind;
  severity: FlagSeverity;
  audience: FlagAudience;
  title: string;
  message: string;
  status: "open" | "cleared";
  clearedReason?: string;
  clearedAt?: string;
  createdAt: string;
}

export interface PaymentEntry {
  id: string;
  amount: number;
  paidAt: string;
  method: "transfer" | "cash" | "pos" | "online";
  note?: string;
}

export interface DeskSaleOrder {
  id: string;
  businessId: string;
  customerId?: string;
  customerName: string;
  customerPhone?: string;
  description: string;
  stageId: string;
  totalAmount: number;
  payments: PaymentEntry[];
  recordedBy: string;
  createdAt: string;
}

export interface DeskExpense {
  id: string;
  businessId: string;
  category: string;
  description: string;
  amount: number;
  spentAt: string;
  isDebt?: boolean;
  recordedBy: string;
}

// ============================================================================
// VERSION 2 ENTITIES: Stock, Purchases, Customers & Follow-Ups
// ============================================================================

export interface StockItem {
  id: string;
  businessId: string;
  name: string;
  quantity: number;
  unit: string;
  reorderLevel: number;
  updatedAt: string;
}

export interface PurchaseRecord {
  id: string;
  businessId: string;
  stockItemId?: string;
  description: string;
  quantity: number;
  totalCost: number;
  receiptNote?: string;
  recordedBy: string;
  purchasedAt: string;
}

export interface CustomerRecord {
  id: string;
  businessId: string;
  fullName: string;
  phone: string;
  email?: string;
  notes?: string;
  followUpDate?: string;
  createdAt: string;
}

// ============================================================================
// VERSION 3 ENTITIES: Meetings (Groq AI Action Drafting) & Learning Library
// ============================================================================

export interface DraftMeetingAction {
  id: string;
  title: string;
  suggestedOwnerName: string;
  dueInDays: number;
  approved: boolean;
}

export interface MeetingRecord {
  id: string;
  businessId: string;
  title: string;
  notesText: string;
  draftActions: DraftMeetingAction[];
  approvedAt?: string;
  createdBy: string;
  createdAt: string;
}

export interface LessonItem {
  id: string;
  industry: IndustryKey | "all";
  category: "industry_skill" | "leadership" | "sales";
  title: string;
  summary: string;
  format: "video" | "reading";
  durationMinutes: number;
  contentUrl?: string;
  isPublished: boolean;
  createdAt: string;
}

export interface DeskAuditLog {
  id: string;
  businessId: string;
  actorId: string;
  entityType:
    | "order"
    | "payment"
    | "expense"
    | "task"
    | "flag"
    | "member"
    | "role"
    | "stock"
    | "customer"
    | "meeting"
    | "settings";
  entityId: string;
  summary: string;
  createdAt: string;
}
