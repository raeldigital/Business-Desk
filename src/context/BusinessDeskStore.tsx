"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { computeLiveFlags } from "@/lib/business-health";
import {
  createSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import {
  EMPTY_SNAPSHOT,
  fetchWorkspaceSnapshot,
  provisionBusinessInSupabase,
  writeAuditLog,
  type WorkspaceSnapshot,
} from "@/lib/supabase/db";
import type {
  BaseRoleType,
  Business,
  CustomRole,
  DeskInvite,
  DraftMeetingAction,
  EscalationFlag,
  IndustryKey,
  LessonItem,
  Membership,
  PaymentEntry,
  TaskRepeat,
  TaskStatus,
} from "@/types/business-desk";

export interface RegisterBusinessInput {
  ownerName: string;
  email: string;
  password: string;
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

interface ActionResult {
  ok: boolean;
  error?: string;
  needsEmailConfirmation?: boolean;
}

interface BusinessDeskContextValue extends WorkspaceSnapshot {
  hydrated: boolean;
  supabaseReady: boolean;
  loadingData: boolean;
  authUserId: string | null;
  authEmail: string | null;
  lastError: string | null;
  clearError: () => void;
  activeBusiness: Business | null;
  accessibleBusinesses: Business[];
  activeMembership: Membership | null;
  activeRoles: CustomRole[];
  canManage: boolean;
  isOwner: boolean;
  canSeeMoney: boolean;
  liveFlags: EscalationFlag[];

  refreshWorkspace: () => Promise<void>;
  setActiveBusinessId: (businessId: string) => void;

  // Production Supabase Auth
  signInWithPassword: (email: string, password: string) => Promise<ActionResult>;
  resetPasswordForEmail: (email: string) => Promise<ActionResult>;
  updatePassword: (newPassword: string) => Promise<ActionResult>;
  registerBusiness4Step: (input: RegisterBusinessInput) => Promise<ActionResult>;
  provisionFirstBusiness: (input: {
    ownerName: string;
    businessName: string;
    industry: IndustryKey;
    currency: string;
    monthlySalesTarget: number;
  }) => Promise<ActionResult>;
  redeemInviteForCurrentUser: (fullName: string, token: string) => Promise<ActionResult>;
  acceptWorkerInvite: (
    fullName: string,
    email: string,
    password: string,
    token: string
  ) => Promise<ActionResult>;
  signOut: () => Promise<void>;

  // Team, Roles & Privacy
  inviteWorker: (
    fullName: string,
    emailOrPhone: string,
    roleIds: string[]
  ) => Promise<DeskInvite | null>;
  removeWorker: (userId: string, reassignOpenTasksToUserId?: string) => Promise<void>;
  updateMemberRoles: (membershipId: string, roleIds: string[]) => Promise<void>;
  createCustomRole: (name: string, key: BaseRoleType, description: string) => Promise<void>;
  renameRole: (roleId: string, newName: string) => Promise<void>;
  updateBusinessSettings: (
    patch: Partial<
      Pick<
        Business,
        "monthlySalesTarget" | "staffCanSeeMoney" | "consultantAccessGranted" | "currency" | "name"
      >
    >
  ) => Promise<void>;

  // Tasks & Escalation Flags
  createTask: (input: CreateTaskInput) => Promise<void>;
  updateTaskStatus: (
    taskId: string,
    status: TaskStatus,
    proofNote?: string,
    proofUrl?: string
  ) => Promise<void>;
  rescheduleTaskWithReason: (
    taskId: string,
    newDueAt: string,
    reason: string
  ) => Promise<void>;
  reassignTask: (taskId: string, newOwnerId: string) => Promise<void>;
  approveTask: (taskId: string) => Promise<void>;

  // Daily Check-In
  submitDailyCheckIn: (input: SubmitCheckInInput) => Promise<void>;

  // Money & Orders
  createOrder: (input: CreateOrderInput) => Promise<void>;
  updateOrderStage: (orderId: string, stageId: string) => Promise<void>;
  addOrderPayment: (
    orderId: string,
    amount: number,
    method: PaymentEntry["method"],
    note?: string
  ) => Promise<void>;
  createExpense: (input: CreateExpenseInput) => Promise<void>;

  // Goals & Projects
  createGoal: (
    title: string,
    description: string,
    periodDays: number,
    targetAmount?: number
  ) => Promise<void>;
  createProject: (
    goalId: string,
    title: string,
    description: string,
    phase: string,
    dueDate: string
  ) => Promise<void>;

  // V2: Stock, Purchases & Customers
  createStockItem: (
    name: string,
    quantity: number,
    unit: string,
    reorderLevel: number
  ) => Promise<void>;
  adjustStockQuantity: (
    stockItemId: string,
    delta: number,
    reason: string
  ) => Promise<void>;
  recordPurchase: (
    description: string,
    quantity: number,
    totalCost: number,
    stockItemId?: string,
    receiptNote?: string
  ) => Promise<void>;
  createCustomer: (
    fullName: string,
    phone: string,
    notes?: string,
    followUpDate?: string
  ) => Promise<void>;
  updateCustomerFollowUp: (
    customerId: string,
    followUpDate: string
  ) => Promise<void>;

  // V3: Meetings (Groq AI), Lessons & Platform Admin
  saveMeetingWithDrafts: (
    title: string,
    notesText: string,
    drafts: Omit<DraftMeetingAction, "id" | "approved">[]
  ) => Promise<void>;
  approveMeetingActionToTask: (
    meetingId: string,
    draftId: string,
    ownerId: string
  ) => Promise<void>;
  publishLesson: (
    title: string,
    summary: string,
    category: LessonItem["category"],
    industry: LessonItem["industry"],
    format: LessonItem["format"],
    durationMinutes: number
  ) => Promise<void>;
  updateSubscriptionTier: (
    businessId: string,
    tier: Business["subscriptionTier"]
  ) => Promise<void>;
}

const BusinessDeskContext = createContext<BusinessDeskContextValue | null>(null);

export function BusinessDeskProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabaseReady = isSupabaseConfigured();
  const sb = useMemo(() => createSupabaseBrowserClient(), []);

  const [snapshot, setSnapshot] = useState<WorkspaceSnapshot>(EMPTY_SNAPSHOT);
  const [authUserId, setAuthUserId] = useState<string | null>(null);
  const [authEmail, setAuthEmail] = useState<string | null>(null);
  const [lastError, setLastError] = useState<string | null>(null);
  const [activeBusinessId, setActiveBusinessIdState] = useState<string | null>(
    null
  );
  const [hydrated, setHydrated] = useState(false);
  const [loadingData, setLoadingData] = useState(false);

  const clearError = useCallback(() => setLastError(null), []);

  const loadForUser = useCallback(
    async (uid: string | null) => {
      if (!sb || !uid) {
        setSnapshot(EMPTY_SNAPSHOT);
        setHydrated(true);
        return;
      }
      setLoadingData(true);
      try {
        const data = await fetchWorkspaceSnapshot(sb, uid);
        setSnapshot(data);
        setLastError(null);
      } catch (err) {
        setLastError(
          err instanceof Error
            ? err.message
            : "Network error loading workspace. Check your internet connection and tap Sync."
        );
      } finally {
        setLoadingData(false);
        setHydrated(true);
      }
    },
    [sb]
  );

  useEffect(() => {
    if (!sb) {
      setHydrated(true);
      return;
    }
    let mounted = true;
    sb.auth.getUser().then(({ data }) => {
      if (!mounted) return;
      const uid = data.user?.id ?? null;
      setAuthUserId(uid);
      setAuthEmail(data.user?.email ?? null);
      void loadForUser(uid);
    });

    const { data: sub } = sb.auth.onAuthStateChange((_event, session) => {
      const uid = session?.user?.id ?? null;
      setAuthUserId(uid);
      setAuthEmail(session?.user?.email ?? null);
      void loadForUser(uid);
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [sb, loadForUser]);

  const refreshWorkspace = useCallback(async () => {
    await loadForUser(authUserId);
  }, [loadForUser, authUserId]);

  const accessibleBusinesses = snapshot.businesses;

  const activeBusiness = useMemo(() => {
    if (!accessibleBusinesses.length) return null;
    if (activeBusinessId) {
      const match = accessibleBusinesses.find((b) => b.id === activeBusinessId);
      if (match) return match;
    }
    return accessibleBusinesses[0];
  }, [accessibleBusinesses, activeBusinessId]);

  const activeMembership = useMemo(() => {
    if (!snapshot.currentUser || !activeBusiness) return null;
    return (
      snapshot.memberships.find(
        (m) =>
          m.userId === snapshot.currentUser!.id &&
          m.businessId === activeBusiness.id &&
          m.status === "active"
      ) ?? null
    );
  }, [snapshot.currentUser, snapshot.memberships, activeBusiness]);

  const activeRoles = useMemo(() => {
    if (!activeMembership) return [];
    return snapshot.roles.filter((r) => activeMembership.roleIds.includes(r.id));
  }, [activeMembership, snapshot.roles]);

  const isOwner = useMemo(
    () =>
      Boolean(
        snapshot.currentUser?.isPlatformAdmin ||
          activeRoles.some((r) => r.key === "owner")
      ),
    [snapshot.currentUser, activeRoles]
  );

  const canManage = useMemo(
    () =>
      Boolean(
        isOwner ||
          activeRoles.some((r) => r.key === "manager") ||
          (snapshot.currentUser?.isConsultant &&
            activeBusiness?.consultantAccessGranted)
      ),
    [isOwner, activeRoles, snapshot.currentUser, activeBusiness]
  );

  const canSeeMoney = useMemo(() => {
    if (!activeBusiness) return false;
    if (isOwner) return true;
    if (activeRoles.some((r) => r.key === "manager" || r.key === "sales"))
      return true;
    return activeBusiness.staffCanSeeMoney;
  }, [activeBusiness, isOwner, activeRoles]);

  const userNameMap = useMemo(
    () => new Map(snapshot.users.map((u) => [u.id, u.fullName])),
    [snapshot.users]
  );

  const clearedFlagsMap = useMemo(() => {
    const map: Record<string, { reason: string; clearedAt: string }> = {};
    for (const t of snapshot.tasks) {
      if (t.rescheduleReason && t.rescheduledAt) {
        for (const p of ["flag-2h-", "flag-missed-", "flag-2d-"]) {
          map[`${p}${t.id}`] = {
            reason: t.rescheduleReason,
            clearedAt: t.rescheduledAt,
          };
        }
      }
    }
    return map;
  }, [snapshot.tasks]);

  const liveFlags = useMemo<EscalationFlag[]>(() => {
    if (!activeBusiness) return [];
    return computeLiveFlags(
      activeBusiness.id,
      snapshot.tasks,
      snapshot.checkIns,
      userNameMap,
      clearedFlagsMap
    );
  }, [
    activeBusiness,
    snapshot.tasks,
    snapshot.checkIns,
    userNameMap,
    clearedFlagsMap,
  ]);

  // --- Auth Flows ---
  const signInWithPassword = useCallback(
    async (email: string, password: string): Promise<ActionResult> => {
      if (!sb) {
        return {
          ok: false,
          error:
            "Supabase is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to .env.local or Vercel.",
        };
      }
      const { data, error } = await sb.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });
      if (error || !data.user) {
        return { ok: false, error: error?.message || "Invalid email or password." };
      }
      setAuthUserId(data.user.id);
      setAuthEmail(data.user.email ?? null);
      await loadForUser(data.user.id);
      return { ok: true };
    },
    [sb, loadForUser]
  );

  const resetPasswordForEmail = useCallback(
    async (email: string): Promise<ActionResult> => {
      if (!sb) return { ok: false, error: "Supabase is not configured yet." };
      const redirectTo =
        typeof window !== "undefined"
          ? `${window.location.origin}/reset-password`
          : undefined;
      const { error } = await sb.auth.resetPasswordForEmail(
        email.trim().toLowerCase(),
        { redirectTo }
      );
      if (error) return { ok: false, error: error.message };
      return { ok: true };
    },
    [sb]
  );

  const updatePassword = useCallback(
    async (newPassword: string): Promise<ActionResult> => {
      if (!sb) return { ok: false, error: "Supabase is not configured yet." };
      const { error } = await sb.auth.updateUser({ password: newPassword });
      if (error) return { ok: false, error: error.message };
      return { ok: true };
    },
    [sb]
  );

  const provisionFirstBusiness = useCallback(
    async (input: {
      ownerName: string;
      businessName: string;
      industry: IndustryKey;
      currency: string;
      monthlySalesTarget: number;
    }): Promise<ActionResult> => {
      if (!sb || !authUserId) {
        return { ok: false, error: "Please sign in first." };
      }
      try {
        const bizId = await provisionBusinessInSupabase(sb, authUserId, {
          ownerName: input.ownerName,
          email: authEmail || "",
          businessName: input.businessName,
          industry: input.industry,
          currency: input.currency,
          monthlySalesTarget: input.monthlySalesTarget,
        });
        setActiveBusinessIdState(bizId);
        await loadForUser(authUserId);
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : "Could not set up business.",
        };
      }
    },
    [sb, authUserId, authEmail, loadForUser]
  );

  const redeemInviteForCurrentUser = useCallback(
    async (fullName: string, token: string): Promise<ActionResult> => {
      if (!sb || !authUserId) {
        return { ok: false, error: "Please sign in first." };
      }
      await sb.from("desk_users").upsert({
        id: authUserId,
        full_name: fullName.trim() || "Team Member",
        email_or_phone: authEmail || "",
      });
      const { data: bizId, error } = await sb.rpc("accept_business_invite", {
        invite_token: token.trim(),
      });
      if (error) return { ok: false, error: error.message };
      if (bizId) setActiveBusinessIdState(String(bizId));
      await loadForUser(authUserId);
      return { ok: true };
    },
    [sb, authUserId, authEmail, loadForUser]
  );

  const registerBusiness4Step = useCallback(
    async (input: RegisterBusinessInput): Promise<ActionResult> => {
      if (!sb) {
        return {
          ok: false,
          error:
            "Supabase is not configured yet. Add your Supabase URL and Publishable Key in .env.local or Vercel.",
        };
      }
      const { data, error } = await sb.auth.signUp({
        email: input.email.trim().toLowerCase(),
        password: input.password,
        options: { data: { full_name: input.ownerName.trim() } },
      });
      if (error || !data.user) {
        return { ok: false, error: error?.message || "Could not create account." };
      }
      if (!data.session) {
        return {
          ok: true,
          needsEmailConfirmation: true,
        };
      }
      try {
        const bizId = await provisionBusinessInSupabase(sb, data.user.id, input);
        setAuthUserId(data.user.id);
        setActiveBusinessIdState(bizId);
        await loadForUser(data.user.id);
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : "Failed to initialize business.",
        };
      }
    },
    [sb, loadForUser]
  );

  const acceptWorkerInvite = useCallback(
    async (
      fullName: string,
      email: string,
      password: string,
      token: string
    ): Promise<ActionResult> => {
      if (!sb) {
        return {
          ok: false,
          error: "Supabase is not configured yet.",
        };
      }
      // Try sign-in first (in case worker already belongs to another business!), else sign up
      let uid: string | null = null;
      const signIn = await sb.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });
      if (signIn.data.user) {
        uid = signIn.data.user.id;
      } else {
        const signUp = await sb.auth.signUp({
          email: email.trim().toLowerCase(),
          password,
          options: { data: { full_name: fullName.trim() } },
        });
        if (signUp.error || !signUp.data.user) {
          return {
            ok: false,
            error: signUp.error?.message || "Could not create worker account.",
          };
        }
        if (!signUp.data.session) {
          return { ok: true, needsEmailConfirmation: true };
        }
        uid = signUp.data.user.id;
      }

      await sb.from("desk_users").upsert({
        id: uid,
        full_name: fullName.trim(),
        email_or_phone: email.trim().toLowerCase(),
      });

      const { data: bizId, error: rpcErr } = await sb.rpc(
        "accept_business_invite",
        { invite_token: token.trim() }
      );
      if (rpcErr) {
        return { ok: false, error: rpcErr.message };
      }
      setAuthUserId(uid);
      if (bizId) setActiveBusinessIdState(String(bizId));
      await loadForUser(uid);
      return { ok: true };
    },
    [sb, loadForUser]
  );

  const signOut = useCallback(async () => {
    if (sb) await sb.auth.signOut();
    setAuthUserId(null);
    setActiveBusinessIdState(null);
    setSnapshot(EMPTY_SNAPSHOT);
  }, [sb]);

  // --- Team, Roles & Privacy ---
  const inviteWorker = useCallback(
    async (
      fullName: string,
      emailOrPhone: string,
      roleIds: string[]
    ): Promise<DeskInvite | null> => {
      if (!sb || !activeBusiness || !authUserId) return null;
      const token = Math.random().toString(36).slice(2, 10).toUpperCase();
      const { data } = await sb
        .from("business_invites")
        .insert({
          business_id: activeBusiness.id,
          full_name: fullName.trim(),
          email_or_phone: emailOrPhone.trim().toLowerCase(),
          role_ids: roleIds,
          token,
          invited_by: authUserId,
        })
        .select("*")
        .single();
      if (data) {
        await writeAuditLog(
          sb,
          activeBusiness.id,
          authUserId,
          "member",
          data.id,
          `Invited ${fullName.trim()} (${emailOrPhone.trim()}) — code ${token}`
        );
        await refreshWorkspace();
        return {
          id: data.id,
          businessId: data.business_id,
          fullName: data.full_name,
          emailOrPhone: data.email_or_phone,
          roleIds: data.role_ids || [],
          token: data.token,
          status: data.status,
          invitedBy: data.invited_by,
          createdAt: data.created_at,
        };
      }
      return null;
    },
    [sb, activeBusiness, authUserId, refreshWorkspace]
  );

  const removeWorker = useCallback(
    async (userId: string, reassignOpenTasksToUserId?: string) => {
      if (!sb || !activeBusiness || !authUserId) return;
      await sb
        .from("memberships")
        .update({ status: "removed", removed_at: new Date().toISOString() })
        .eq("business_id", activeBusiness.id)
        .eq("user_id", userId);

      if (reassignOpenTasksToUserId) {
        await sb
          .from("desk_tasks")
          .update({ owner_id: reassignOpenTasksToUserId })
          .eq("business_id", activeBusiness.id)
          .eq("owner_id", userId)
          .neq("status", "done");
      }
      await writeAuditLog(
        sb,
        activeBusiness.id,
        authUserId,
        "member",
        userId,
        `Removed ${userNameMap.get(userId) ?? "worker"} (access revoked, history kept).`
      );
      await refreshWorkspace();
    },
    [sb, activeBusiness, authUserId, userNameMap, refreshWorkspace]
  );

  const updateMemberRoles = useCallback(
    async (membershipId: string, roleIds: string[]) => {
      if (!sb || !activeBusiness || !authUserId) return;
      await sb.from("memberships").update({ role_ids: roleIds }).eq("id", membershipId);
      await refreshWorkspace();
    },
    [sb, activeBusiness, authUserId, refreshWorkspace]
  );

  const createCustomRole = useCallback(
    async (name: string, key: BaseRoleType, description: string) => {
      if (!sb || !activeBusiness || !authUserId || !name.trim()) return;
      await sb.from("business_roles").insert({
        business_id: activeBusiness.id,
        role_key: key,
        name: name.trim(),
        description: description.trim(),
        is_system: false,
      });
      await refreshWorkspace();
    },
    [sb, activeBusiness, authUserId, refreshWorkspace]
  );

  const renameRole = useCallback(
    async (roleId: string, newName: string) => {
      if (!sb || !newName.trim()) return;
      await sb.from("business_roles").update({ name: newName.trim() }).eq("id", roleId);
      await refreshWorkspace();
    },
    [sb, refreshWorkspace]
  );

  const updateBusinessSettings = useCallback(
    async (
      patch: Partial<
        Pick<
          Business,
          "monthlySalesTarget" | "staffCanSeeMoney" | "consultantAccessGranted" | "currency" | "name"
        >
      >
    ) => {
      if (!sb || !activeBusiness || !authUserId) return;
      const dbPatch: Record<string, unknown> = {};
      if (patch.monthlySalesTarget !== undefined)
        dbPatch.monthly_sales_target = patch.monthlySalesTarget;
      if (patch.staffCanSeeMoney !== undefined)
        dbPatch.staff_can_see_money = patch.staffCanSeeMoney;
      if (patch.consultantAccessGranted !== undefined)
        dbPatch.consultant_access_granted = patch.consultantAccessGranted;
      if (patch.currency !== undefined) dbPatch.currency = patch.currency;
      if (patch.name !== undefined) dbPatch.name = patch.name;

      await sb.from("businesses").update(dbPatch).eq("id", activeBusiness.id);
      await writeAuditLog(
        sb,
        activeBusiness.id,
        authUserId,
        "settings",
        activeBusiness.id,
        `Updated business settings (${Object.keys(patch).join(", ")}).`
      );
      await refreshWorkspace();
    },
    [sb, activeBusiness, authUserId, refreshWorkspace]
  );

  // --- Tasks & Escalation ---
  const createTask = useCallback(
    async (input: CreateTaskInput) => {
      if (!sb || !activeBusiness || !authUserId) return;
      const { data, error } = await sb
        .from("desk_tasks")
        .insert({
          business_id: activeBusiness.id,
          project_id: input.projectId || null,
          title: input.title.trim(),
          description: input.description?.trim() || null,
          owner_id: input.ownerId,
          assigned_by: authUserId,
          due_at: input.dueAt,
          repeat_rule: input.repeat,
          sop_guide: input.sopGuide?.trim() || null,
          requires_approval: Boolean(input.requiresApproval),
        })
        .select("id")
        .single();
      if (error) {
        setLastError(`Could not create task: ${error.message}`);
        return;
      }
      if (data) {
        await writeAuditLog(
          sb,
          activeBusiness.id,
          authUserId,
          "task",
          data.id,
          `Assigned "${input.title.trim()}" to ${userNameMap.get(input.ownerId) ?? "member"}.`
        );
      }
      await refreshWorkspace();
    },
    [sb, activeBusiness, authUserId, userNameMap, refreshWorkspace]
  );

  const updateTaskStatus = useCallback(
    async (
      taskId: string,
      status: TaskStatus,
      proofNote?: string,
      proofUrl?: string
    ) => {
      if (!sb || !activeBusiness || !authUserId) return;
      const { error } = await sb
        .from("desk_tasks")
        .update({
          status,
          proof_note: proofNote ?? null,
          proof_url: proofUrl ?? null,
          completed_at: status === "done" ? new Date().toISOString() : null,
        })
        .eq("id", taskId);
      if (error) {
        setLastError(`Could not update task: ${error.message}`);
        return;
      }
      await writeAuditLog(
        sb,
        activeBusiness.id,
        authUserId,
        "task",
        taskId,
        `Updated task status to ${status}${proofNote ? " with proof" : ""}.`
      );
      await refreshWorkspace();
    },
    [sb, activeBusiness, authUserId, refreshWorkspace]
  );

  const rescheduleTaskWithReason = useCallback(
    async (taskId: string, newDueAt: string, reason: string) => {
      if (!sb || !activeBusiness || !authUserId || !reason.trim()) return;
      await sb
        .from("desk_tasks")
        .update({
          due_at: newDueAt,
          reschedule_reason: reason.trim(),
          rescheduled_by: authUserId,
          rescheduled_at: new Date().toISOString(),
        })
        .eq("id", taskId);
      await writeAuditLog(
        sb,
        activeBusiness.id,
        authUserId,
        "flag",
        taskId,
        `Rescheduled task & cleared flag. Reason: "${reason.trim()}"`
      );
      await refreshWorkspace();
    },
    [sb, activeBusiness, authUserId, refreshWorkspace]
  );

  const reassignTask = useCallback(
    async (taskId: string, newOwnerId: string) => {
      if (!sb || !activeBusiness || !authUserId) return;
      await sb.from("desk_tasks").update({ owner_id: newOwnerId }).eq("id", taskId);
      await refreshWorkspace();
    },
    [sb, activeBusiness, authUserId, refreshWorkspace]
  );

  const approveTask = useCallback(
    async (taskId: string) => {
      if (!sb || !activeBusiness || !authUserId) return;
      await sb
        .from("desk_tasks")
        .update({
          status: "done",
          approved_by: authUserId,
          completed_at: new Date().toISOString(),
        })
        .eq("id", taskId);
      await refreshWorkspace();
    },
    [sb, activeBusiness, authUserId, refreshWorkspace]
  );

  // --- Daily Check-In ---
  const submitDailyCheckIn = useCallback(
    async (input: SubmitCheckInInput) => {
      if (!sb || !activeBusiness || !authUserId) return;
      const today = new Date().toISOString().slice(0, 10);
      const myBizTasks = snapshot.tasks.filter(
        (t) => t.businessId === activeBusiness.id && t.ownerId === authUserId
      );
      const actualTasksTotal = myBizTasks.length;
      const actualTasksDone = myBizTasks.filter((t) => t.status === "done").length;

      const { error } = await sb.from("daily_check_ins").upsert(
        {
          business_id: activeBusiness.id,
          user_id: authUserId,
          check_in_date: today,
          fulfilled_responsibilities: input.fulfilledResponsibilities,
          met_today_goal: input.metTodayGoal,
          blocker_note: input.blockerNote.trim(),
          actual_tasks_total: actualTasksTotal,
          actual_tasks_done: actualTasksDone,
        },
        { onConflict: "business_id,user_id,check_in_date" }
      );
      if (error) {
        setLastError(`Could not save check-in: ${error.message}`);
        return;
      }
      await refreshWorkspace();
    },
    [sb, activeBusiness, authUserId, snapshot.tasks, refreshWorkspace]
  );

  // --- Money, Orders & Expenses ---
  const createOrder = useCallback(
    async (input: CreateOrderInput) => {
      if (!sb || !activeBusiness || !authUserId) return;
      const stageId =
        input.stageId || activeBusiness.workflowStages[0]?.id || "order";
      const { data: ord, error: ordErr } = await sb
        .from("desk_orders")
        .insert({
          business_id: activeBusiness.id,
          customer_name: input.customerName.trim(),
          customer_phone: input.customerPhone?.trim() || null,
          description: input.description.trim(),
          stage_id: stageId,
          total_amount: input.totalAmount,
          recorded_by: authUserId,
        })
        .select("id")
        .single();
      if (ordErr) {
        setLastError(`Could not save order: ${ordErr.message}`);
        return;
      }

      if (ord && input.initialPayment > 0) {
        const { error: payErr } = await sb.from("desk_payments").insert({
          business_id: activeBusiness.id,
          order_id: ord.id,
          amount: Math.min(input.totalAmount, input.initialPayment),
          method: input.method,
          recorded_by: authUserId,
        });
        if (payErr) {
          setLastError(`Order saved, but payment failed: ${payErr.message}`);
        }
      }
      if (ord) {
        await writeAuditLog(
          sb,
          activeBusiness.id,
          authUserId,
          "order",
          ord.id,
          `Recorded order for ${input.customerName.trim()} (${activeBusiness.currency} ${input.totalAmount.toLocaleString()}).`
        );
      }
      await refreshWorkspace();
    },
    [sb, activeBusiness, authUserId, refreshWorkspace]
  );

  const updateOrderStage = useCallback(
    async (orderId: string, stageId: string) => {
      if (!sb || !activeBusiness || !authUserId) return;
      await sb.from("desk_orders").update({ stage_id: stageId }).eq("id", orderId);
      await writeAuditLog(
        sb,
        activeBusiness.id,
        authUserId,
        "order",
        orderId,
        `Moved order to stage "${stageId}".`
      );
      await refreshWorkspace();
    },
    [sb, activeBusiness, authUserId, refreshWorkspace]
  );

  const addOrderPayment = useCallback(
    async (
      orderId: string,
      amount: number,
      method: PaymentEntry["method"],
      note?: string
    ) => {
      if (!sb || !activeBusiness || !authUserId || amount <= 0) return;
      const { data } = await sb
        .from("desk_payments")
        .insert({
          business_id: activeBusiness.id,
          order_id: orderId,
          amount,
          method,
          note: note || null,
          recorded_by: authUserId,
        })
        .select("id")
        .single();
      if (data) {
        await writeAuditLog(
          sb,
          activeBusiness.id,
          authUserId,
          "payment",
          data.id,
          `Logged ${method.toUpperCase()} payment of ${activeBusiness.currency} ${amount.toLocaleString()}.`
        );
      }
      await refreshWorkspace();
    },
    [sb, activeBusiness, authUserId, refreshWorkspace]
  );

  const createExpense = useCallback(
    async (input: CreateExpenseInput) => {
      if (!sb || !activeBusiness || !authUserId || input.amount <= 0) return;
      const { data } = await sb
        .from("desk_expenses")
        .insert({
          business_id: activeBusiness.id,
          category: input.category,
          description: input.description.trim(),
          amount: input.amount,
          is_debt: Boolean(input.isDebt),
          recorded_by: authUserId,
        })
        .select("id")
        .single();
      if (data) {
        await writeAuditLog(
          sb,
          activeBusiness.id,
          authUserId,
          "expense",
          data.id,
          `Logged ${input.isDebt ? "debt" : "expense"}: ${input.description.trim()}.`
        );
      }
      await refreshWorkspace();
    },
    [sb, activeBusiness, authUserId, refreshWorkspace]
  );

  // --- Goals & Projects ---
  const createGoal = useCallback(
    async (
      title: string,
      description: string,
      periodDays: number,
      targetAmount?: number
    ) => {
      if (!sb || !activeBusiness || !title.trim()) return;
      await sb.from("desk_goals").insert({
        business_id: activeBusiness.id,
        title: title.trim(),
        description: description.trim(),
        period_days: periodDays,
        target_date: new Date(Date.now() + periodDays * 86_400_000)
          .toISOString()
          .slice(0, 10),
        target_amount: targetAmount ?? null,
      });
      await refreshWorkspace();
    },
    [sb, activeBusiness, refreshWorkspace]
  );

  const createProject = useCallback(
    async (
      goalId: string,
      title: string,
      description: string,
      phase: string,
      dueDate: string
    ) => {
      if (!sb || !activeBusiness || !title.trim()) return;
      await sb.from("desk_projects").insert({
        business_id: activeBusiness.id,
        goal_id: goalId || null,
        title: title.trim(),
        description: description.trim(),
        phase: phase.trim() || "Phase 1",
        due_date: dueDate,
      });
      await refreshWorkspace();
    },
    [sb, activeBusiness, refreshWorkspace]
  );

  // --- V2: Stock, Purchases & Customers ---
  const createStockItem = useCallback(
    async (name: string, quantity: number, unit: string, reorderLevel: number) => {
      if (!sb || !activeBusiness || !authUserId || !name.trim()) return;
      const { data } = await sb
        .from("stock_items")
        .insert({
          business_id: activeBusiness.id,
          name: name.trim(),
          quantity: Math.max(0, quantity),
          unit: unit.trim() || "pcs",
          reorder_level: Math.max(0, reorderLevel),
        })
        .select("id")
        .single();
      if (data) {
        await writeAuditLog(
          sb,
          activeBusiness.id,
          authUserId,
          "stock",
          data.id,
          `Added stock "${name.trim()}" (${quantity} ${unit}).`
        );
      }
      await refreshWorkspace();
    },
    [sb, activeBusiness, authUserId, refreshWorkspace]
  );

  const adjustStockQuantity = useCallback(
    async (stockItemId: string, delta: number, reason: string) => {
      if (!sb || !activeBusiness || !authUserId) return;
      const item = snapshot.stockItems.find((s) => s.id === stockItemId);
      if (!item) return;
      const nextQty = Math.max(0, item.quantity + delta);
      await sb
        .from("stock_items")
        .update({ quantity: nextQty, updated_at: new Date().toISOString() })
        .eq("id", stockItemId);
      await writeAuditLog(
        sb,
        activeBusiness.id,
        authUserId,
        "stock",
        stockItemId,
        `Stock "${item.name}" ${delta >= 0 ? "+" : ""}${delta} → ${nextQty} (${reason}).`
      );
      await refreshWorkspace();
    },
    [sb, activeBusiness, authUserId, snapshot.stockItems, refreshWorkspace]
  );

  const recordPurchase = useCallback(
    async (
      description: string,
      quantity: number,
      totalCost: number,
      stockItemId?: string,
      receiptNote?: string
    ) => {
      if (!sb || !activeBusiness || !authUserId || !description.trim()) return;
      await sb.from("purchases").insert({
        business_id: activeBusiness.id,
        stock_item_id: stockItemId || null,
        description: description.trim(),
        quantity: Math.max(1, quantity),
        total_cost: Math.max(0, totalCost),
        receipt_note: receiptNote?.trim() || null,
        recorded_by: authUserId,
      });
      await sb.from("desk_expenses").insert({
        business_id: activeBusiness.id,
        category: "Stock Purchase",
        description: description.trim(),
        amount: Math.max(0, totalCost),
        is_debt: false,
        recorded_by: authUserId,
      });
      if (stockItemId) {
        const item = snapshot.stockItems.find((s) => s.id === stockItemId);
        if (item) {
          await sb
            .from("stock_items")
            .update({
              quantity: item.quantity + Math.max(1, quantity),
              updated_at: new Date().toISOString(),
            })
            .eq("id", stockItemId);
        }
      }
      await refreshWorkspace();
    },
    [sb, activeBusiness, authUserId, snapshot.stockItems, refreshWorkspace]
  );

  const createCustomer = useCallback(
    async (
      fullName: string,
      phone: string,
      notes?: string,
      followUpDate?: string
    ) => {
      if (!sb || !activeBusiness || !fullName.trim()) return;
      await sb.from("customers").insert({
        business_id: activeBusiness.id,
        full_name: fullName.trim(),
        phone: phone.trim(),
        notes: notes?.trim() || null,
        follow_up_date: followUpDate || null,
      });
      await refreshWorkspace();
    },
    [sb, activeBusiness, refreshWorkspace]
  );

  const updateCustomerFollowUp = useCallback(
    async (customerId: string, followUpDate: string) => {
      if (!sb) return;
      await sb
        .from("customers")
        .update({ follow_up_date: followUpDate || null })
        .eq("id", customerId);
      await refreshWorkspace();
    },
    [sb, refreshWorkspace]
  );

  // --- V3: Meetings (Groq AI), Lessons & Platform Admin ---
  const saveMeetingWithDrafts = useCallback(
    async (
      title: string,
      notesText: string,
      drafts: Omit<DraftMeetingAction, "id" | "approved">[]
    ) => {
      if (!sb || !activeBusiness || !authUserId) return;
      const draftActions: DraftMeetingAction[] = drafts.map((d, i) => ({
        ...d,
        id: `da-${Date.now()}-${i}`,
        approved: false,
      }));
      await sb.from("meetings").insert({
        business_id: activeBusiness.id,
        title: title.trim() || "Team Meeting",
        notes_text: notesText.trim(),
        draft_actions: draftActions,
        created_by: authUserId,
      });
      await refreshWorkspace();
    },
    [sb, activeBusiness, authUserId, refreshWorkspace]
  );

  const approveMeetingActionToTask = useCallback(
    async (meetingId: string, draftId: string, ownerId: string) => {
      if (!sb || !activeBusiness || !authUserId) return;
      const mtg = snapshot.meetings.find((m) => m.id === meetingId);
      const draft = mtg?.draftActions.find((d) => d.id === draftId);
      if (!mtg || !draft || draft.approved) return;

      await sb.from("desk_tasks").insert({
        business_id: activeBusiness.id,
        title: draft.title,
        description: `Approved from meeting: ${mtg.title}`,
        owner_id: ownerId,
        assigned_by: authUserId,
        due_at: new Date(Date.now() + draft.dueInDays * 86_400_000).toISOString(),
        repeat_rule: "none",
      });

      const updatedDrafts = mtg.draftActions.map((d) =>
        d.id === draftId ? { ...d, approved: true } : d
      );
      await sb
        .from("meetings")
        .update({
          draft_actions: updatedDrafts,
          approved_at: new Date().toISOString(),
        })
        .eq("id", meetingId);
      await refreshWorkspace();
    },
    [sb, activeBusiness, authUserId, snapshot.meetings, refreshWorkspace]
  );

  const publishLesson = useCallback(
    async (
      title: string,
      summary: string,
      category: LessonItem["category"],
      industry: LessonItem["industry"],
      format: LessonItem["format"],
      durationMinutes: number
    ) => {
      if (!sb || !title.trim()) return;
      await sb.from("lessons").insert({
        title: title.trim(),
        summary: summary.trim(),
        category,
        industry,
        format,
        duration_minutes: Math.max(1, durationMinutes),
        is_published: true,
      });
      await refreshWorkspace();
    },
    [sb, refreshWorkspace]
  );

  const updateSubscriptionTier = useCallback(
    async (businessId: string, tier: Business["subscriptionTier"]) => {
      if (!sb) return;
      await sb
        .from("businesses")
        .update({ subscription_tier: tier })
        .eq("id", businessId);
      await refreshWorkspace();
    },
    [sb, refreshWorkspace]
  );

  const value = useMemo<BusinessDeskContextValue>(
    () => ({
      ...snapshot,
      hydrated,
      supabaseReady,
      loadingData,
      authUserId,
      authEmail,
      lastError,
      clearError,
      activeBusiness,
      accessibleBusinesses,
      activeMembership,
      activeRoles,
      canManage,
      isOwner,
      canSeeMoney,
      liveFlags,
      refreshWorkspace,
      setActiveBusinessId: setActiveBusinessIdState,
      signInWithPassword,
      resetPasswordForEmail,
      updatePassword,
      registerBusiness4Step,
      provisionFirstBusiness,
      redeemInviteForCurrentUser,
      acceptWorkerInvite,
      signOut,
      inviteWorker,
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
    }),
    [
      snapshot,
      hydrated,
      supabaseReady,
      loadingData,
      authUserId,
      authEmail,
      lastError,
      clearError,
      activeBusiness,
      accessibleBusinesses,
      activeMembership,
      activeRoles,
      canManage,
      isOwner,
      canSeeMoney,
      liveFlags,
      refreshWorkspace,
      signInWithPassword,
      resetPasswordForEmail,
      updatePassword,
      registerBusiness4Step,
      provisionFirstBusiness,
      redeemInviteForCurrentUser,
      acceptWorkerInvite,
      signOut,
      inviteWorker,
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
