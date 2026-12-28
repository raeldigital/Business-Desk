import type {
  BaseRoleType,
  IndustryKey,
  TaskRepeat,
  WorkflowStage,
} from "@/types/business-desk";

export interface IndustryTemplate {
  key: IndustryKey;
  label: string;
  tagline: string;
  defaultCurrency: string;
  workflowStages: WorkflowStage[];
  defaultRoles: {
    key: BaseRoleType;
    name: string;
    description: string;
  }[];
  sampleTasks: {
    title: string;
    roleKey: BaseRoleType;
    repeat: TaskRepeat;
    sopGuide: string;
    dueOffsetHours: number;
    requiresApproval?: boolean;
  }[];
}

export const CURRENCIES = [
  { code: "NGN", symbol: "₦", label: "Nigerian Naira (₦)" },
  { code: "USD", symbol: "$", label: "US Dollar ($)" },
  { code: "GBP", symbol: "£", label: "British Pound (£)" },
  { code: "EUR", symbol: "€", label: "Euro (€)" },
  { code: "GHS", symbol: "GH₵", label: "Ghanaian Cedi (GH₵)" },
  { code: "KES", symbol: "KSh", label: "Kenyan Shilling (KSh)" },
] as const;

export const INDUSTRY_TEMPLATES: Record<IndustryKey, IndustryTemplate> = {
  general: {
    key: "general",
    label: "General Business",
    tagline: "Lead → Order → Work → Delivery → Payment",
    defaultCurrency: "NGN",
    workflowStages: [
      { id: "lead", label: "Lead", order: 1 },
      { id: "order", label: "Order", order: 2 },
      { id: "work", label: "Work", order: 3 },
      { id: "delivery", label: "Delivery", order: 4 },
      { id: "payment", label: "Payment", order: 5 },
    ],
    defaultRoles: [
      {
        key: "owner",
        name: "Owner / CEO",
        description: "Sets goals, invites staff, controls money visibility, and reviews health.",
      },
      {
        key: "manager",
        name: "Manager",
        description: "Assigns team tasks, monitors flags, reschedules with reason, and approves work.",
      },
      {
        key: "sales",
        name: "Sales / Front Desk",
        description: "Follows up leads, records orders and payments, and tracks balances.",
      },
      {
        key: "stock",
        name: "Stock / Purchasing",
        description: "Tracks stock levels, reorder alerts, and records purchases.",
      },
      {
        key: "production",
        name: "Production / Service",
        description: "Runs the work queue, finishes jobs on deadline, and reports problems.",
      },
      {
        key: "creative",
        name: "Creative / Social Media",
        description: "Creates content and submits deliverables for manager approval.",
      },
    ],
    sampleTasks: [
      {
        title: "Follow up all open leads & pending customer balances",
        roleKey: "sales",
        repeat: "daily",
        sopGuide: "1. Call every lead older than 24h.\n2. Confirm balance due date.\n3. Log follow-up note.",
        dueOffsetHours: 1.5,
      },
      {
        title: "Post daily offer & respond to inquiries before closing",
        roleKey: "creative",
        repeat: "daily",
        sopGuide: "1. Draft caption with clear CTA.\n2. Submit for manager approval.\n3. Reply to all DMs.",
        dueOffsetHours: 6,
        requiresApproval: true,
      },
      {
        title: "Review team check-ins & clear overdue flags",
        roleKey: "manager",
        repeat: "daily",
        sopGuide: "1. Check who met today's goal.\n2. Follow up blockers.\n3. Reschedule only with a logged reason.",
        dueOffsetHours: 8,
      },
    ],
  },
  fashion: {
    key: "fashion",
    label: "Fashion Business",
    tagline: "Order → Materials → Sewing → Ready → Delivered",
    defaultCurrency: "NGN",
    workflowStages: [
      { id: "order", label: "Order", order: 1 },
      { id: "materials", label: "Materials", order: 2 },
      { id: "sewing", label: "Sewing", order: 3 },
      { id: "ready", label: "Ready", order: 4 },
      { id: "delivered", label: "Delivered", order: 5 },
    ],
    defaultRoles: [
      {
        key: "owner",
        name: "Owner / Creative Director",
        description: "Approves collections, sets monthly targets, and oversees cash flow.",
      },
      {
        key: "manager",
        name: "Workshop Manager",
        description: "Balances tailor workload, flags late outfits, and approves QC.",
      },
      {
        key: "sales",
        name: "Front Desk & Measurements",
        description: "Books fittings, logs client orders, deposits, and pickup reminders.",
      },
      {
        key: "stock",
        name: "Fabric & Trims Buyer",
        description: "Purchases fabrics, zippers, lining, and alerts on low stock.",
      },
      {
        key: "production",
        name: "Lead Tailor / Production",
        description: "Cuts, sews, finishes garments on promised ready date.",
      },
      {
        key: "creative",
        name: "Content & Social Media",
        description: "Shoots finished looks, reels, and manages DM orders.",
      },
    ],
    sampleTasks: [
      {
        title: "Confirm measurements & fabric list for this week's orders",
        roleKey: "sales",
        repeat: "daily",
        sopGuide: "1. Verify bust/waist/length.\n2. Confirm deposit paid (min 60%).\n3. Hand ticket to workshop.",
        dueOffsetHours: 2,
      },
      {
        title: "Complete sewing & pressing for Friday pickup orders",
        roleKey: "production",
        repeat: "daily",
        sopGuide: "1. Check lining & hem finish.\n2. Steam press.\n3. Upload photo proof of finished outfit.",
        dueOffsetHours: 10,
      },
      {
        title: "Restock black satin, invisible zippers & interfacing",
        roleKey: "stock",
        repeat: "weekly",
        sopGuide: "1. Count remaining rolls.\n2. Log purchase receipt in Expenses.\n3. Store by color.",
        dueOffsetHours: 24,
      },
    ],
  },
  restaurant: {
    key: "restaurant",
    label: "Restaurant / Food",
    tagline: "Order → Kitchen → Served or Sent → Paid",
    defaultCurrency: "NGN",
    workflowStages: [
      { id: "order", label: "Order", order: 1 },
      { id: "kitchen", label: "Kitchen", order: 2 },
      { id: "served", label: "Served or Sent", order: 3 },
      { id: "paid", label: "Paid", order: 4 },
    ],
    defaultRoles: [
      {
        key: "owner",
        name: "Owner",
        description: "Monitors daily sales health, food cost, and staff check-ins.",
      },
      {
        key: "manager",
        name: "Shift Manager",
        description: "Runs opening/closing checklists, handles complaints, and approves voids.",
      },
      {
        key: "sales",
        name: "Cashier / Dispatch Desk",
        description: "Logs dine-in/delivery orders, riders, and reconciles cash/POS.",
      },
      {
        key: "stock",
        name: "Kitchen Storekeeper",
        description: "Checks ingredients daily and flags low-stock items before service.",
      },
      {
        key: "production",
        name: "Head Chef / Kitchen",
        description: "Preps station, keeps ticket times under 20 mins, logs waste.",
      },
      {
        key: "creative",
        name: "Social & Promos",
        description: "Shares daily menu specials and follows up corporate lunch orders.",
      },
    ],
    sampleTasks: [
      {
        title: "Morning cold-room & dry-goods stock check",
        roleKey: "stock",
        repeat: "daily",
        sopGuide: "1. Check protein, rice, oil & packaging.\n2. Flag anything below 2-day cover.\n3. Send purchase list.",
        dueOffsetHours: 1.5,
      },
      {
        title: "Reconcile POS, transfer alerts & cash drawer before close",
        roleKey: "sales",
        repeat: "daily",
        sopGuide: "1. Match POS slips to orders.\n2. Record daily expenses.\n3. Submit closing check-in.",
        dueOffsetHours: 8,
      },
    ],
  },
  salon: {
    key: "salon",
    label: "Salon & Spa",
    tagline: "Booking → Service → Payment → Rebooking",
    defaultCurrency: "NGN",
    workflowStages: [
      { id: "booking", label: "Booking", order: 1 },
      { id: "service", label: "Service", order: 2 },
      { id: "payment", label: "Payment", order: 3 },
      { id: "rebooking", label: "Rebooking", order: 4 },
    ],
    defaultRoles: [
      {
        key: "owner",
        name: "Owner / Director",
        description: "Tracks monthly revenue pace, rebooking rate, and team discipline.",
      },
      {
        key: "manager",
        name: "Floor Manager",
        description: "Manages appointment flow, quality, and escalated issues.",
      },
      {
        key: "sales",
        name: "Reception / Booking Desk",
        description: "Confirms bookings, collects deposits, and rebooks clients at checkout.",
      },
      {
        key: "stock",
        name: "Products & Supplies",
        description: "Tracks retail products, extensions, and treatment consumables.",
      },
      {
        key: "production",
        name: "Stylist / Therapist",
        description: "Delivers services on time and logs completed treatment proof.",
      },
      {
        key: "creative",
        name: "Content & Bookings Promo",
        description: "Posts before/after transformations and handles DM bookings.",
      },
    ],
    sampleTasks: [
      {
        title: "Confirm tomorrow's bookings & collect pending deposits",
        roleKey: "sales",
        repeat: "daily",
        sopGuide: "1. Send WhatsApp reminder.\n2. Note late/rescheduled slots.\n3. Fill open chairs.",
        dueOffsetHours: 3,
      },
      {
        title: "Message last week's clients for rebooking & referral offer",
        roleKey: "creative",
        repeat: "weekly",
        sopGuide: "1. Pull client list.\n2. Send polite check-in.\n3. Log confirmed rebookings.",
        dueOffsetHours: 18,
      },
    ],
  },
};

export function formatCurrency(amount: number, currencyCode = "NGN"): string {
  const found = CURRENCIES.find((c) => c.code === currencyCode);
  const symbol = found?.symbol ?? `${currencyCode} `;
  return `${symbol}${Math.round(amount).toLocaleString("en-US")}`;
}
