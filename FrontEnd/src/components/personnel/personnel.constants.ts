import type React from "react";
import { UserPlus, BarChart3, Users, Settings, Archive, ClipboardList, Stethoscope } from "lucide-react";
import type { PersonnelTab } from "./personnel.types";

export const PERSONNEL_NAV_ITEMS: { id: PersonnelTab; label: string; icon: React.ElementType }[] = [
  { id: "soldiers", label: "سجل الجنود", icon: Users },
  { id: "register", label: "تسجيل جندي", icon: UserPlus },
  // { id: "transfers", label: "الترحيلات", icon: Archive },
  { id: "attendance", label: "التمامات", icon: ClipboardList },
  { id: "medical", label: "الطبية", icon: Stethoscope },
  { id: "stats", label: "الإحصائيات", icon: BarChart3 },
  { id: "settings", label: "الإعدادات", icon: Settings },
];
