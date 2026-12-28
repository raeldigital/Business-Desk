import { INDUSTRY_TEMPLATES } from "@/lib/industry-templates";
import type {
  Business,
  CustomRole,
  DailyCheckIn,
  DeskAuditLog,
  DeskExpense,
  DeskSaleOrder,
  DeskTask,
  DeskUser,
  Goal,
  Membership,
  Project,
} from "@/types/business-desk";

const h = (offsetHours: number) =>
  new Date(Date.now() + offsetHours * 3_600_000).toISOString();

const d = (offsetDays: number) =>
  new Date(Date.now() + offsetDays * 86_400_000).toISOString().slice(0, 10);

export const SEED_BUSINESSES: Business[] = [
  {
    id: "biz-zara-atelier",
    name: "Zara Bello Atelier",
    slug: "zara-bello-atelier",
    industry: "fashion",
    currency: "NGN",
    monthlySalesTarget: 8_000_000,
    staffCanSeeMoney: false, // Demonstrates strict owner money toggle!
    consultantAccessGranted: true, // Owner explicitly granted The Refinery access
    consultantName: "Abiola Samuel Omolayo (The Refinery)",
    workflowStages: INDUSTRY_TEMPLATES.fashion.workflowStages,
    subscriptionTier: "growth",
    ndpaConsentAt: h(-720),
    createdAt: h(-720),
  },
  {
    id: "biz-bistro-lagos",
    name: "Lekki Grill & Bistro",
    slug: "lekki-grill-bistro",
    industry: "restaurant",
    currency: "NGN",
    monthlySalesTarget: 12_000_000,
    staffCanSeeMoney: true,
    consultantAccessGranted: false, // Private — consultant cannot see unless owner toggles on!
    consultantName: "Abiola Samuel Omolayo (The Refinery)",
    workflowStages: INDUSTRY_TEMPLATES.restaurant.workflowStages,
    subscriptionTier: "free",
    ndpaConsentAt: h(-480),
    createdAt: h(-480),
  },
];

export const SEED_DESK_ROLES: CustomRole[] = [
  // Fashion Business roles
  ...INDUSTRY_TEMPLATES.fashion.defaultRoles.map((r) => ({
    id: `role-zara-${r.key}`,
    businessId: "biz-zara-atelier",
    key: r.key,
    name: r.name,
    description: r.description,
    isSystem: true,
  })),
  // Restaurant roles
  ...INDUSTRY_TEMPLATES.restaurant.defaultRoles.map((r) => ({
    id: `role-bistro-${r.key}`,
    businessId: "biz-bistro-lagos",
    key: r.key,
    name: r.name,
    description: r.description,
    isSystem: true,
  })),
];

export const SEED_DESK_USERS: DeskUser[] = [
  {
    id: "u-admin",
    fullName: "Abiola Samuel Omolayo",
    emailOrPhone: "abiola@therefinery.co",
    avatarInitials: "AO",
    isPlatformAdmin: true,
    isConsultant: true,
    createdAt: h(-900),
  },
  {
    id: "u-zara",
    fullName: "Zara Bello",
    emailOrPhone: "zara@zarabello.ng",
    avatarInitials: "ZB",
    createdAt: h(-720),
  },
  {
    id: "u-tunde",
    fullName: "Tunde Adeyemi",
    emailOrPhone: "tunde@zarabello.ng",
    avatarInitials: "TA",
    createdAt: h(-680),
  },
  {
    id: "u-ada",
    fullName: "Adaeze Eze",
    emailOrPhone: "+2348091112233",
    avatarInitials: "AE",
    createdAt: h(-650),
  },
  {
    id: "u-musa",
    fullName: "Musa Ibrahim",
    emailOrPhone: "musa@zarabello.ng",
    avatarInitials: "MI",
    createdAt: h(-640),
  },
  {
    id: "u-chika",
    fullName: "Chika Okafor",
    emailOrPhone: "chika@lekkigrill.ng",
    avatarInitials: "CO",
    createdAt: h(-480),
  },
];

export const SEED_MEMBERSHIPS: Membership[] = [
  {
    id: "mem-zara-owner",
    businessId: "biz-zara-atelier",
    userId: "u-zara",
    roleIds: ["role-zara-owner"],
    status: "active",
    createdAt: h(-720),
  },
  {
    id: "mem-zara-manager",
    businessId: "biz-zara-atelier",
    userId: "u-tunde",
    roleIds: ["role-zara-manager"],
    status: "active",
    createdAt: h(-680),
  },
  // Multi-role staff example: Adaeze handles Sales & Social Media!
  {
    id: "mem-zara-sales",
    businessId: "biz-zara-atelier",
    userId: "u-ada",
    roleIds: ["role-zara-sales", "role-zara-creative"],
    status: "active",
    createdAt: h(-650),
  },
  {
    id: "mem-zara-tailor",
    businessId: "biz-zara-atelier",
    userId: "u-musa",
    roleIds: ["role-zara-production"],
    status: "active",
    createdAt: h(-640),
  },
  // Multi-business login example: Tunde ALSO manages Lekki Grill & Bistro!
  {
    id: "mem-bistro-owner",
    businessId: "biz-bistro-lagos",
    userId: "u-chika",
    roleIds: ["role-bistro-owner"],
    status: "active",
    createdAt: h(-480),
  },
  {
    id: "mem-bistro-manager",
    businessId: "biz-bistro-lagos",
    userId: "u-tunde",
    roleIds: ["role-bistro-manager"],
    status: "active",
    createdAt: h(-400),
  },
];

export const SEED_DESK_GOALS: Goal[] = [
  {
    id: "goal-zara-90",
    businessId: "biz-zara-atelier",
    title: "Hit ₦8M/Month in Bespoke & Ready-to-Wear Orders",
    description: "Deliver Friday fittings on time, push repeat bridal referrals, and keep cash collected above 90% pace.",
    periodDays: 90,
    startDate: d(-25),
    targetDate: d(65),
    targetAmount: 8_000_000,
  },
];

export const SEED_DESK_PROJECTS: Project[] = [
  {
    id: "proj-zara-dec",
    businessId: "biz-zara-atelier",
    goalId: "goal-zara-90",
    title: "December Bridal & Event Capsule Delivery",
    description: "Complete 18 confirmed custom outfits with photo QC proof before delivery.",
    phase: "Phase 1 · Production",
    dueDate: d(14),
  },
  {
    id: "proj-zara-social",
    businessId: "biz-zara-atelier",
    goalId: "goal-zara-90",
    title: "Referrals & Instagram Lookbook Launch",
    description: "Convert warm DM leads and post 4 client fitting reels weekly.",
    phase: "Phase 2 · Growth",
    dueDate: d(20),
  },
];

export const SEED_DESK_TASKS: DeskTask[] = [
  // Missed for 3 days -> triggers Deadline Missed + Manager 2-Day Escalation!
  {
    id: "t-zara-1",
    businessId: "biz-zara-atelier",
    projectId: "proj-zara-dec",
    title: "Finish beadwork & hem QC for Mrs. Balogun bridal reception dress",
    description: "Final fitting promised for Saturday morning.",
    ownerId: "u-musa",
    assignedById: "u-tunde",
    dueAt: h(-60), // 3 days late!
    status: "in_progress",
    repeat: "none",
    sopGuide: "1. Check zipper tension.\n2. Steam press veil.\n3. Upload clear front/back photo proof.",
    createdAt: h(-120),
  },
  // Due in 1 hour -> triggers 2-hour Assignee Reminder!
  {
    id: "t-zara-2",
    businessId: "biz-zara-atelier",
    projectId: "proj-zara-social",
    title: "Follow up 8 pending deposit balances via WhatsApp",
    description: "Confirm pickup date & balance payment method.",
    ownerId: "u-ada",
    assignedById: "u-zara",
    dueAt: h(1.2), // Due in ~72 mins!
    status: "not_started",
    repeat: "daily",
    sopGuide: "1. Send polite balance reminder.\n2. Log promised payment date.\n3. Escalate stalls to Manager.",
    createdAt: h(-16),
  },
  // Creative task awaiting approval
  {
    id: "t-zara-3",
    businessId: "biz-zara-atelier",
    projectId: "proj-zara-social",
    title: "Edit & submit 3 Silk Capsule Instagram reels for approval",
    ownerId: "u-ada",
    assignedById: "u-tunde",
    dueAt: h(18),
    status: "submitted",
    repeat: "weekly",
    proofNote: "3 edited vertical cuts uploaded to Drive folder /Dec-Capsule",
    proofUrl: "https://drive.google.com/example-lookbook",
    requiresApproval: true,
    createdAt: h(-40),
  },
  // Completed task with proof
  {
    id: "t-zara-4",
    businessId: "biz-zara-atelier",
    projectId: "proj-zara-dec",
    title: "Verify fabric inventory & reorder black silk lining",
    ownerId: "u-musa",
    assignedById: "u-tunde",
    dueAt: h(-24),
    status: "done",
    repeat: "weekly",
    proofNote: "Counted 6 rolls left; purchased 4 extra rolls from Balogun market.",
    completedAt: h(-26),
    createdAt: h(-72),
  },
  // Missed task for Owner/Manager visibility & 3-misses demo check-ins
  {
    id: "t-zara-5",
    businessId: "biz-zara-atelier",
    projectId: "proj-zara-dec",
    title: "Record final measurements for Aso-Ebi group (6 clients)",
    ownerId: "u-musa",
    assignedById: "u-tunde",
    dueAt: h(-20),
    status: "not_started",
    repeat: "none",
    createdAt: h(-48),
  },
  // Bistro task (isolated business #2)
  {
    id: "t-bistro-1",
    businessId: "biz-bistro-lagos",
    title: "Morning cold-room stock check & kitchen prep list",
    ownerId: "u-tunde",
    assignedById: "u-chika",
    dueAt: h(3),
    status: "in_progress",
    repeat: "daily",
    sopGuide: "Check chicken, beef, palm oil, and takeaway packs.",
    createdAt: h(-8),
  },
];

export const SEED_CHECK_INS: DailyCheckIn[] = [
  {
    id: "ci-1",
    businessId: "biz-zara-atelier",
    userId: "u-ada",
    checkInDate: d(0),
    fulfilledResponsibilities: true,
    metTodayGoal: true,
    blockerNote: "Waiting on fabric swatch approval for 1 bridal inquiry.",
    actualTasksTotal: 2,
    actualTasksDone: 1,
    createdAt: h(-2),
  },
  {
    id: "ci-2",
    businessId: "biz-zara-atelier",
    userId: "u-musa",
    checkInDate: d(-1),
    fulfilledResponsibilities: false,
    metTodayGoal: false,
    blockerNote: "Power outage delayed industrial embroidery machine for 4 hours.",
    actualTasksTotal: 3,
    actualTasksDone: 1,
    createdAt: h(-26),
  },
];

export const SEED_DESK_ORDERS: DeskSaleOrder[] = [
  {
    id: "ord-zara-1",
    businessId: "biz-zara-atelier",
    customerName: "Mrs. Folake Balogun",
    customerPhone: "+2348023344556",
    description: "Custom Bridal Reception Gown + Veil",
    stageId: "sewing",
    totalAmount: 1_850_000,
    payments: [
      { id: "pay-1", amount: 1_200_000, paidAt: h(-120), method: "transfer", note: "65% deposit" },
    ],
    recordedBy: "u-ada",
    createdAt: h(-120),
  },
  {
    id: "ord-zara-2",
    businessId: "biz-zara-atelier",
    customerName: "Chief (Mrs.) Nkechi Obi",
    customerPhone: "+2348039988776",
    description: "4-Piece Velvet & Silk Ready-to-Wear Bundle",
    stageId: "delivered",
    totalAmount: 1_400_000,
    payments: [
      { id: "pay-2", amount: 1_400_000, paidAt: h(-48), method: "pos", note: "Paid in full" },
    ],
    recordedBy: "u-ada",
    createdAt: h(-60),
  },
  {
    id: "ord-zara-3",
    businessId: "biz-zara-atelier",
    customerName: "Bisi Oladipo Event Group",
    description: "6x Aso-Ebi Reception Outfits",
    stageId: "materials",
    totalAmount: 2_100_000,
    payments: [
      { id: "pay-3", amount: 1_050_000, paidAt: h(-20), method: "transfer", note: "50% mobilization" },
    ],
    recordedBy: "u-zara",
    createdAt: h(-20),
  },
  // Bistro isolated orders
  {
    id: "ord-bistro-1",
    businessId: "biz-bistro-lagos",
    customerName: "Corporate Lunch — Paystack Team",
    description: "45x Executive Grill Boxes",
    stageId: "paid",
    totalAmount: 950_000,
    payments: [
      { id: "pay-b1", amount: 950_000, paidAt: h(-10), method: "transfer" },
    ],
    recordedBy: "u-chika",
    createdAt: h(-12),
  },
];

export const SEED_DESK_EXPENSES: DeskExpense[] = [
  {
    id: "exp-zara-1",
    businessId: "biz-zara-atelier",
    category: "Fabrics & Trims",
    description: "Silk satin rolls, beaded lace & zippers (Balogun market)",
    amount: 680_000,
    spentAt: h(-48),
    isDebt: false,
    recordedBy: "u-zara",
  },
  {
    id: "exp-zara-2",
    businessId: "biz-zara-atelier",
    category: "Power & Generator",
    description: "Workshop diesel & servicing",
    amount: 145_000,
    spentAt: h(-24),
    isDebt: false,
    recordedBy: "u-tunde",
  },
  {
    id: "exp-zara-3",
    businessId: "biz-zara-atelier",
    category: "Supplier Credit",
    description: "Unpaid lace balance owed to Alhaji Fabrics",
    amount: 320_000,
    spentAt: h(-16),
    isDebt: true,
    recordedBy: "u-zara",
  },
];

export const SEED_DESK_AUDIT_LOGS: DeskAuditLog[] = [
  {
    id: "aud-1",
    businessId: "biz-zara-atelier",
    actorId: "u-ada",
    entityType: "payment",
    entityId: "pay-2",
    summary: "Adaeze Eze recorded ₦1,400,000 POS payment for Chief (Mrs.) Nkechi Obi",
    createdAt: h(-48),
  },
  {
    id: "aud-2",
    businessId: "biz-zara-atelier",
    actorId: "u-musa",
    entityType: "task",
    entityId: "t-zara-4",
    summary: "Musa Ibrahim completed 'Verify fabric inventory & reorder black silk lining' with proof",
    createdAt: h(-26),
  },
];
