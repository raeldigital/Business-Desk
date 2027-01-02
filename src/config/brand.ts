export const BRAND = {
  name: "THE REFINERY",
  tagline: "TRANSFORMATION",
  systemName: "Business Desk",
  domain: "businessconsult.refinery.sbs",
  url: "https://businessconsult.refinery.sbs",
  supportEmail: "businessconsult@refinery.sbs",
  founderName: "Abiola Samuel Omolayo",
  founderTitle: "Founder & CEO, The Refinery",
  logoUrl: "/brand/logo.jpg",
  colors: {
    navy: "#1E2235",
    navyDeep: "#131624",
    navyLight: "#2A304A",
    gold: "#C59B47",
    goldLight: "#DCBA6A",
    bronze: "#5A3E28",
    canvas: "#F7F8FA",
    crimson: "#DC2626",
    amber: "#D97706",
    emerald: "#059669",
  },
  defaultCurrency: "NGN",
  currencies: [
    { code: "NGN", symbol: "₦", label: "Nigerian Naira (₦)" },
    { code: "USD", symbol: "$", label: "US Dollar ($)" },
    { code: "GBP", symbol: "£", label: "British Pound (£)" },
    { code: "EUR", symbol: "€", label: "Euro (€)" },
  ],
  executionSpecialties: [
    "Brand Designer",
    "Graphic Designer",
    "Videographer",
    "Video Editor",
    "Social Media Manager",
    "Copywriter",
  ],
} as const;

export const ROLE_META = {
  ceo: {
    label: "Senior Coach / CEO",
    shortLabel: "CEO",
    description:
      "Consults businesses, produces Consultation Overview & Execution Plan, and oversees full organization health.",
    badgeBg: "bg-amber-500/15 text-amber-800 border-amber-500/30",
  },
  execution_coach: {
    label: "Execution Coach",
    shortLabel: "Exec Coach",
    description:
      "Owns delivery, breaks consultation projects into 1-owner tasks with deadlines, and monitors red flags.",
    badgeBg: "bg-indigo-500/15 text-indigo-800 border-indigo-500/30",
  },
  execution_team: {
    label: "Execution Team",
    shortLabel: "Team",
    description:
      "Designer, videographer, video editor, or social media manager delivering assigned tasks on deadline.",
    badgeBg: "bg-emerald-500/15 text-emerald-800 border-emerald-500/30",
  },
  sales_lead: {
    label: "Sales Team Lead",
    shortLabel: "Sales Lead",
    description:
      "Leads sales operations, defines sales team responsibilities, and tracks leads & closing conversion.",
    badgeBg: "bg-sky-500/15 text-sky-800 border-sky-500/30",
  },
  sales_member: {
    label: "Sales Team",
    shortLabel: "Sales",
    description:
      "Works incoming leads, closes sales, and logs revenue & payments received.",
    badgeBg: "bg-cyan-500/15 text-cyan-800 border-cyan-500/30",
  },
  cko: {
    label: "Chief Knowledge Officer",
    shortLabel: "CKO",
    description:
      "Stewards consulting frameworks, playbooks, and training standards across The Refinery.",
    badgeBg: "bg-purple-500/15 text-purple-800 border-purple-500/30",
  },
  business_owner: {
    label: "Business Owner (Client)",
    shortLabel: "Business Owner",
    description:
      "Runs daily business management: My Day schedule, plan tasks, sales & installment log, and Refinery delivery dates.",
    badgeBg: "bg-stone-500/15 text-stone-800 border-stone-400/40",
  },
} as const;
