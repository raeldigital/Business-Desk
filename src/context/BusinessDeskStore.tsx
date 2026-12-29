"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  SEED_BUSINESSES,
  SEED_CHECK_INS,
  SEED_CUSTOMERS,
  SEED_DESK_AUDIT_LOGS,
  SEED_DESK_EXPENSES,
  SEED_DESK_GOALS,
  SEED_DESK_ORDERS,
  SEED_DESK_PROJECTS,
  SEED_DESK_ROLES,
  SEED_DESK_TASKS,
  SEED_DESK_USERS,
  SEED_LESSONS,
  SEED_MEETINGS,
  SEED_MEMBERSHIPS,
  SEED_PURCHASES,
  SEED_STOCK_ITEMS,
} from "@/lib/business-desk-seed";
import { computeLiveFlags } from "@/lib/business-health";
import { INDUSTRY_TEMPLATES } from "@/lib/industry-templates";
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
  EscalationFlag,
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
} from "@/types/business-desk";

const STORE_KEY = "business_desk_v1_state";
const SESSION_KEY = "business_desk_v1_uid";

interface DeskState {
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
  clearedFlags: Record<string, { reason: string; clearedAt: string }>;
}

const DEFAULT_DESK_STATE: DeskState = {
  businesses: SEED_BUSINESSES,
  roles: SEED_DESK_ROLES,
  users: SEED_DESK_USERS,
  memberships: SEED_MEMBERSHIPS,
  invites: [],
  goals: SEED_DESK_GOALS,
  projects: SEED_DESK_PROJECTS,
  tasks: SEED_DESK_TASKS,
  checkIns: SEED_CHECK_INS,
  orders: SEED_DESK_ORDERS,
  expenses: SEED_DESK_EXPENSES,
  stockItems: SEED_STOCK_ITEMS,
  purchases: SEED_PURCHASES,
  customers: SEED_CUSTOMERS,
  meetings: SEED_MEETINGS,
  lessons: SEED_LESSONS,
  auditLogs: SEED_DESK_AUDIT_LOGS,
  clearedFlags: {},
};

export interface RegisterBusinessInput {
  ownerName: string;
  emailOrPhone: string;
  businessName: string;
  industry: IndustryKey;
  currency: string;
  monthlySalesTarget: number;
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  ownerId: string;
  projectId?: string;
  dueAt: string;
  repeat: TaskRepeat;
  sopGuide?: string;
  requiresApproval?: boolean;
}

export interface SubmitCheckInInput {
  fulfilledResponsibilities: boolean;
  metTodayGoal: boolean;
  blockerNote: string;
}

export interface CreateOrderInput {
  customerName: string;
  customerPhone?: string;
  description: string;
  stageId?: string;
  totalAmount: number;
  initialPayment: number;
  method: PaymentEntry["method"];
}

export interface CreateExpenseInput {
  category: string;
  description: string;
  amount: number;
  isDebt?: boolean;
}

interface BusinessDeskContextValue extends DeskState {
  hydrated: boolean;
  currentUser: DeskUser | null;
  activeBusiness: Business | null;
  accessibleBusinesses: Business[];
  activeMembership: Membership | null;
  activeRoles: CustomRole[];
  canManage: boolean;
  isOwner: boolean;
  canSeeMoney: boolean;
  liveFlags: EscalationFlag[];

  // Auth & Multi-business switcher
  signInById: (userId: string) => void;
  signInByEmailOrPhone: (identifier: string) => { ok: boolean; error?: string };
  signOut: () => void;
  setActiveBusinessId: (businessId: string) => void;

  // 4-step business onboarding
  registerBusiness4Step: (input: RegisterBusinessInput) => {
    user: DeskUser;
    business: Business;
  };

  // Staff invites, roles & offboarding
  inviteWorker: (fullName: string, emailOrPhone: string, roleIds: string[]) => DeskInvite;
  acceptInviteDemo: (token: string) => { ok: boolean; error?: string };
  removeWorker: (userId: string, reassignOpenTasksToUserId?: string) => void;
  updateMemberRoles: (membershipId: string, roleIds: string[]) => void;
  createCustomRole: (name: string, key: BaseRoleType, description: string) => void;
  renameRole: (roleId: string, newName: string) => void;

  // Settings / Privacy toggles
  updateBusinessSettings: (
    patch: Partial<
      Pick<
        Business,
        "monthlySalesTarget" | "staffCanSeeMoney" | "consultantAccessGranted" | "currency" | "name"
      >
    >
  ) => void;

  // Tasks & Escalation flags
  createTask: (input: CreateTaskInput) => void;
  updateTaskStatus: (taskId: string, status: TaskStatus, proofNote?: string, proofUrl?: string) => void;
  rescheduleTaskWithReason: (taskId: string, newDueAt: string, reason: string) => void;
  reassignTask: (taskId: string, newOwnerId: string) => void;
  approveTask: (taskId: string) => void;

  // Daily Check-In
  submitDailyCheckIn: (input: SubmitCheckInInput) => void;

  // Orders, Payments & Expenses
  createOrder: (input: CreateOrderInput) => void;
  updateOrderStage: (orderId: string, stageId: string) => void;
  addOrderPayment: (orderId: string, amount: number, method: PaymentEntry["method"], note?: string) => void;
  createExpense: (input: CreateExpenseInput) => void;

  // Goals & Projects
  createGoal: (title: string, description: string, periodDays: number, targetAmount?: number) => void;
  createProject: (goalId: string, title: string, description: string, phase: string, dueDate: string) => void;

  // V2: Stock, Purchases & Customers
  createStockItem: (name: string, quantity: number, unit: string, reorderLevel: number) => void;
  adjustStockQuantity: (stockItemId: string, delta: number, reason: string) => void;
  recordPurchase: (description: string, quantity: number, totalCost: number, stockItemId?: string, receiptNote?: string) => void;
  createCustomer: (fullName: string, phone: string, notes?: string, followUpDate?: string) => void;
  updateCustomerFollowUp: (customerId: string, followUpDate: string) => void;

  // V3: Meetings (Groq AI), Lessons & Platform Admin Subscriptions
  saveMeetingWithDrafts: (title: string, notesText: string, drafts: Omit<DraftMeetingAction, "id" | "approved">[]) => void;
  approveMeetingActionToTask: (meetingId: string, draftId: string, ownerId: string) => void;
  publishLesson: (title: string, summary: string, category: LessonItem["category"], industry: LessonItem["industry"], format: LessonItem["format"], durationMinutes: number) => void;
  updateSubscriptionTier: (businessId: string, tier: Business["subscriptionTier"]) => void;

  resetDemoState: () => void;
}

const BusinessDeskContext = createContext<BusinessDeskContextValue | null>(null);

const uid = (p: string) => `${p}-${Math.random().toString(36).slice(2, 9)}`;

function initialsOf(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .map((s) => s[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "BD"
  );
}

export function BusinessDeskProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<DeskState>(DEFAULT_DESK_STATE);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [activeBusinessId, setActiveBusinessIdState] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<DeskState>;
        if (parsed && Array.isArray(parsed.businesses)) {
          setState({
            ...DEFAULT_DESK_STATE,
            ...parsed,
            stockItems: parsed.stockItems ?? SEED_STOCK_ITEMS,
            purchases: parsed.purchases ?? SEED_PURCHASES,
            customers: parsed.customers ?? SEED_CUSTOMERS,
            meetings: parsed.meetings ?? SEED_MEETINGS,
            lessons: parsed.lessons ?? SEED_LESSONS,
          });
        }
      }
      const savedUid = window.localStorage.getItem(SESSION_KEY);
      if (savedUid) setCurrentUserId(savedUid);
    } catch {
      // Fallback to seeded demo state
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }, [state, hydrated]);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === currentUserId) ?? null,
    [state.users, currentUserId]
  );

  // Strictly enforce multi-tenant & owner-granted consultant access!
  const accessibleBusinesses = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.isPlatformAdmin) return state.businesses;
    const memberBizIds = new Set(
      state.memberships
        .filter((m) => m.userId === currentUser.id && m.status === "active")
        .map((m) => m.businessId)
    );
    return state.businesses.filter(
      (b) =>
        memberBizIds.has(b.id) ||
        (currentUser.isConsultant && b.consultantAccessGranted)
    );
  }, [currentUser, state.businesses, state.memberships]);

  const activeBusiness = useMemo(() => {
    if (!accessibleBusinesses.length) return null;
    if (activeBusinessId) {
      const match = accessibleBusinesses.find((b) => b.id === activeBusinessId);
      if (match) return match;
    }
    return accessibleBusinesses[0];
  }, [accessibleBusinesses, activeBusinessId]);

  const activeMembership = useMemo(() => {
    if (!currentUser || !activeBusiness) return null;
    return (
      state.memberships.find(
        (m) =>
          m.userId === currentUser.id &&
          m.businessId === activeBusiness.id &&
          m.status === "active"
      ) ?? null
    );
  }, [currentUser, activeBusiness, state.memberships]);

  const activeRoles = useMemo(() => {
    if (!activeMembership) return [];
    return state.roles.filter((r) => activeMembership.roleIds.includes(r.id));
  }, [activeMembership, state.roles]);

  const isOwner = useMemo(
    () =>
      Boolean(
        currentUser?.isPlatformAdmin ||
          activeRoles.some((r) => r.key === "owner")
      ),
    [currentUser, activeRoles]
  );

  const canManage = useMemo(
    () =>
      Boolean(
        isOwner ||
          activeRoles.some((r) => r.key === "manager") ||
          (currentUser?.isConsultant && activeBusiness?.consultantAccessGranted)
      ),
    [isOwner, activeRoles, currentUser, activeBusiness]
  );

  // Blueprint Rule: "Staff see money totals only if the owner allows it."
  const canSeeMoney = useMemo(() => {
    if (!activeBusiness) return false;
    if (isOwner) return true;
    if (activeRoles.some((r) => r.key === "manager" || r.key === "sales")) return true;
    return activeBusiness.staffCanSeeMoney;
  }, [activeBusiness, isOwner, activeRoles]);

  const userNameMap = useMemo(
    () => new Map(state.users.map((u) => [u.id, u.fullName])),
    [state.users]
  );

  const liveFlags = useMemo(() => {
    if (!activeBusiness) return [];
    return computeLiveFlags(
      activeBusiness.id,
      state.tasks,
      state.checkIns,
      userNameMap,
      state.clearedFlags
    );
  }, [activeBusiness, state.tasks, state.checkIns, userNameMap, state.clearedFlags]);

  const appendLog = useCallback(
    (
      businessId: string,
      entityType: DeskAuditLog["entityType"],
      entityId: string,
      summary: string
    ): DeskAuditLog => ({
      id: uid("aud"),
      businessId,
      actorId: currentUser?.id ?? "system",
      entityType,
      entityId,
      summary,
      createdAt: new Date().toISOString(),
    }),
    [currentUser]
  );

  const persistSession = (uidVal: string | null) => {
    setCurrentUserId(uidVal);
    if (typeof window !== "undefined") {
      if (uidVal) {
        window.localStorage.setItem(SESSION_KEY, uidVal);
      } else {
        window.localStorage.removeItem(SESSION_KEY);
      }
    }
  };

  const signInById = useCallback((userId: string) => {
    persistSession(userId);
    setActiveBusinessIdState(null);
  }, []);

  const signInByEmailOrPhone = useCallback(
    (identifier: string) => {
      const norm = identifier.trim().toLowerCase();
      const found = state.users.find(
        (u) => u.emailOrPhone.toLowerCase() === norm
      );
      if (!found) {
        return {
          ok: false,
          error: "No account found. Create a new Business account or choose a demo login.",
        };
      }
      // Verify they have at least one active membership or are platform admin
      const hasAccess =
        found.isPlatformAdmin ||
        found.isConsultant ||
        state.memberships.some(
          (m) => m.userId === found.id && m.status === "active"
        );
      if (!hasAccess) {
        return {
          ok: false,
          error: "Access for this account has been revoked by the business owner.",
        };
      }
      persistSession(found.id);
      setActiveBusinessIdState(null);
      return { ok: true };
    },
    [state.users, state.memberships]
  );

  const signOut = useCallback(() => {
    persistSession(null);
    setActiveBusinessIdState(null);
  }, []);

  const setActiveBusinessId = useCallback((businessId: string) => {
    setActiveBusinessIdState(businessId);
  }, []);

  const registerBusiness4Step = useCallback((input: RegisterBusinessInput) => {
    const template = INDUSTRY_TEMPLATES[input.industry];
    const nowIso = new Date().toISOString();
    const bizId = uid("biz");
    const userId = uid("u");

    const newBiz: Business = {
      id: bizId,
      name: input.businessName.trim(),
      slug: input.businessName.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      industry: input.industry,
      currency: input.currency || template.defaultCurrency,
      monthlySalesTarget: Math.max(0, input.monthlySalesTarget),
      staffCanSeeMoney: false,
      consultantAccessGranted: false,
      workflowStages: template.workflowStages,
      subscriptionTier: "free",
      ndpaConsentAt: nowIso,
      createdAt: nowIso,
    };

    const newUser: DeskUser = {
      id: userId,
      fullName: input.ownerName.trim(),
      emailOrPhone: input.emailOrPhone.trim().toLowerCase(),
      avatarInitials: initialsOf(input.ownerName),
      createdAt: nowIso,
    };

    const newRoles: CustomRole[] = template.defaultRoles.map((r) => ({
      id: uid(`role-${r.key}`),
      businessId: bizId,
      key: r.key,
      name: r.name,
      description: r.description,
      isSystem: true,
    }));

    const ownerRole = newRoles.find((r) => r.key === "owner")!;
    const newMembership: Membership = {
      id: uid("mem"),
      businessId: bizId,
      userId,
      roleIds: [ownerRole.id],
      status: "active",
      createdAt: nowIso,
    };

    const starterGoalId = uid("goal");
    const starterGoal: Goal = {
      id: starterGoalId,
      businessId: bizId,
      title: `90-Day ${template.label} Growth Goal`,
      description: `Reach ${input.currency} ${input.monthlySalesTarget.toLocaleString()} / month consistently.`,
      periodDays: 90,
      startDate: nowIso.slice(0, 10),
      targetDate: new Date(Date.now() + 90 * 86_400_000).toISOString().slice(0, 10),
      targetAmount: input.monthlySalesTarget,
    };

    const starterProjectId = uid("proj");
    const starterProject: Project = {
      id: starterProjectId,
      businessId: bizId,
      goalId: starterGoalId,
      title: `${template.label} First-30-Days Execution`,
      description: `Auto-loaded workflow: ${template.tagline}`,
      phase: "Phase 1 · Launch",
      dueDate: new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10),
    };

    const sampleTasks: DeskTask[] = template.sampleTasks.map((st) => ({
      id: uid("t"),
      businessId: bizId,
      projectId: starterProjectId,
      title: st.title,
      ownerId: userId,
      assignedById: userId,
      dueAt: new Date(Date.now() + st.dueOffsetHours * 3_600_000).toISOString(),
      status: "not_started",
      repeat: st.repeat,
      sopGuide: st.sopGuide,
      requiresApproval: st.requiresApproval,
      createdAt: nowIso,
    }));

    setState((prev) => ({
      ...prev,
      businesses: [newBiz, ...prev.businesses],
      users: [...prev.users, newUser],
      roles: [...prev.roles, ...newRoles],
      memberships: [...prev.memberships, newMembership],
      goals: [starterGoal, ...prev.goals],
      projects: [starterProject, ...prev.projects],
      tasks: [...sampleTasks, ...prev.tasks],
      auditLogs: [
        {
          id: uid("aud"),
          businessId: bizId,
          actorId: userId,
          entityType: "settings",
          entityId: bizId,
          summary: `${newUser.fullName} onboarded ${newBiz.name} (${template.label}) with NDPA 2023 consent.`,
          createdAt: nowIso,
        },
        ...prev.auditLogs,
      ],
    }));

    persistSession(userId);
    setActiveBusinessIdState(bizId);
    return { user: newUser, business: newBiz };
  }, []);

  const inviteWorker = useCallback(
    (fullName: string, emailOrPhone: string, roleIds: string[]): DeskInvite => {
      const bizId = activeBusiness?.id ?? "";
      const token = Math.random().toString(36).slice(2, 10).toUpperCase();
      const inv: DeskInvite = {
        id: uid("inv"),
        businessId: bizId,
        fullName: fullName.trim(),
        emailOrPhone: emailOrPhone.trim().toLowerCase(),
        roleIds,
        token,
        status: "pending",
        invitedBy: currentUser?.id ?? "",
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        invites: [inv, ...prev.invites],
        auditLogs: [
          appendLog(bizId, "member", inv.id, `Invited ${inv.fullName} (${inv.emailOrPhone}) — code ${token}`),
          ...prev.auditLogs,
        ],
      }));
      return inv;
    },
    [activeBusiness, currentUser, appendLog]
  );

  const acceptInviteDemo = useCallback(
    (token: string) => {
      const inv = state.invites.find(
        (i) => i.token.toUpperCase() === token.trim().toUpperCase() && i.status === "pending"
      );
      if (!inv) return { ok: false, error: "Invite link/code not found or already used." };

      const nowIso = new Date().toISOString();
      const existingUser = state.users.find(
        (u) => u.emailOrPhone.toLowerCase() === inv.emailOrPhone.toLowerCase()
      );
      const userId = existingUser?.id ?? uid("u");

      setState((prev) => {
        const nextUsers = existingUser
          ? prev.users
          : [
              ...prev.users,
              {
                id: userId,
                fullName: inv.fullName,
                emailOrPhone: inv.emailOrPhone,
                avatarInitials: initialsOf(inv.fullName),
                createdAt: nowIso,
              },
            ];
        const newMem: Membership = {
          id: uid("mem"),
          businessId: inv.businessId,
          userId,
          roleIds: inv.roleIds,
          status: "active",
          invitedBy: inv.invitedBy,
          inviteAcceptedAt: nowIso,
          createdAt: nowIso,
        };
        return {
          ...prev,
          users: nextUsers,
          memberships: [...prev.memberships, newMem],
          invites: prev.invites.map((i) =>
            i.id === inv.id ? { ...i, status: "accepted" } : i
          ),
          auditLogs: [
            appendLog(inv.businessId, "member", userId, `${inv.fullName} accepted invite and joined workspace.`),
            ...prev.auditLogs,
          ],
        };
      });

      persistSession(userId);
      setActiveBusinessIdState(inv.businessId);
      return { ok: true };
    },
    [state.invites, state.users, appendLog]
  );

  const removeWorker = useCallback(
    (userId: string, reassignOpenTasksToUserId?: string) => {
      if (!activeBusiness) return;
      const targetName = userNameMap.get(userId) ?? "Worker";
      const nowIso = new Date().toISOString();

      setState((prev) => {
        const nextMemberships = prev.memberships.map((m) =>
          m.businessId === activeBusiness.id && m.userId === userId
            ? { ...m, status: "removed" as const, removedAt: nowIso }
            : m
        );
        const nextTasks = reassignOpenTasksToUserId
          ? prev.tasks.map((t) =>
              t.businessId === activeBusiness.id &&
              t.ownerId === userId &&
              t.status !== "done"
                ? { ...t, ownerId: reassignOpenTasksToUserId }
                : t
            )
          : prev.tasks;

        const targetToName = reassignOpenTasksToUserId
          ? userNameMap.get(reassignOpenTasksToUserId) ?? "manager"
          : null;

        return {
          ...prev,
          memberships: nextMemberships,
          tasks: nextTasks,
          auditLogs: [
            appendLog(
              activeBusiness.id,
              "member",
              userId,
              `Removed ${targetName} (access revoked, history kept)${
                targetToName ? `; open tasks reassigned to ${targetToName}` : ""
              }.`
            ),
            ...prev.auditLogs,
          ],
        };
      });
    },
    [activeBusiness, userNameMap, appendLog]
  );

  const updateMemberRoles = useCallback(
    (membershipId: string, roleIds: string[]) => {
      if (!activeBusiness) return;
      setState((prev) => ({
        ...prev,
        memberships: prev.memberships.map((m) =>
          m.id === membershipId ? { ...m, roleIds } : m
        ),
        auditLogs: [
          appendLog(activeBusiness.id, "role", membershipId, `Updated member role assignments.`),
          ...prev.auditLogs,
        ],
      }));
    },
    [activeBusiness, appendLog]
  );

  const createCustomRole = useCallback(
    (name: string, key: BaseRoleType, description: string) => {
      if (!activeBusiness || !name.trim()) return;
      const role: CustomRole = {
        id: uid("role"),
        businessId: activeBusiness.id,
        key,
        name: name.trim(),
        description: description.trim(),
        isSystem: false,
      };
      setState((prev) => ({
        ...prev,
        roles: [...prev.roles, role],
        auditLogs: [
          appendLog(activeBusiness.id, "role", role.id, `Created custom role "${role.name}".`),
          ...prev.auditLogs,
        ],
      }));
    },
    [activeBusiness, appendLog]
  );

  const renameRole = useCallback(
    (roleId: string, newName: string) => {
      if (!activeBusiness || !newName.trim()) return;
      setState((prev) => ({
        ...prev,
        roles: prev.roles.map((r) =>
          r.id === roleId ? { ...r, name: newName.trim() } : r
        ),
        auditLogs: [
          appendLog(activeBusiness.id, "role", roleId, `Renamed role to "${newName.trim()}".`),
          ...prev.auditLogs,
        ],
      }));
    },
    [activeBusiness, appendLog]
  );

  const updateBusinessSettings = useCallback(
    (
      patch: Partial<
        Pick<
          Business,
          "monthlySalesTarget" | "staffCanSeeMoney" | "consultantAccessGranted" | "currency" | "name"
        >
      >
    ) => {
      if (!activeBusiness) return;
      setState((prev) => ({
        ...prev,
        businesses: prev.businesses.map((b) =>
          b.id === activeBusiness.id ? { ...b, ...patch } : b
        ),
        auditLogs: [
          appendLog(
            activeBusiness.id,
            "settings",
            activeBusiness.id,
            `Updated business settings (${Object.keys(patch).join(", ")}).`
          ),
          ...prev.auditLogs,
        ],
      }));
    },
    [activeBusiness, appendLog]
  );

  const createTask = useCallback(
    (input: CreateTaskInput) => {
      if (!activeBusiness || !currentUser) return;
      const newTask: DeskTask = {
        id: uid("t"),
        businessId: activeBusiness.id,
        projectId: input.projectId,
        title: input.title.trim(),
        description: input.description?.trim(),
        ownerId: input.ownerId,
        assignedById: currentUser.id,
        dueAt: input.dueAt,
        status: "not_started",
        repeat: input.repeat,
        sopGuide: input.sopGuide?.trim(),
        requiresApproval: input.requiresApproval,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        tasks: [newTask, ...prev.tasks],
        auditLogs: [
          appendLog(
            activeBusiness.id,
            "task",
            newTask.id,
            `Assigned "${newTask.title}" to ${userNameMap.get(newTask.ownerId) ?? "staff"}.`
          ),
          ...prev.auditLogs,
        ],
      }));
    },
    [activeBusiness, currentUser, userNameMap, appendLog]
  );

  const updateTaskStatus = useCallback(
    (taskId: string, status: TaskStatus, proofNote?: string, proofUrl?: string) => {
      if (!activeBusiness) return;
      const nowIso = new Date().toISOString();
      setState((prev) => {
        const target = prev.tasks.find((t) => t.id === taskId);
        if (!target) return prev;
        const nextTasks = prev.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                status,
                proofNote: proofNote !== undefined ? proofNote : t.proofNote,
                proofUrl: proofUrl !== undefined ? proofUrl : t.proofUrl,
                completedAt: status === "done" ? nowIso : t.completedAt,
              }
            : t
        );
        return {
          ...prev,
          tasks: nextTasks,
          auditLogs: [
            appendLog(
              activeBusiness.id,
              "task",
              taskId,
              `Marked "${target.title}" as ${status}${proofNote ? " with proof" : ""}.`
            ),
            ...prev.auditLogs,
          ],
        };
      });
    },
    [activeBusiness, appendLog]
  );

  const rescheduleTaskWithReason = useCallback(
    (taskId: string, newDueAt: string, reason: string) => {
      if (!activeBusiness || !currentUser || !reason.trim()) return;
      const nowIso = new Date().toISOString();
      setState((prev) => {
        const target = prev.tasks.find((t) => t.id === taskId);
        if (!target) return prev;
        const clearedPatch = { ...prev.clearedFlags };
        for (const prefix of ["flag-2h-", "flag-missed-", "flag-2d-"]) {
          clearedPatch[`${prefix}${taskId}`] = {
            reason: reason.trim(),
            clearedAt: nowIso,
          };
        }
        return {
          ...prev,
          tasks: prev.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  dueAt: newDueAt,
                  rescheduleReason: reason.trim(),
                  rescheduledBy: currentUser.id,
                  rescheduledAt: nowIso,
                }
              : t
          ),
          clearedFlags: clearedPatch,
          auditLogs: [
            appendLog(
              activeBusiness.id,
              "flag",
              taskId,
              `Rescheduled "${target.title}" and cleared flag. Reason: "${reason.trim()}"`
            ),
            ...prev.auditLogs,
          ],
        };
      });
    },
    [activeBusiness, currentUser, appendLog]
  );

  const reassignTask = useCallback(
    (taskId: string, newOwnerId: string) => {
      if (!activeBusiness) return;
      setState((prev) => {
        const target = prev.tasks.find((t) => t.id === taskId);
        if (!target) return prev;
        return {
          ...prev,
          tasks: prev.tasks.map((t) =>
            t.id === taskId ? { ...t, ownerId: newOwnerId } : t
          ),
          auditLogs: [
            appendLog(
              activeBusiness.id,
              "task",
              taskId,
              `Reassigned "${target.title}" to ${userNameMap.get(newOwnerId) ?? "member"}.`
            ),
            ...prev.auditLogs,
          ],
        };
      });
    },
    [activeBusiness, userNameMap, appendLog]
  );

  const approveTask = useCallback(
    (taskId: string) => {
      if (!activeBusiness || !currentUser) return;
      const nowIso = new Date().toISOString();
      setState((prev) => {
        const target = prev.tasks.find((t) => t.id === taskId);
        if (!target) return prev;
        return {
          ...prev,
          tasks: prev.tasks.map((t) =>
            t.id === taskId
              ? { ...t, status: "done", approvedBy: currentUser.id, completedAt: nowIso }
              : t
          ),
          auditLogs: [
            appendLog(
              activeBusiness.id,
              "task",
              taskId,
              `Approved submitted work "${target.title}".`
            ),
            ...prev.auditLogs,
          ],
        };
      });
    },
    [activeBusiness, currentUser, appendLog]
  );

  const submitDailyCheckIn = useCallback(
    (input: SubmitCheckInInput) => {
      if (!activeBusiness || !currentUser) return;
      const today = new Date().toISOString().slice(0, 10);
      const myBizTasks = state.tasks.filter(
        (t) => t.businessId === activeBusiness.id && t.ownerId === currentUser.id
      );
      const actualTasksTotal = myBizTasks.length;
      const actualTasksDone = myBizTasks.filter((t) => t.status === "done").length;

      const ci: DailyCheckIn = {
        id: uid("ci"),
        businessId: activeBusiness.id,
        userId: currentUser.id,
        checkInDate: today,
        fulfilledResponsibilities: input.fulfilledResponsibilities,
        metTodayGoal: input.metTodayGoal,
        blockerNote: input.blockerNote.trim(),
        actualTasksTotal,
        actualTasksDone,
        createdAt: new Date().toISOString(),
      };

      setState((prev) => ({
        ...prev,
        checkIns: [
          ci,
          ...prev.checkIns.filter(
            (x) =>
              !(
                x.businessId === activeBusiness.id &&
                x.userId === currentUser.id &&
                x.checkInDate === today
              )
          ),
        ],
        auditLogs: [
          appendLog(
            activeBusiness.id,
            "task",
            ci.id,
            `${currentUser.fullName} submitted closing check-in (Actual: ${actualTasksDone}/${actualTasksTotal} tasks done).`
          ),
          ...prev.auditLogs,
        ],
      }));
    },
    [activeBusiness, currentUser, state.tasks, appendLog]
  );

  const createOrder = useCallback(
    (input: CreateOrderInput) => {
      if (!activeBusiness || !currentUser) return;
      const nowIso = new Date().toISOString();
      const firstStage =
        input.stageId || activeBusiness.workflowStages[0]?.id || "order";
      const orderId = uid("ord");
      const payments: PaymentEntry[] =
        input.initialPayment > 0
          ? [
              {
                id: uid("pay"),
                amount: Math.min(input.totalAmount, input.initialPayment),
                paidAt: nowIso,
                method: input.method,
              },
            ]
          : [];
      const order: DeskSaleOrder = {
        id: orderId,
        businessId: activeBusiness.id,
        customerName: input.customerName.trim(),
        customerPhone: input.customerPhone?.trim(),
        description: input.description.trim(),
        stageId: firstStage,
        totalAmount: input.totalAmount,
        payments,
        recordedBy: currentUser.id,
        createdAt: nowIso,
      };
      setState((prev) => ({
        ...prev,
        orders: [order, ...prev.orders],
        auditLogs: [
          appendLog(
            activeBusiness.id,
            "order",
            orderId,
            `Recorded order for ${order.customerName} (${activeBusiness.currency} ${order.totalAmount.toLocaleString()}).`
          ),
          ...prev.auditLogs,
        ],
      }));
    },
    [activeBusiness, currentUser, appendLog]
  );

  const updateOrderStage = useCallback(
    (orderId: string, stageId: string) => {
      if (!activeBusiness) return;
      setState((prev) => {
        const ord = prev.orders.find((o) => o.id === orderId);
        if (!ord) return prev;
        return {
          ...prev,
          orders: prev.orders.map((o) =>
            o.id === orderId ? { ...o, stageId } : o
          ),
          auditLogs: [
            appendLog(
              activeBusiness.id,
              "order",
              orderId,
              `Moved ${ord.customerName}'s order to stage "${stageId}".`
            ),
            ...prev.auditLogs,
          ],
        };
      });
    },
    [activeBusiness, appendLog]
  );

  const addOrderPayment = useCallback(
    (orderId: string, amount: number, method: PaymentEntry["method"], note?: string) => {
      if (!activeBusiness || amount <= 0) return;
      const pay: PaymentEntry = {
        id: uid("pay"),
        amount,
        paidAt: new Date().toISOString(),
        method,
        note,
      };
      setState((prev) => {
        const ord = prev.orders.find((o) => o.id === orderId);
        if (!ord) return prev;
        return {
          ...prev,
          orders: prev.orders.map((o) =>
            o.id === orderId ? { ...o, payments: [...o.payments, pay] } : o
          ),
          auditLogs: [
            appendLog(
              activeBusiness.id,
              "payment",
              pay.id,
              `Logged ${method.toUpperCase()} payment of ${activeBusiness.currency} ${amount.toLocaleString()} for ${ord.customerName}.`
            ),
            ...prev.auditLogs,
          ],
        };
      });
    },
    [activeBusiness, appendLog]
  );

  const createExpense = useCallback(
    (input: CreateExpenseInput) => {
      if (!activeBusiness || !currentUser || input.amount <= 0) return;
      const exp: DeskExpense = {
        id: uid("exp"),
        businessId: activeBusiness.id,
        category: input.category,
        description: input.description.trim(),
        amount: input.amount,
        isDebt: Boolean(input.isDebt),
        spentAt: new Date().toISOString(),
        recordedBy: currentUser.id,
      };
      setState((prev) => ({
        ...prev,
        expenses: [exp, ...prev.expenses],
        auditLogs: [
          appendLog(
            activeBusiness.id,
            "expense",
            exp.id,
            `Logged ${exp.isDebt ? "debt" : "expense"}: ${exp.description} (${activeBusiness.currency} ${exp.amount.toLocaleString()}).`
          ),
          ...prev.auditLogs,
        ],
      }));
    },
    [activeBusiness, currentUser, appendLog]
  );

  const createGoal = useCallback(
    (title: string, description: string, periodDays: number, targetAmount?: number) => {
      if (!activeBusiness || !title.trim()) return;
      const now = new Date();
      const goal: Goal = {
        id: uid("goal"),
        businessId: activeBusiness.id,
        title: title.trim(),
        description: description.trim(),
        periodDays,
        startDate: now.toISOString().slice(0, 10),
        targetDate: new Date(now.getTime() + periodDays * 86_400_000)
          .toISOString()
          .slice(0, 10),
        targetAmount,
      };
      setState((prev) => ({ ...prev, goals: [goal, ...prev.goals] }));
    },
    [activeBusiness]
  );

  const createProject = useCallback(
    (goalId: string, title: string, description: string, phase: string, dueDate: string) => {
      if (!activeBusiness || !title.trim()) return;
      const proj: Project = {
        id: uid("proj"),
        businessId: activeBusiness.id,
        goalId,
        title: title.trim(),
        description: description.trim(),
        phase: phase.trim() || "Phase 1",
        dueDate,
      };
      setState((prev) => ({ ...prev, projects: [proj, ...prev.projects] }));
    },
    [activeBusiness]
  );

  const createStockItem = useCallback(
    (name: string, quantity: number, unit: string, reorderLevel: number) => {
      if (!activeBusiness || !name.trim()) return;
      const item: StockItem = {
        id: uid("stk"),
        businessId: activeBusiness.id,
        name: name.trim(),
        quantity: Math.max(0, quantity),
        unit: unit.trim() || "pcs",
        reorderLevel: Math.max(0, reorderLevel),
        updatedAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        stockItems: [item, ...prev.stockItems],
        auditLogs: [
          appendLog(activeBusiness.id, "stock", item.id, `Added stock item "${item.name}" (${item.quantity} ${item.unit}, reorder at ${item.reorderLevel}).`),
          ...prev.auditLogs,
        ],
      }));
    },
    [activeBusiness, appendLog]
  );

  const adjustStockQuantity = useCallback(
    (stockItemId: string, delta: number, reason: string) => {
      if (!activeBusiness) return;
      const nowIso = new Date().toISOString();
      setState((prev) => {
        const target = prev.stockItems.find((s) => s.id === stockItemId);
        if (!target) return prev;
        const nextQty = Math.max(0, target.quantity + delta);
        return {
          ...prev,
          stockItems: prev.stockItems.map((s) =>
            s.id === stockItemId ? { ...s, quantity: nextQty, updatedAt: nowIso } : s
          ),
          auditLogs: [
            appendLog(activeBusiness.id, "stock", stockItemId, `Stock "${target.name}" ${delta >= 0 ? "+" : ""}${delta} → ${nextQty} ${target.unit} (${reason}).`),
            ...prev.auditLogs,
          ],
        };
      });
    },
    [activeBusiness, appendLog]
  );

  const recordPurchase = useCallback(
    (description: string, quantity: number, totalCost: number, stockItemId?: string, receiptNote?: string) => {
      if (!activeBusiness || !currentUser || !description.trim()) return;
      const nowIso = new Date().toISOString();
      const pur: PurchaseRecord = {
        id: uid("pur"),
        businessId: activeBusiness.id,
        stockItemId,
        description: description.trim(),
        quantity: Math.max(1, quantity),
        totalCost: Math.max(0, totalCost),
        receiptNote: receiptNote?.trim(),
        recordedBy: currentUser.id,
        purchasedAt: nowIso,
      };
      const exp: DeskExpense = {
        id: uid("exp"),
        businessId: activeBusiness.id,
        category: "Stock Purchase",
        description: pur.description,
        amount: pur.totalCost,
        spentAt: nowIso,
        isDebt: false,
        recordedBy: currentUser.id,
      };
      setState((prev) => ({
        ...prev,
        purchases: [pur, ...prev.purchases],
        expenses: [exp, ...prev.expenses],
        stockItems: stockItemId
          ? prev.stockItems.map((s) =>
              s.id === stockItemId
                ? { ...s, quantity: s.quantity + pur.quantity, updatedAt: nowIso }
                : s
            )
          : prev.stockItems,
        auditLogs: [
          appendLog(activeBusiness.id, "stock", pur.id, `Recorded purchase "${pur.description}" (${activeBusiness.currency} ${pur.totalCost.toLocaleString()}).`),
          ...prev.auditLogs,
        ],
      }));
    },
    [activeBusiness, currentUser, appendLog]
  );

  const createCustomer = useCallback(
    (fullName: string, phone: string, notes?: string, followUpDate?: string) => {
      if (!activeBusiness || !fullName.trim()) return;
      const cust: CustomerRecord = {
        id: uid("cust"),
        businessId: activeBusiness.id,
        fullName: fullName.trim(),
        phone: phone.trim(),
        notes: notes?.trim(),
        followUpDate: followUpDate || undefined,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        customers: [cust, ...prev.customers],
        auditLogs: [
          appendLog(activeBusiness.id, "customer", cust.id, `Added customer ${cust.fullName}.`),
          ...prev.auditLogs,
        ],
      }));
    },
    [activeBusiness, appendLog]
  );

  const updateCustomerFollowUp = useCallback(
    (customerId: string, followUpDate: string) => {
      if (!activeBusiness) return;
      setState((prev) => ({
        ...prev,
        customers: prev.customers.map((c) =>
          c.id === customerId ? { ...c, followUpDate } : c
        ),
      }));
    },
    [activeBusiness]
  );

  const saveMeetingWithDrafts = useCallback(
    (
      title: string,
      notesText: string,
      drafts: Omit<DraftMeetingAction, "id" | "approved">[]
    ) => {
      if (!activeBusiness || !currentUser) return;
      const mtg: MeetingRecord = {
        id: uid("mtg"),
        businessId: activeBusiness.id,
        title: title.trim() || "Team Meeting",
        notesText: notesText.trim(),
        draftActions: drafts.map((d) => ({ ...d, id: uid("da"), approved: false })),
        createdBy: currentUser.id,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        meetings: [mtg, ...prev.meetings],
        auditLogs: [
          appendLog(activeBusiness.id, "meeting", mtg.id, `Uploaded meeting "${mtg.title}" with ${mtg.draftActions.length} AI-drafted action points.`),
          ...prev.auditLogs,
        ],
      }));
    },
    [activeBusiness, currentUser, appendLog]
  );

  const approveMeetingActionToTask = useCallback(
    (meetingId: string, draftId: string, ownerId: string) => {
      if (!activeBusiness || !currentUser) return;
      const nowIso = new Date().toISOString();
      setState((prev) => {
        const mtg = prev.meetings.find((m) => m.id === meetingId);
        const draft = mtg?.draftActions.find((d) => d.id === draftId);
        if (!mtg || !draft || draft.approved) return prev;

        const newTask: DeskTask = {
          id: uid("t"),
          businessId: activeBusiness.id,
          title: draft.title,
          description: `Approved from meeting: ${mtg.title}`,
          ownerId,
          assignedById: currentUser.id,
          dueAt: new Date(Date.now() + draft.dueInDays * 86_400_000).toISOString(),
          status: "not_started",
          repeat: "none",
          createdAt: nowIso,
        };

        return {
          ...prev,
          tasks: [newTask, ...prev.tasks],
          meetings: prev.meetings.map((m) =>
            m.id === meetingId
              ? {
                  ...m,
                  approvedAt: nowIso,
                  draftActions: m.draftActions.map((d) =>
                    d.id === draftId ? { ...d, approved: true } : d
                  ),
                }
              : m
          ),
          auditLogs: [
            appendLog(activeBusiness.id, "meeting", newTask.id, `Approved meeting action "${draft.title}" as live task.`),
            ...prev.auditLogs,
          ],
        };
      });
    },
    [activeBusiness, currentUser, appendLog]
  );

  const publishLesson = useCallback(
    (
      title: string,
      summary: string,
      category: LessonItem["category"],
      industry: LessonItem["industry"],
      format: LessonItem["format"],
      durationMinutes: number
    ) => {
      if (!title.trim()) return;
      const les: LessonItem = {
        id: uid("les"),
        title: title.trim(),
        summary: summary.trim(),
        category,
        industry,
        format,
        durationMinutes: Math.max(1, durationMinutes),
        isPublished: true,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({ ...prev, lessons: [les, ...prev.lessons] }));
    },
    []
  );

  const updateSubscriptionTier = useCallback(
    (businessId: string, tier: Business["subscriptionTier"]) => {
      setState((prev) => ({
        ...prev,
        businesses: prev.businesses.map((b) =>
          b.id === businessId ? { ...b, subscriptionTier: tier } : b
        ),
      }));
    },
    []
  );

  const resetDemoState = useCallback(() => {
    setState(DEFAULT_DESK_STATE);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(DEFAULT_DESK_STATE));
    }
  }, []);

  const value = useMemo<BusinessDeskContextValue>(
    () => ({
      ...state,
      hydrated,
      currentUser,
      activeBusiness,
      accessibleBusinesses,
      activeMembership,
      activeRoles,
      canManage,
      isOwner,
      canSeeMoney,
      liveFlags,
      signInById,
      signInByEmailOrPhone,
      signOut,
      setActiveBusinessId,
      registerBusiness4Step,
      inviteWorker,
      acceptInviteDemo,
      removeWorker,
      updateMemberRoles,
      createCustomRole,
      renameRole,
      updateBusinessSettings,
      createTask,
      updateTaskStatus,
      rescheduleTaskWithReason,
      reassignTask,
      approveTask,
      submitDailyCheckIn,
      createOrder,
      updateOrderStage,
      addOrderPayment,
      createExpense,
      createGoal,
      createProject,
      createStockItem,
      adjustStockQuantity,
      recordPurchase,
      createCustomer,
      updateCustomerFollowUp,
      saveMeetingWithDrafts,
      approveMeetingActionToTask,
      publishLesson,
      updateSubscriptionTier,
      resetDemoState,
    }),
    [
      state,
      hydrated,
      currentUser,
      activeBusiness,
      accessibleBusinesses,
      activeMembership,
      activeRoles,
      canManage,
      isOwner,
      canSeeMoney,
      liveFlags,
      signInById,
      signInByEmailOrPhone,
      signOut,
      setActiveBusinessId,
      registerBusiness4Step,
      inviteWorker,
      acceptInviteDemo,
      removeWorker,
      updateMemberRoles,
      createCustomRole,
      renameRole,
      updateBusinessSettings,
      createTask,
      updateTaskStatus,
      rescheduleTaskWithReason,
      reassignTask,
      approveTask,
      submitDailyCheckIn,
      createOrder,
      updateOrderStage,
      addOrderPayment,
      createExpense,
      createGoal,
      createProject,
      createStockItem,
      adjustStockQuantity,
      recordPurchase,
      createCustomer,
      updateCustomerFollowUp,
      saveMeetingWithDrafts,
      approveMeetingActionToTask,
      publishLesson,
      updateSubscriptionTier,
      resetDemoState,
    ]
  );

  return (
    <BusinessDeskContext.Provider value={value}>
      {children}
    </BusinessDeskContext.Provider>
  );
}

export function useBusinessDesk() {
  const ctx = useContext(BusinessDeskContext);
  if (!ctx) {
    throw new Error("useBusinessDesk must be used inside <BusinessDeskProvider>");
  }
  return ctx;
}
