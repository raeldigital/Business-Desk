import {
  CheckSquare,
  ClipboardCheck,
  DollarSign,
  FileBarChart2,
  LayoutDashboard,
  Package,
  Sparkles,
  Users,
} from "lucide-react";

export type DeskTab =
  | "home"
  | "tasks"
  | "checkin"
  | "money"
  | "operations"
  | "review"
  | "growth"
  | "team";

export interface NavItemConfig {
  id: DeskTab;
  label: string;
  short: string;
  icon: React.ElementType;
  /** Easy upgrade hook: add tier or role gates here in one place */
  minTier?: "free" | "growth" | "enterprise";
}

/**
 * Single source of truth for workspace navigation.
 * To add a new module/tab in future versions, add 1 entry here and mount its view in WorkspacePage.
 */
export const DESK_NAV_ITEMS: NavItemConfig[] = [
  { id: "home", label: "Dashboard", short: "Home", icon: LayoutDashboard },
  { id: "tasks", label: "Tasks & Flags", short: "Tasks", icon: CheckSquare },
  { id: "checkin", label: "Daily Check-In", short: "Check-In", icon: ClipboardCheck },
  { id: "money", label: "Orders & Money", short: "Money", icon: DollarSign },
  { id: "operations", label: "Stock & Clients", short: "Stock", icon: Package },
  { id: "review", label: "Weekly Review", short: "Review", icon: FileBarChart2 },
  { id: "growth", label: "AI & Learning", short: "AI", icon: Sparkles },
  { id: "team", label: "Team & Rules", short: "Team", icon: Users },
];
