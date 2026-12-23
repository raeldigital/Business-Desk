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
  INITIAL_SETTINGS,
  SEED_CONSULTATIONS,
  SEED_GOALS,
  SEED_LEADS,
  SEED_NOTIFICATIONS,
  SEED_ORGANIZATIONS,
  SEED_PROJECTS,
  SEED_ROLES,
  SEED_SALES,
  SEED_TASKS,
  SEED_TASK_LOGS,
  SEED_USERS,
} from "@/lib/seed-data";
import type {
  Consultation,
  LeadItem,
  LeadStage,
  NotificationItem,
  Organization,
  PeriodicGoal,
  Project,
  ProjectType,
  RoleAssignment,
  RoleCode,
  SaleRecord,
  SystemSettings,
  TaskActivityLog,
  TaskItem,
  TaskStatus,
  UserProfile,
} from "@/types/refinery";

const STORAGE_KEY = "refinery_work_system_v1";
const SESSION_KEY = "refinery_active_user_v1";

interface PersistedState {
  settings: SystemSettings;
  organizations: Organization[];
  users: UserProfile[];
  roles: RoleAssignment[];
  consultations: Consultation[];
  goals: PeriodicGoal[];
  projects: Project[];
  tasks: TaskItem[];
  taskLogs: TaskActivityLog[];
  leads: LeadItem[];
  sales: SaleRecord[];
  notifications: NotificationItem[];
}

const DEFAULT_STATE: PersistedState = {
  settings: INITIAL_SETTINGS,
  organizations: SEED_ORGANIZATIONS,
  users: SEED_USERS,
  roles: SEED_ROLES,
  consultations: SEED_CONSULTATIONS,
  goals: SEED_GOALS,
  projects: SEED_PROJECTS,
  tasks: SEED_TASKS,
  taskLogs: SEED_TASK_LOGS,
  leads: SEED_LEADS,
  sales: SEED_SALES,
  notifications: SEED_NOTIFICATIONS,
};

export interface CreateClientAccountInput {
  fullName: string;
  email: string;
  businessName: string;
  industry: string;
  phone?: string;
}

export interface CreateConsultationInput {
  organizationId: string;
  executionCoachId: string;
  title: string;
  scheduledAt: string;
  venue: string;
  overviewSummary: string;
  executionPlanSummary: string;
  internalCoachNotes?: string;
  goalTitle?: string;
  goalMetricLabel?: string;
  goalBaseline?: number;
  goalTarget?: number;
  goalCurrency?: string;
}

export interface CreateProjectInput {
  organizationId: string;
  goalId: string;
  title: string;
  description: string;
  projectType: ProjectType;
  targetNumber?: number;
  unitLabel?: string;
  dueDate: string;
  reminderNote?: string;
}

export interface CreateTaskInput {
  organizationId: string;
  goalId?: string;
  projectId?: string;
  title: string;
  description?: string;
  ownerId: string;
  assigneeGroup: TaskItem["assigneeGroup"];
  specialtyTag?: string;
  roleContext?: RoleCode;
  dueAt: string;
  isPersonalSchedule?: boolean;
  isPrivateToOwner?: boolean;
}

export interface CreateSaleInput {
  organizationId: string;
  customerName: string;
  description: string;
  currency: string;
  saleAmount: number;
  amountPaid: number;
  leadId?: string;
  notes?: string;
}

export interface CreateLeadInput {
  organizationId: string;
  contactName: string;
  companyName?: string;
  contactInfo: string;
  source: LeadItem["source"];
  expectedValue: number;
  currency: string;
  notes?: string;
}

interface RefineryContextValue extends PersistedState {
  hydrated: boolean;
  currentUser: UserProfile | null;
  currentUserRoles: RoleAssignment[];
  /** 'all' = Combined My Day across all held roles, or a specific RoleCode */
  activeRoleFocus: RoleCode | "all";
  setActiveRoleFocus: (role: RoleCode | "all") => void;
  /** Allows CEO/Coach to inspect or log metrics directly inside a specific client's account */
  inspectedOrgId: string | "all";
  setInspectedOrgId: (orgId: string | "all") => void;

  signInByUserId: (userId: string) => void;
  signInByEmail: (email: string) => { ok: boolean; error?: string };
  registerClientAccount: (input: CreateClientAccountInput) => UserProfile;
  signOut: () => void;

  createConsultationAndPlan: (input: CreateConsultationInput) => void;
  createProject: (input: CreateProjectInput) => void;
  approveProject: (projectId: string) => void;
  updateProjectProgressCount: (projectId: string, newCount: number) => void;
  updateGoalCurrentMetric: (goalId: string, newValue: number) => void;

  createTask: (input: CreateTaskInput) => void;
  updateTaskStatus: (taskId: string, status: TaskStatus) => void;
  updateTaskOwnerOrDeadline: (
    taskId: string,
    updates: { ownerId?: string; dueAt?: string }
  ) => void;

  createSaleRecord: (input: CreateSaleInput) => void;
  recordSalePayment: (saleId: string, additionalAmount: number) => void;

  createLead: (input: CreateLeadInput) => void;
  updateLeadStage: (leadId: string, stage: LeadStage) => void;

  updateSettings: (partial: Partial<SystemSettings>) => void;
  markAllNotificationsRead: () => void;
  resetDemoWorkspace: () => void;
}

const RefineryContext = createContext<RefineryContextValue | null>(null);

function uid(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

export function RefineryProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(DEFAULT_STATE);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [activeRoleFocus, setActiveRoleFocus] = useState<RoleCode | "all">("all");
  const [inspectedOrgId, setInspectedOrgId] = useState<string | "all">("all");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PersistedState;
        if (parsed && Array.isArray(parsed.organizations)) {
          setState(parsed);
        }
      }
      const savedUser = window.localStorage.getItem(SESSION_KEY);
      if (savedUser) {
        setCurrentUserId(savedUser);
      }
    } catch {
      // Fallback cleanly to seeded state
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state, hydrated]);

  const setSessionUser = useCallback((userId: string | null) => {
    setCurrentUserId(userId);
    setActiveRoleFocus("all");
    setInspectedOrgId("all");
    if (typeof window !== "undefined") {
      if (userId) {
        window.localStorage.setItem(SESSION_KEY, userId);
        document.cookie = `refinery_session_uid=${encodeURIComponent(
          userId
        )}; path=/; max-age=2592000; SameSite=Lax`;
      } else {
        window.localStorage.removeItem(SESSION_KEY);
        document.cookie =
          "refinery_session_uid=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
      }
    }
  }, []);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === currentUserId) ?? null,
    [state.users, currentUserId]
  );

  const currentUserRoles = useMemo(
    () =>
      currentUser
        ? state.roles.filter((r) => r.userId === currentUser.id)
        : [],
    [state.roles, currentUser]
  );

  const signInByUserId = useCallback(
    (userId: string) => {
      setSessionUser(userId);
    },
    [setSessionUser]
  );

  const signInByEmail = useCallback(
    (email: string) => {
      const normalized = email.trim().toLowerCase();
      const found = state.users.find(
        (u) => u.email.toLowerCase() === normalized
      );
      if (!found) {
        return {
          ok: false,
          error:
            "No account found for that email. Create a new Business Owner account or select a demo account below.",
        };
      }
      setSessionUser(found.id);
      return { ok: true };
    },
    [state.users, setSessionUser]
  );

  const registerClientAccount = useCallback(
    (input: CreateClientAccountInput): UserProfile => {
      const newOrgId = uid("org");
      const newUserId = uid("user");
      const initials = input.fullName
        .split(" ")
        .map((p) => p[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);

      const newOrg: Organization = {
        id: newOrgId,
        name: input.businessName.trim(),
        slug: input.businessName
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-"),
        isInternal: false,
        industry: input.industry.trim() || "General Business",
        contactEmail: input.email.trim().toLowerCase(),
        contactPhone: input.phone?.trim(),
        createdAt: new Date().toISOString(),
      };

      const newUser: UserProfile = {
        id: newUserId,
        fullName: input.fullName.trim(),
        email: input.email.trim().toLowerCase(),
        phone: input.phone?.trim(),
        title: `Founder & Owner, ${input.businessName.trim()}`,
        primaryOrganizationId: newOrgId,
        avatarInitials: initials || "BO",
      };

      const newRole: RoleAssignment = {
        id: uid("ra"),
        userId: newUserId,
        organizationId: newOrgId,
        role: "business_owner",
        responsibilities:
          "Complete consultation action tasks, manage My Day schedule, and log daily sales & incoming leads.",
      };

      const starterGoalId = uid("goal");
      const starterGoal: PeriodicGoal = {
        id: starterGoalId,
        organizationId: newOrgId,
        title: "90-Day Post-Consultation Growth Plan",
        description:
          "Initial periodic goal workspace ready for your Senior Coach consultation & Execution Plan.",
        periodDays: 90,
        startDate: new Date().toISOString().split("T")[0],
        targetDate: new Date(Date.now() + 90 * 24 * 3600 * 1000)
          .toISOString()
          .split("T")[0],
        metricLabel: "Monthly Revenue",
        currency: "NGN",
        baselineValue: 0,
        targetValue: 10000000,
        currentValue: 0,
      };

      const welcomeTask: TaskItem = {
        id: uid("task"),
        organizationId: newOrgId,
        title: "Prepare baseline last-3-months sales numbers for Refinery Consultation",
        description:
          "Complete before your Senior Coach strategy session so your 90-day Execution Plan starts from real numbers.",
        ownerId: newUserId,
        assignedById: "user-abiola",
        assigneeGroup: "business_owner",
        specialtyTag: "Consultation Prep",
        roleContext: "business_owner",
        dueAt: new Date(Date.now() + 48 * 3600 * 1000).toISOString(),
        status: "not_started",
        isPersonalSchedule: true,
        isPrivateToOwner: false,
        createdAt: new Date().toISOString(),
      };

      setState((prev) => ({
        ...prev,
        organizations: [...prev.organizations, newOrg],
        users: [...prev.users, newUser],
        roles: [...prev.roles, newRole],
        goals: [...prev.goals, starterGoal],
        tasks: [welcomeTask, ...prev.tasks],
      }));

      setSessionUser(newUserId);
      return newUser;
    },
    [setSessionUser]
  );

  const signOut = useCallback(() => {
    setSessionUser(null);
  }, [setSessionUser]);

  const createConsultationAndPlan = useCallback(
    (input: CreateConsultationInput) => {
      const actorId = currentUser?.id ?? "user-abiola";
      const consId = uid("cons");
      const newCons: Consultation = {
        id: consId,
        organizationId: input.organizationId,
        seniorCoachId: actorId,
        executionCoachId: input.executionCoachId,
        title: input.title,
        scheduledAt: input.scheduledAt,
        venue: input.venue,
        overviewSummary: input.overviewSummary,
        executionPlanSummary: input.executionPlanSummary,
        internalCoachNotes: input.internalCoachNotes,
        status: "handed_off",
        createdAt: new Date().toISOString(),
      };

      setState((prev) => {
        const nextGoals = [...prev.goals];
        if (input.goalTitle?.trim()) {
          nextGoals.unshift({
            id: uid("goal"),
            organizationId: input.organizationId,
            consultationId: consId,
            title: input.goalTitle.trim(),
            description: input.executionPlanSummary,
            periodDays: 90,
            startDate: new Date().toISOString().split("T")[0],
            targetDate: new Date(Date.now() + 90 * 24 * 3600 * 1000)
              .toISOString()
              .split("T")[0],
            metricLabel: input.goalMetricLabel || "Monthly Revenue",
            currency: input.goalCurrency || "NGN",
            baselineValue: input.goalBaseline ?? 0,
            targetValue: input.goalTarget ?? 10000000,
            currentValue: input.goalBaseline ?? 0,
          });
        }

        // PDF Section 11 Suggested feature: Auto-create a "Prepare for this session" task!
        const orgOwnerRole = prev.roles.find(
          (r) =>
            r.organizationId === input.organizationId &&
            r.role === "business_owner"
        );
        const prepOwnerId = orgOwnerRole?.userId ?? input.executionCoachId;
        const prepTask: TaskItem = {
          id: uid("task"),
          organizationId: input.organizationId,
          title: `Prepare for consultation: ${input.title}`,
          description: `Session Venue: ${input.venue}. Bring updated sales & project status.`,
          ownerId: prepOwnerId,
          assignedById: actorId,
          assigneeGroup: orgOwnerRole ? "business_owner" : "coach",
          specialtyTag: "Session Prep",
          roleContext: orgOwnerRole ? "business_owner" : "execution_coach",
          dueAt: input.scheduledAt,
          status: "not_started",
          isPersonalSchedule: true,
          isPrivateToOwner: false,
          createdAt: new Date().toISOString(),
        };

        const handoffNotif: NotificationItem = {
          id: uid("notif"),
          recipientId: input.executionCoachId,
          organizationId: input.organizationId,
          kind: "handoff",
          title: `New Consultation Hand-Off: ${input.title}`,
          body: "Consultation Overview & Execution Plan ready to break into 1-owner tasks.",
          isRead: false,
          createdAt: new Date().toISOString(),
        };

        return {
          ...prev,
          consultations: [newCons, ...prev.consultations],
          goals: nextGoals,
          tasks: [prepTask, ...prev.tasks],
          notifications: [handoffNotif, ...prev.notifications],
        };
      });
    },
    [currentUser]
  );

  const createProject = useCallback(
    (input: CreateProjectInput) => {
      const actorId = currentUser?.id ?? "user-tunde";
      setState((prev) => {
        const needsApproval =
          prev.settings.requireCeoApproval && actorId !== "user-abiola";
        const newProj: Project = {
          id: uid("proj"),
          organizationId: input.organizationId,
          goalId: input.goalId,
          executionCoachId: actorId,
          title: input.title,
          description: input.description,
          projectType: input.projectType,
          targetNumber: input.targetNumber,
          currentNumber: input.targetNumber ? 0 : undefined,
          unitLabel: input.unitLabel,
          dueDate: input.dueDate,
          approvalStatus: needsApproval ? "pending_ceo_approval" : "approved",
          reminderNote: input.reminderNote,
        };
        return {
          ...prev,
          projects: [newProj, ...prev.projects],
        };
      });
    },
    [currentUser]
  );

  const approveProject = useCallback((projectId: string) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId ? { ...p, approvalStatus: "approved" } : p
      ),
    }));
  }, []);

  const updateProjectProgressCount = useCallback(
    (projectId: string, newCount: number) => {
      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === projectId ? { ...p, currentNumber: Math.max(0, newCount) } : p
        ),
      }));
    },
    []
  );

  const updateGoalCurrentMetric = useCallback(
    (goalId: string, newValue: number) => {
      setState((prev) => ({
        ...prev,
        goals: prev.goals.map((g) =>
          g.id === goalId ? { ...g, currentValue: Math.max(0, newValue) } : g
        ),
      }));
    },
    []
  );

  const createTask = useCallback(
    (input: CreateTaskInput) => {
      const actor = currentUser ?? state.users[0];
      const newTaskId = uid("task");
      const newTask: TaskItem = {
        id: newTaskId,
        organizationId: input.organizationId,
        goalId: input.goalId,
        projectId: input.projectId,
        title: input.title,
        description: input.description,
        ownerId: input.ownerId,
        assignedById: actor.id,
        assigneeGroup: input.assigneeGroup,
        specialtyTag: input.specialtyTag,
        roleContext: input.roleContext,
        dueAt: input.dueAt,
        status: "not_started",
        isPersonalSchedule: Boolean(input.isPersonalSchedule),
        isPrivateToOwner: Boolean(input.isPrivateToOwner),
        createdAt: new Date().toISOString(),
      };

      setState((prev) => {
        const ownerUser = prev.users.find((u) => u.id === input.ownerId);
        const logEntry: TaskActivityLog = {
          id: uid("log"),
          taskId: newTaskId,
          organizationId: input.organizationId,
          actorId: actor.id,
          action: "created",
          summary: `${actor.fullName} assigned "${input.title}" to ${
            ownerUser?.fullName ?? "Owner"
          }`,
          createdAt: new Date().toISOString(),
        };

        const notif: NotificationItem = {
          id: uid("notif"),
          recipientId: input.ownerId,
          organizationId: input.organizationId,
          projectId: input.projectId,
          taskId: newTaskId,
          kind: "handoff",
          title: `New Task Assigned: ${input.title}`,
          body: `Assigned by ${actor.fullName} with required deadline.`,
          isRead: false,
          createdAt: new Date().toISOString(),
        };

        return {
          ...prev,
          tasks: [newTask, ...prev.tasks],
          taskLogs: [logEntry, ...prev.taskLogs],
          notifications:
            input.ownerId !== actor.id
              ? [notif, ...prev.notifications]
              : prev.notifications,
        };
      });
    },
    [currentUser, state.users]
  );

  const updateTaskStatus = useCallback(
    (taskId: string, status: TaskStatus) => {
      const actor = currentUser ?? state.users[0];
      setState((prev) => {
        const target = prev.tasks.find((t) => t.id === taskId);
        if (!target) return prev;

        const nextTasks = prev.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                status,
                deliveredAt:
                  status === "delivered" ? new Date().toISOString() : undefined,
              }
            : t
        );

        const logEntry: TaskActivityLog = {
          id: uid("log"),
          taskId,
          organizationId: target.organizationId,
          actorId: actor.id,
          action: "status_changed",
          summary: `${actor.fullName} updated "${target.title}" status → ${status.replace(
            "_",
            " "
          )}`,
          createdAt: new Date().toISOString(),
        };

        return {
          ...prev,
          tasks: nextTasks,
          taskLogs: [logEntry, ...prev.taskLogs],
        };
      });
    },
    [currentUser, state.users]
  );

  const updateTaskOwnerOrDeadline = useCallback(
    (taskId: string, updates: { ownerId?: string; dueAt?: string }) => {
      const actor = currentUser ?? state.users[0];
      setState((prev) => {
        const target = prev.tasks.find((t) => t.id === taskId);
        if (!target) return prev;

        const nextTasks = prev.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                ownerId: updates.ownerId ?? t.ownerId,
                dueAt: updates.dueAt ?? t.dueAt,
              }
            : t
        );

        const newOwnerName = updates.ownerId
          ? prev.users.find((u) => u.id === updates.ownerId)?.fullName
          : undefined;

        const logEntry: TaskActivityLog = {
          id: uid("log"),
          taskId,
          organizationId: target.organizationId,
          actorId: actor.id,
          action: updates.ownerId ? "reassigned" : "deadline_changed",
          summary: updates.ownerId
            ? `${actor.fullName} reassigned "${target.title}" to ${newOwnerName}`
            : `${actor.fullName} updated deadline on "${target.title}"`,
          createdAt: new Date().toISOString(),
        };

        return {
          ...prev,
          tasks: nextTasks,
          taskLogs: [logEntry, ...prev.taskLogs],
        };
      });
    },
    [currentUser, state.users]
  );

  const createSaleRecord = useCallback(
    (input: CreateSaleInput) => {
      const actorId = currentUser?.id ?? "user-abiola";
      const newSale: SaleRecord = {
        id: uid("sale"),
        organizationId: input.organizationId,
        leadId: input.leadId,
        recordedById: actorId,
        customerName: input.customerName,
        description: input.description,
        currency: input.currency,
        saleAmount: input.saleAmount,
        amountPaid: input.amountPaid,
        soldAt: new Date().toISOString(),
        notes: input.notes,
      };

      setState((prev) => {
        // Also nudge active revenue goal upward for real-time feedback!
        const nextGoals = prev.goals.map((g) =>
          g.organizationId === input.organizationId &&
          g.metricLabel.toLowerCase().includes("revenue")
            ? { ...g, currentValue: g.currentValue + input.saleAmount }
            : g
        );

        const nextLeads = input.leadId
          ? prev.leads.map((l) =>
              l.id === input.leadId ? { ...l, stage: "closed_won" as const } : l
            )
          : prev.leads;

        return {
          ...prev,
          sales: [newSale, ...prev.sales],
          goals: nextGoals,
          leads: nextLeads,
        };
      });
    },
    [currentUser]
  );

  const recordSalePayment = useCallback(
    (saleId: string, additionalAmount: number) => {
      if (additionalAmount <= 0) return;
      setState((prev) => ({
        ...prev,
        sales: prev.sales.map((s) =>
          s.id === saleId
            ? {
                ...s,
                amountPaid: Math.min(s.saleAmount, s.amountPaid + additionalAmount),
              }
            : s
        ),
      }));
    },
    []
  );

  const createLead = useCallback(
    (input: CreateLeadInput) => {
      const actorId = currentUser?.id ?? "user-seyi";
      const newLead: LeadItem = {
        id: uid("lead"),
        organizationId: input.organizationId,
        ownerId: actorId,
        contactName: input.contactName,
        companyName: input.companyName,
        contactInfo: input.contactInfo,
        source: input.source,
        stage: "new",
        expectedValue: input.expectedValue,
        currency: input.currency,
        notes: input.notes,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        leads: [newLead, ...prev.leads],
      }));
    },
    [currentUser]
  );

  const updateLeadStage = useCallback((leadId: string, stage: LeadStage) => {
    setState((prev) => ({
      ...prev,
      leads: prev.leads.map((l) => (l.id === leadId ? { ...l, stage } : l)),
    }));
  }, []);

  const updateSettings = useCallback((partial: Partial<SystemSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...partial },
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.recipientId === currentUser.id ? { ...n, isRead: true } : n
      ),
    }));
  }, [currentUser]);

  const resetDemoWorkspace = useCallback(() => {
    setState(DEFAULT_STATE);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_STATE));
    }
  }, []);

  const value = useMemo<RefineryContextValue>(
    () => ({
      ...state,
      hydrated,
      currentUser,
      currentUserRoles,
      activeRoleFocus,
      setActiveRoleFocus,
      inspectedOrgId,
      setInspectedOrgId,
      signInByUserId,
      signInByEmail,
      registerClientAccount,
      signOut,
      createConsultationAndPlan,
      createProject,
      approveProject,
      updateProjectProgressCount,
      updateGoalCurrentMetric,
      createTask,
      updateTaskStatus,
      updateTaskOwnerOrDeadline,
      createSaleRecord,
      recordSalePayment,
      createLead,
      updateLeadStage,
      updateSettings,
      markAllNotificationsRead,
      resetDemoWorkspace,
    }),
    [
      state,
      hydrated,
      currentUser,
      currentUserRoles,
      activeRoleFocus,
      inspectedOrgId,
      signInByUserId,
      signInByEmail,
      registerClientAccount,
      signOut,
      createConsultationAndPlan,
      createProject,
      approveProject,
      updateProjectProgressCount,
      updateGoalCurrentMetric,
      createTask,
      updateTaskStatus,
      updateTaskOwnerOrDeadline,
      createSaleRecord,
      recordSalePayment,
      createLead,
      updateLeadStage,
      updateSettings,
      markAllNotificationsRead,
      resetDemoWorkspace,
    ]
  );

  return (
    <RefineryContext.Provider value={value}>{children}</RefineryContext.Provider>
  );
}

export function useRefinery() {
  const ctx = useContext(RefineryContext);
  if (!ctx) {
    throw new Error("useRefinery must be used inside <RefineryProvider>");
  }
  return ctx;
}
