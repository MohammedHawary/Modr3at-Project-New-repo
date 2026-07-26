import type React from "react";
import {
  AlertTriangle,
  BarChart3,
  Crosshair,
  Dumbbell,
  FileText,
  GraduationCap,
  HandHeart,
  Hash,
  PieChart,
  Settings,
  Shield,
  Stethoscope,
  Users,
  Warehouse,
} from "lucide-react";
import type { LeaderTabId } from "./leader.types";

export const LEADER_SIDEBAR_TABS: { id: LeaderTabId; label: string; icon: React.ElementType; group?: string }[] = [
  { id: "dashboard", label: "لوحة القيادة", icon: BarChart3, group: "رئيسي" },
  { id: "soldiers", label: "الجنود", icon: Users, group: "رئيسي" },
  { id: "security", label: "الأمن", icon: Shield, group: "السجلات" },
  { id: "medical", label: "الطبية", icon: Stethoscope, group: "السجلات" },
  { id: "fitness", label: "اللياقة", icon: Dumbbell, group: "السجلات" },
  { id: "shooting", label: "الرماية", icon: Crosshair, group: "السجلات" },
  { id: "punishments", label: "الجزاءات", icon: AlertTriangle, group: "السجلات" },
  { id: "literacy", label: "محو الأمية", icon: GraduationCap, group: "السجلات" },
  { id: "social", label: "الحالة الاجتماعية", icon: HandHeart, group: "السجلات" },
  { id: "resources", label: "الموارد", icon: Warehouse, group: "السجلات" },
  { id: "stats-numbers", label: "إحصائيات رقمية", icon: Hash, group: "التحليل" },
  { id: "stats-charts", label: "رسوم بيانية", icon: PieChart, group: "التحليل" },
  { id: "reports", label: "التقارير", icon: FileText, group: "التحليل" },
  { id: "settings", label: "الإعدادات", icon: Settings, group: "أخرى" },
];
