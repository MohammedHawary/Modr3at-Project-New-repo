import type { LucideIcon } from "lucide-react";
import {
  Activity,
  AlertTriangle,
  ClipboardList,
  Droplets,
  Settings,
  Stethoscope,
  Syringe,
  BarChart3,
} from "lucide-react";
import type { ClinicType } from "@/contexts/MedicalContext";

export const selectClass =
  "w-full h-10 rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export const CLINICS: ClinicType[] = ["داخلية", "خارجية", "طوارئ", "لجنة عليا"];

export type MedicalActiveClinic =
  | ClinicType
  | "stats"
  | "settings"
  | "serum"
  | "blood"
  | "all";

export const clinicIcons: Record<ClinicType, LucideIcon> = {
  "داخلية": Stethoscope,
  "خارجية": Activity,
  "طوارئ": AlertTriangle,
  "لجنة عليا": ClipboardList,
};

export const clinicColors: Record<ClinicType, string> = {
  "داخلية": "text-blue-500",
  "خارجية": "text-emerald-500",
  "طوارئ": "text-red-500",
  "لجنة عليا": "text-amber-500",
};

export const MEDICAL_NAV_ITEMS: {
  id: MedicalActiveClinic;
  label: string;
  icon: LucideIcon;
}[] = [
  { id: "all", label: "الكل", icon: ClipboardList },
  ...CLINICS.map((clinic) => ({ id: clinic, label: clinic, icon: clinicIcons[clinic] })),
  { id: "serum", label: "المصل", icon: Syringe },
  { id: "blood", label: "التبرع بالدم", icon: Droplets },
  { id: "stats", label: "الإحصائيات", icon: BarChart3 },
  { id: "settings", label: "الإعدادات", icon: Settings },
];
