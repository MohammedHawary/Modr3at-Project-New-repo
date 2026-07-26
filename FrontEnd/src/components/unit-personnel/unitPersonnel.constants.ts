import type React from "react";
import {
  Users,
  ClipboardList,
  Gavel,
  BedDouble,
  Building2,
  ShowerHead,
  Stethoscope,
  BarChart3,
  Settings2,
} from "lucide-react";
import type { UnitPersonnelTab } from "./unitPersonnel.types";

export const UNIT_PERSONNEL_NAV_ITEMS: {
  id: UnitPersonnelTab;
  label: string;
  icon: React.ElementType;
}[] = [
  { id: "soldiers", label: "الجنود", icon: Users },
  { id: "attendance", label: "التمامات", icon: ClipboardList },
  { id: "punishments", label: "العقوبات", icon: Gavel },
  { id: "housing", label: "التسكين", icon: BedDouble },
  { id: "barracks", label: "العنابر", icon: Building2 },
  { id: "resources", label: "الموارد", icon: ShowerHead },
  { id: "medical", label: "الطبية", icon: Stethoscope },
  { id: "stats", label: "الإحصائيات", icon: BarChart3 },
  { id: "settings", label: "الإعدادات", icon: Settings2 },
];
