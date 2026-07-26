import React, { useState, useMemo, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import StatsNumbersCustomizable, {
  type StatSectionData,
} from "@/components/leader/StatsNumbersCustomizable";
import LeaderDashboard from "@/components/leader/LeaderDashboard";
import { Pencil, Check } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  LogOut,
  Search,
  Users,
  Shield,
  Activity,
  Dumbbell,
  GraduationCap,
  Heart,
  HandHeart,
  Crosshair,
  AlertTriangle,
  BarChart3,
  PieChart,
  User,
  MapPin,
  Home,
  Hash,
  Filter,
  X,
  Download,
  ChevronDown,
  ChevronUp,
  Eye,
  FileText,
  Swords,
  Award,
  TrendingUp,
  Building2,
  Briefcase,
  UserCheck,
  Clock,
  Layers,
  Calendar,
  Settings,
  Stethoscope,
  ShieldAlert,
  ShieldCheck,
  ShieldQuestion,
  Menu,
  ChevronRight,
  Warehouse,
  Bed,
  DoorOpen,
  CheckCircle,
  XCircle,
  ChevronLeft as ChevronLeftIcon,
  ShowerHead,
  Paintbrush,
  Printer,
  GripVertical,
  ClipboardCheck,
} from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useTableCustomization } from "@/components/leader/useTableCustomization";
import TableCustomizationPanel from "@/components/leader/TableCustomizationPanel";
import { usePageCustomization } from "@/components/leader/usePageCustomization";
import PageCustomizationPanel from "@/components/leader/PageCustomizationPanel";
import { useMedDialogCustomization } from "@/components/leader/useMedDialogCustomization";
import MedDialogCustomizationPanel from "@/components/leader/MedDialogCustomizationPanel";
import { useDetailCardsCustomization } from "@/components/leader/useDetailCardsCustomization";
import DetailCardsCustomizationPanel from "@/components/leader/DetailCardsCustomizationPanel";
import { useProfileCustomization } from "@/components/leader/useProfileCustomization";
import ProfileCustomizationPanel from "@/components/leader/ProfileCustomizationPanel";
import { useAuth } from "@/contexts/AuthContext";
import {
  useSoldiers,
  type Soldier,
  EGYPTIAN_GOVERNORATES,
} from "@/contexts/SoldiersContext";
import { useUnits } from "@/contexts/UnitsContext";
import { useBarracks } from "@/contexts/BarracksContext";
import { useResources } from "@/contexts/ResourcesContext";
import { usePhases } from "@/contexts/PhasesContext";
import { useMedical } from "@/contexts/MedicalContext";
import { useFitness } from "@/contexts/FitnessContext";
import { useShooting, getGrade } from "@/contexts/ShootingContext";
import { useSecurity, type SecurityStatus } from "@/contexts/SecurityContext";
import { usePunishments } from "@/contexts/PunishmentsContext";
import { useLiteracy } from "@/contexts/LiteracyContext";
import { useSocial } from "@/contexts/SocialContext";
import { useAttendance } from "@/contexts/AttendanceContext";
import SettingsPanel from "@/components/SettingsPanel";
import TablePagination from "@/components/TablePagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart as RPieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line,
} from "recharts";
import * as XLSX from "xlsx";
import ExcelJS from "exceljs";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table as DocxTable,
  TableRow as DocxTableRow,
  TableCell as DocxTableCell,
  AlignmentType,
  WidthType,
  ShadingType,
  PageOrientation,
  HeadingLevel,
} from "docx";

const selectClass =
  "h-9 rounded-lg border border-input bg-background px-3 py-1 text-sm w-full focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors";

type TabId =
  | "dashboard"
  | "soldiers"
  | "security"
  | "medical"
  | "fitness"
  | "shooting"
  | "punishments"
  | "literacy"
  | "social"
  | "resources"
  | "stats-numbers"
  | "stats-charts"
  | "reports"
  | "settings";

const SIDEBAR_TABS: { id: TabId; label: string; icon: any; group?: string }[] =
  [
    { id: "dashboard", label: "لوحة القيادة", icon: BarChart3, group: "رئيسي" },
    { id: "soldiers", label: "الجنود", icon: Users, group: "رئيسي" },
    { id: "security", label: "الأمن", icon: Shield, group: "السجلات" },
    { id: "medical", label: "الطبية", icon: Stethoscope, group: "السجلات" },
    { id: "fitness", label: "اللياقة", icon: Dumbbell, group: "السجلات" },
    { id: "shooting", label: "الرماية", icon: Crosshair, group: "السجلات" },
    {
      id: "punishments",
      label: "الجزاءات",
      icon: AlertTriangle,
      group: "السجلات",
    },
    {
      id: "literacy",
      label: "محو الأمية",
      icon: GraduationCap,
      group: "السجلات",
    },
    {
      id: "social",
      label: "الحالة الاجتماعية",
      icon: HandHeart,
      group: "السجلات",
    },
    { id: "resources", label: "الموارد", icon: Warehouse, group: "السجلات" },
    {
      id: "stats-numbers",
      label: "إحصائيات رقمية",
      icon: Hash,
      group: "التحليل",
    },
    {
      id: "stats-charts",
      label: "رسوم بيانية",
      icon: PieChart,
      group: "التحليل",
    },
    { id: "reports", label: "التقارير", icon: FileText, group: "التحليل" },
    { id: "settings", label: "الإعدادات", icon: Settings, group: "أخرى" },
  ];

const COLORS = [
  "hsl(var(--primary))",
  "#22c55e",
  "#3b82f6",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#06b6d4",
  "#ec4899",
  "#14b8a6",
  "#f97316",
  "#6366f1",
  "#84cc16",
  "#e11d48",
  "#0ea5e9",
  "#a855f7",
];

const statusConfig: Record<
  SecurityStatus,
  { label: string; color: string; icon: any }
> = {
  متابع: {
    label: "متابع",
    color: "bg-destructive/15 text-destructive border-destructive/30",
    icon: ShieldAlert,
  },
  فحص: {
    label: "فحص",
    color: "bg-primary/15 text-primary border-primary/30",
    icon: ShieldQuestion,
  },
  "غير متابع": {
    label: "غير متابع",
    color: "bg-accent text-accent-foreground border-border",
    icon: ShieldCheck,
  },
};

/* ═══════════════════════════════════════════════════════════════════════
   STAT CARD
   ═══════════════════════════════════════════════════════════════════════ */
const StatCard = ({
  label,
  value,
  icon: Icon,
  color,
  subtitle,
}: {
  label: string;
  value: number | string;
  icon: any;
  color: string;
  subtitle?: string;
}) => (
  <div className="relative overflow-hidden bg-card border border-border rounded-2xl p-5 hover:border-primary/30 transition-all group">
    <div className="flex items-start justify-between">
      <div className="space-y-1">
        <p className="text-3xl font-bold font-heading text-foreground">
          {value}
        </p>
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        {subtitle && (
          <p className="text-xs text-muted-foreground/70">{subtitle}</p>
        )}
      </div>
      <div className={`p-3 rounded-xl ${color} bg-opacity-15`}>
        <Icon className="w-6 h-6" />
      </div>
    </div>
    <div
      className={`absolute bottom-0 left-0 right-0 h-1 ${color} bg-opacity-30 opacity-0 group-hover:opacity-100 transition-opacity`}
    />
  </div>
);

/* ═══════════════════════════════════════════════════════════════════════
   RESOURCE TREE NODES (extracted to avoid hooks-in-render issues)
   ═══════════════════════════════════════════════════════════════════════ */
const ResourceSubUnitNode = ({
  sub,
  ResStats,
}: {
  sub: any;
  ResStats: any;
}) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="mr-6 border-r-2 border-border pr-4 py-2">
      <button
        onClick={() => setOpen(!open)}
        className="w-full bg-card border border-border rounded-xl p-4 text-right hover:border-primary/30 transition-colors"
      >
        <div className="flex items-center gap-2 mb-2">
          {open ? (
            <ChevronDown className="w-4 h-4 text-primary" />
          ) : (
            <ChevronLeftIcon className="w-4 h-4 text-primary" />
          )}
          <Shield className="w-5 h-5 text-primary" />
          <span className="font-bold text-foreground">{sub.name}</span>
          <span className="text-sm text-muted-foreground mr-auto">
            ({sub.barracks.length} عنبر)
          </span>
        </div>
        <ResStats
          wb={sub.workingBeds}
          db={sub.brokenBeds}
          wl={sub.workingLockers}
          dl={sub.brokenLockers}
          extra={{
            tT: sub.tT,
            tB: sub.tB,
            uT: sub.uT,
            uB: sub.uB,
            sT: sub.sT,
            sB: sub.sB,
            cT: sub.cT,
            cB: sub.cB,
          }}
        />
      </button>
      {open && (
        <div className="mt-2 flex flex-col gap-2">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 mr-8">
            {sub.barracks.map((b: any) => {
              const hasDamage = b.brokenBeds > 0 || b.brokenLockers > 0;
              return (
                <div
                  key={b.id}
                  className={`border-r-2 ${hasDamage ? "border-destructive" : "border-border"} pr-3`}
                >
                  <div className="bg-card border border-border rounded-lg p-3 h-full">
                    <div className="flex items-center gap-2 mb-1">
                      <Warehouse
                        className={`w-5 h-5 ${hasDamage ? "text-destructive" : "text-primary"}`}
                      />
                      <span className="font-bold text-foreground">
                        {b.name}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        (قوة: {b.capacity})
                      </span>
                    </div>
                    <ResStats
                      wb={b.capacity - b.brokenBeds}
                      db={b.brokenBeds}
                      wl={b.capacity - b.brokenLockers}
                      dl={b.brokenLockers}
                      compact
                    />
                  </div>
                </div>
              );
            })}
          </div>
          {sub.bathrooms.length > 0 && (
            <div className="mr-8 border-r-2 border-border pr-4 py-2">
              <h4 className="text-sm font-bold text-foreground flex items-center gap-2 mb-2">
                <ShowerHead className="w-4 h-4 text-primary" /> الحمامات (
                {sub.bathrooms.length})
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {sub.bathrooms.map((bath: any) => (
                  <div
                    key={bath.id}
                    className="bg-card border border-border rounded-lg p-3 space-y-1"
                  >
                    <span className="text-sm font-bold text-foreground">
                      {bath.name}
                    </span>
                    <div className="flex flex-wrap gap-3 text-xs">
                      <span>
                        مراحيض:{" "}
                        <span className="text-emerald-500">
                          {bath.toilets.total - bath.toilets.broken}
                        </span>
                        {bath.toilets.broken > 0 && (
                          <span className="text-destructive">
                            {" "}
                            / {bath.toilets.broken} تالف
                          </span>
                        )}
                      </span>
                      <span>
                        مباول:{" "}
                        <span className="text-emerald-500">
                          {bath.urinals.total - bath.urinals.broken}
                        </span>
                        {bath.urinals.broken > 0 && (
                          <span className="text-destructive">
                            {" "}
                            / {bath.urinals.broken} تالف
                          </span>
                        )}
                      </span>
                      <span>
                        أحواض:{" "}
                        <span className="text-emerald-500">
                          {bath.sinks.total - bath.sinks.broken}
                        </span>
                        {bath.sinks.broken > 0 && (
                          <span className="text-destructive">
                            {" "}
                            / {bath.sinks.broken} تالف
                          </span>
                        )}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {sub.customItems.length > 0 && (
            <div className="mr-8 border-r-2 border-border pr-4 py-2">
              <h4 className="text-sm font-bold text-foreground flex items-center gap-2 mb-2">
                <AlertTriangle className="w-4 h-4 text-primary" /> أعطال أخرى (
                {sub.customItems.length})
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {sub.customItems.map((ci: any) => (
                  <div
                    key={ci.id}
                    className="bg-card border border-border rounded-lg p-2.5 text-center"
                  >
                    <p className="text-xs font-bold text-foreground">
                      {ci.name}
                    </p>
                    <p className="text-xs">
                      <span className="text-emerald-500">
                        {ci.total - ci.broken} صالح
                      </span>{" "}
                      •{" "}
                      <span className="text-destructive">{ci.broken} تالف</span>
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const ResourceUnitNode = ({ unit, ResStats }: { unit: any; ResStats: any }) => {
  const [open, setOpen] = useState(false);
  return (
    <Card className="overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full p-5 text-right hover:bg-muted/30 transition-colors"
      >
        <div className="flex items-center gap-3 mb-3">
          {open ? (
            <ChevronDown className="w-5 h-5 text-primary" />
          ) : (
            <ChevronLeftIcon className="w-5 h-5 text-primary" />
          )}
          <Building2 className="w-7 h-7 text-primary" />
          <span className="text-xl font-extrabold text-foreground">
            {unit.name}
          </span>
          <span className="text-sm text-muted-foreground mr-auto">
            ({unit.subUnits.length} أجنحة/كتائب • {unit.hangarCount} عنبر)
          </span>
        </div>
        <ResStats
          wb={unit.workingBeds}
          db={unit.brokenBeds}
          wl={unit.workingLockers}
          dl={unit.brokenLockers}
          extra={{
            tT: unit.tT,
            tB: unit.tB,
            uT: unit.uT,
            uB: unit.uB,
            sT: unit.sT,
            sB: unit.sB,
            cT: unit.cT,
            cB: unit.cB,
          }}
        />
      </button>
      {open && (
        <div className="p-4 flex flex-col gap-2 bg-muted/20">
          {unit.subs.map((sub: any) => (
            <ResourceSubUnitNode key={sub.id} sub={sub} ResStats={ResStats} />
          ))}
        </div>
      )}
    </Card>
  );
};

const Leader = () => {
  const { logout } = useAuth();
  const { soldiers } = useSoldiers();
  const { units } = useUnits();
  const { barracks } = useBarracks();
  const { bathrooms, customItems } = useResources();
  const { phases, selectedPhaseId, setSelectedPhaseId } = usePhases();
  const { visits, dismissals, serumRecords, bloodDonations } = useMedical();
  const { tests: fitnessTests } = useFitness();
  const { tests: shootingTests, types: shootingTypes } = useShooting();
  const { records: securityRecords, getSecurityRecord } = useSecurity();
  const { punishmentRecords } = usePunishments();
  const {
    courses: litCourses,
    enrollments: litEnrollments,
    progress: litProgress,
  } = useLiteracy();
  const { statusTypes: socialTypes, records: socialRecords } = useSocial();
  const { attendanceTypes } = useAttendance();
  const [supplyItems, setSupplyItems] = useState<
    { id: string; name: string }[]
  >([]);
  const [supplyDistributions, setSupplyDistributions] = useState<
    {
      id: string;
      soldierId: string;
      supplyItemId: string;
      distributed: boolean;
      distributedAt: string | null;
    }[]
  >([]);
  useEffect(() => {
    (async () => {
      const [{ data: items }, { data: dists }] = await Promise.all([
        supabase.from("supply_items").select("*").order("sort_order"),
        supabase.from("supply_distributions").select("*"),
      ]);
      if (items)
        setSupplyItems(items.map((i: any) => ({ id: i.id, name: i.name })));
      if (dists)
        setSupplyDistributions(
          dists.map((d: any) => ({
            id: d.id,
            soldierId: d.soldier_id,
            supplyItemId: d.supply_item_id,
            distributed: d.distributed,
            distributedAt: d.distributed_at,
          })),
        );
    })();
  }, []);
  const navigate = useNavigate();

  const [tab, setTab] = useState<TabId>("dashboard");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [statsEditMode, setStatsEditMode] = useState(false);

  // Shared filters
  const [search, setSearch] = useState("");
  const [filterPhase, setFilterPhase] = useState<string>("");
  const [filterUnit, setFilterUnit] = useState<string>("");
  const [filterSubUnit, setFilterSubUnit] = useState<string>("");
  const [filterAttendance, setFilterAttendance] = useState<string>("");
  const [filterWeapon, setFilterWeapon] = useState<string>("");
  const [filterGov, setFilterGov] = useState<string>("");
  const [filterReligion, setFilterReligion] = useState<string>("");
  const [filterMarital, setFilterMarital] = useState<string>("");
  const [filterEconomic, setFilterEconomic] = useState<string>("");
  const [filterSocialStatus, setFilterSocialStatus] = useState<string>("");
  const [filterSecurity, setFilterSecurity] = useState<string>("");
  const [filterSpecialization, setFilterSpecialization] = useState<string>("");
  const [showFilters, setShowFilters] = useState(false);

  // Soldiers tab — extended filters
  const [filterSecondaryAtt, setFilterSecondaryAtt] = useState<string>("");
  const [filterBarracks, setFilterBarracks] = useState<string>("");
  const [filterQualification, setFilterQualification] = useState<string>("");
  const [filterLiteracy, setFilterLiteracy] = useState<string>(""); // "enrolled" | "not"
  const [filterMedical, setFilterMedical] = useState<string>(""); // "committee" | "emergency" | "visited" | "none"
  const [filterShootGrade, setFilterShootGrade] = useState<string>("");
  const [filterFitLevel, setFilterFitLevel] = useState<string>("");
  const [filterMinPct, setFilterMinPct] = useState<string>("");
  const [filterMaxPct, setFilterMaxPct] = useState<string>("");
  const [showSoldiersFilters, setShowSoldiersFilters] = useState(false);
  const [soldiersFiltersOrder, setSoldiersFiltersOrder] = useState<string[]>(
    () => {
      try {
        return JSON.parse(
          localStorage.getItem("leader_soldiers_filters_order") || "[]",
        );
      } catch {
        return [];
      }
    },
  );
  React.useEffect(() => {
    localStorage.setItem(
      "leader_soldiers_filters_order",
      JSON.stringify(soldiersFiltersOrder),
    );
  }, [soldiersFiltersOrder]);

  // Pagination
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [secPage, setSecPage] = useState(1);
  const [secPageSize, setSecPageSize] = useState(10);
  const [secFilterUnit, setSecFilterUnit] = useState("");
  const [secFilterStatus, setSecFilterStatus] = useState("");
  const [secSearchQuery, setSecSearchQuery] = useState("");
  const [medPage, setMedPage] = useState(1);
  const [medPageSize, setMedPageSize] = useState(10);
  const [fitPage, setFitPage] = useState(1);
  const [fitPageSize, setFitPageSize] = useState(10);
  const [fitSearchQuery, setFitSearchQuery] = useState("");
  const [shootPage, setShootPage] = useState(1);
  const [shootPageSize, setShootPageSize] = useState(10);
  const [shootSearchQuery, setShootSearchQuery] = useState("");
  const [punishPage, setPunishPage] = useState(1);
  const [punishPageSize, setPunishPageSize] = useState(10);
  const [punishSearchQuery, setPunishSearchQuery] = useState("");
  const [socialPage, setSocialPage] = useState(1);
  const [socialPageSize, setSocialPageSize] = useState(10);
  const [socialSearchQuery, setSocialSearchQuery] = useState("");
  const [socialFilterUnit, setSocialFilterUnit] = useState("");
  const [socialFilterStatus, setSocialFilterStatus] = useState("");
  const [socialDetailRec, setSocialDetailRec] = useState<{
    rec: any;
    soldier: any;
  } | null>(null);
  const [litPage, setLitPage] = useState(1);
  const [litPageSize, setLitPageSize] = useState(10);
  const [litFilterCourse, setLitFilterCourse] = useState("");
  const [litFilterUnit, setLitFilterUnit] = useState("");
  const [litFilterLevel, setLitFilterLevel] = useState("");
  const [litSearchQuery, setLitSearchQuery] = useState("");
  const [litDetailSoldierId, setLitDetailSoldierId] = useState<string | null>(
    null,
  );

  // Table customization per tab
  const secCustom = useTableCustomization("security");
  const medCustom = useTableCustomization("medical");
  const fitCustom = useTableCustomization("fitness");
  const shootCustom = useTableCustomization("shooting");
  const punishCustom = useTableCustomization("punishments");
  const litCustom = useTableCustomization("literacy");
  const soldiersCustom = useTableCustomization("soldiers");

  // Page-level customization per tab
  const secPageCustom = usePageCustomization("security");
  const medPageCustom = usePageCustomization("medical");
  const fitPageCustom = usePageCustomization("fitness");
  const shootPageCustom = usePageCustomization("shooting");
  const punishPageCustom = usePageCustomization("punishments");
  const litPageCustom = usePageCustomization("literacy");
  const soldiersPageCustom = usePageCustomization("soldiers");
  const detailCardsCustom = useDetailCardsCustomization();
  const profileCustom = useProfileCustomization();
  const medDialogCustom = useMedDialogCustomization();

  // Medical sub-filters
  const [medFilterClinic, setMedFilterClinic] = useState("");
  const [medFilterUnit, setMedFilterUnit] = useState("");
  const [medSearchQuery, setMedSearchQuery] = useState("");
  const [medResultFilter, setMedResultFilter] = useState<
    "" | "pending" | "done"
  >("");
  const [medHistorySoldier, setMedHistorySoldier] = useState<string | null>(
    null,
  );

  // Shooting sub-filters & detail dialog
  const [shootFilterUnit, setShootFilterUnit] = useState("");
  const [shootFilterType, setShootFilterType] = useState("");
  const [shootFilterGrade, setShootFilterGrade] = useState("");
  const [shootDetailSoldier, setShootDetailSoldier] = useState<Soldier | null>(
    null,
  );

  // Fitness sub-filters & detail dialog
  const [fitFilterUnit, setFitFilterUnit] = useState("");
  const [fitFilterLevel, setFitFilterLevel] = useState("");
  const [fitFilterMinPct, setFitFilterMinPct] = useState("");
  const [fitFilterMaxPct, setFitFilterMaxPct] = useState("");
  const [fitDetailSoldier, setFitDetailSoldier] = useState<Soldier | null>(
    null,
  );

  // Profile dialog (eye view)
  const [profileSoldier, setProfileSoldier] = useState<Soldier | null>(null);
  // Personal file dialog (full dossier)
  const [personalFileSoldier, setPersonalFileSoldier] =
    useState<Soldier | null>(null);

  // Helpers
  const getUnitName = (id: string) =>
    units.find((u) => u.id === id)?.name || "—";
  const getSubUnitName = (unitId: string, subId?: string) => {
    if (!subId) return "—";
    return (
      units.find((u) => u.id === unitId)?.subUnits.find((s) => s.id === subId)
        ?.name || "—"
    );
  };
  const getBarracksName = (id?: string) =>
    id ? barracks.find((b) => b.id === id)?.name || "—" : "—";
  const getPhaseName = (id: string) => {
    const p = phases.find((p) => p.id === id);
    return p ? `${p.name} ${p.year}` : "—";
  };

  const uniqueWeapons = useMemo(
    () => [...new Set(soldiers.map((s) => s.weapon).filter(Boolean))],
    [soldiers],
  );
  const uniqueSpecs = useMemo(
    () => [...new Set(soldiers.map((s) => s.specialization).filter(Boolean))],
    [soldiers],
  );

  // Filtered soldiers (shared - used by all tabs)
  const filtered = useMemo(() => {
    return soldiers.filter((s) => {
      if (filterPhase && s.phaseId !== filterPhase) return false;
      if (selectedPhaseId && !filterPhase && s.phaseId !== selectedPhaseId)
        return false;
      if (filterUnit && s.unitId !== filterUnit) return false;
      if (filterSubUnit && s.subUnitId !== filterSubUnit) return false;
      if (
        filterAttendance &&
        s.attendance !== filterAttendance &&
        s.secondaryAttendance !== filterAttendance
      )
        return false;
      if (filterWeapon && s.weapon !== filterWeapon) return false;
      if (filterGov && s.governorate !== filterGov) return false;
      if (filterReligion && s.religion !== filterReligion) return false;
      if (filterMarital && s.maritalStatus !== filterMarital) return false;
      if (filterEconomic && s.economicStatus !== filterEconomic) return false;
      if (filterSocialStatus) {
        const recs = socialRecords.filter((r) => r.soldierId === s.id);
        if (filterSocialStatus === "none") {
          if (recs.length > 0) return false;
        } else if (!recs.some((r) => r.statusTypeId === filterSocialStatus))
          return false;
      }
      if (filterSpecialization && s.specialization !== filterSpecialization)
        return false;
      if (filterSecurity) {
        const rec = securityRecords.find((r) => r.soldierId === s.id);
        if (filterSecurity === "غير متابع" && rec && rec.status !== "غير متابع")
          return false;
        if (filterSecurity === "none" && rec) return false;
        if (
          filterSecurity !== "غير متابع" &&
          filterSecurity !== "none" &&
          (!rec || rec.status !== filterSecurity)
        )
          return false;
      }
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        if (
          !s.name.toLowerCase().includes(q) &&
          !s.militaryNumber.includes(q) &&
          !s.registryNumber.includes(q)
        )
          return false;
      }
      return true;
    });
  }, [
    soldiers,
    filterPhase,
    selectedPhaseId,
    filterUnit,
    filterSubUnit,
    filterAttendance,
    filterWeapon,
    filterGov,
    filterReligion,
    filterMarital,
    filterEconomic,
    filterSocialStatus,
    filterSecurity,
    filterSpecialization,
    search,
    securityRecords,
    socialRecords,
  ]);

  // Soldiers tab — extra filters layered on top of `filtered`
  const soldiersFiltered = useMemo(() => {
    return filtered.filter((s) => {
      if (filterSecondaryAtt && s.secondaryAttendance !== filterSecondaryAtt)
        return false;
      if (filterBarracks && s.barracksId !== filterBarracks) return false;
      if (filterQualification && s.specialization !== filterQualification)
        return false;
      if (filterLiteracy) {
        const enrolled = litEnrollments.some((e) => e.soldierId === s.id);
        if (filterLiteracy === "enrolled" && !enrolled) return false;
        if (filterLiteracy === "not" && enrolled) return false;
      }
      if (filterMedical) {
        const myVisits = visits.filter((v) => v.soldierId === s.id);
        if (filterMedical === "none" && myVisits.length > 0) return false;
        if (filterMedical === "visited" && myVisits.length === 0) return false;
        if (
          filterMedical === "committee" &&
          !myVisits.some((v) => v.clinic?.includes("لجنة"))
        )
          return false;
        if (
          filterMedical === "emergency" &&
          !myVisits.some((v) => v.clinic?.includes("طوارئ"))
        )
          return false;
      }
      if (filterShootGrade) {
        const myTests = shootingTests.filter((t) => t.soldierId === s.id);
        if (myTests.length === 0) return false;
        const last = [...myTests].sort((a, b) =>
          (b.date || "").localeCompare(a.date || ""),
        )[0];
        const type = shootingTypes.find((t) => t.id === last.shootingTypeId);
        if (!type) return false;
        const grade = getGrade(last.score, type);
        if (grade !== filterShootGrade) return false;
      }
      const needsFit = filterFitLevel || filterMinPct || filterMaxPct;
      if (needsFit) {
        const myFit = fitnessTests.filter((t) => t.soldierId === s.id);
        if (myFit.length === 0) return false;
        const last = [...myFit].sort((a, b) =>
          (b.date || "").localeCompare(a.date || ""),
        )[0];
        const pct = last?.overallPercent;
        if (pct == null) return false;
        if (filterMinPct && pct < Number(filterMinPct)) return false;
        if (filterMaxPct && pct > Number(filterMaxPct)) return false;
        if (filterFitLevel) {
          const lvl = pct >= 70 ? "أ" : pct >= 50 ? "ب" : "ج";
          if (lvl !== filterFitLevel) return false;
        }
      }
      return true;
    });
  }, [
    filtered,
    filterSecondaryAtt,
    filterBarracks,
    filterQualification,
    filterLiteracy,
    filterMedical,
    filterShootGrade,
    filterFitLevel,
    filterMinPct,
    filterMaxPct,
    litEnrollments,
    visits,
    shootingTests,
    shootingTypes,
    fitnessTests,
  ]);

  const activeFiltersCount = [
    filterPhase,
    filterUnit,
    filterSubUnit,
    filterAttendance,
    filterWeapon,
    filterGov,
    filterReligion,
    filterMarital,
    filterEconomic,
    filterSocialStatus,
    filterSecurity,
    filterSpecialization,
  ].filter(Boolean).length;
  const soldiersExtraFiltersCount = [
    filterSecondaryAtt,
    filterBarracks,
    filterQualification,
    filterLiteracy,
    filterMedical,
    filterShootGrade,
    filterFitLevel,
    filterMinPct,
    filterMaxPct,
  ].filter(Boolean).length;
  const subUnitsForUnit = filterUnit
    ? units.find((u) => u.id === filterUnit)?.subUnits || []
    : [];

  const clearFilters = () => {
    setFilterPhase("");
    setFilterUnit("");
    setFilterSubUnit("");
    setFilterAttendance("");
    setFilterWeapon("");
    setFilterGov("");
    setFilterReligion("");
    setFilterMarital("");
    setFilterEconomic("");
    setFilterSocialStatus("");
    setFilterSecurity("");
    setFilterSpecialization("");
    setSearch("");
    setPage(1);
  };

  const clearSoldiersExtraFilters = () => {
    setFilterSecondaryAtt("");
    setFilterBarracks("");
    setFilterQualification("");
    setFilterLiteracy("");
    setFilterMedical("");
    setFilterShootGrade("");
    setFilterFitLevel("");
    setFilterMinPct("");
    setFilterMaxPct("");
    setPage(1);
  };

  // Dashboard stats
  const dashStats = useMemo(() => {
    const total = filtered.length;
    const present = filtered.filter((s) => s.attendance === "حاضر").length;
    const medVisits = visits.filter((v) =>
      filtered.some((s) => s.id === v.soldierId),
    ).length;
    const fitTests = fitnessTests.filter((t) =>
      filtered.some((s) => s.id === t.soldierId),
    ).length;
    const shootTests = shootingTests.filter((t) =>
      filtered.some((s) => s.id === t.soldierId),
    ).length;
    const secMonitored = securityRecords.filter(
      (r) => r.status === "متابع" && filtered.some((s) => s.id === r.soldierId),
    ).length;
    const secInspected = securityRecords.filter(
      (r) => r.status === "فحص" && filtered.some((s) => s.id === r.soldierId),
    ).length;
    const punishments = punishmentRecords.filter((p) =>
      filtered.some((s) => s.id === p.soldierId),
    ).length;
    const transferred = filtered.filter(
      (s) => s.transferUnit && s.transferUnit.trim(),
    ).length;
    const activePhases = phases.filter((p) => p.status === "active").length;
    return {
      total,
      present,
      medVisits,
      fitTests,
      shootTests,
      secMonitored,
      secInspected,
      punishments,
      transferred,
      activePhases,
    };
  }, [
    filtered,
    visits,
    fitnessTests,
    shootingTests,
    securityRecords,
    punishmentRecords,
    phases,
  ]);

  // Stats data
  const statsData = useMemo(() => {
    const byUnit: Record<string, number> = {};
    const byGov: Record<string, number> = {};
    const byWeapon: Record<string, number> = {};
    const byReligion: Record<string, number> = {};
    const byMarital: Record<string, number> = {};
    const byEconomic: Record<string, number> = {};
    const byAttendance: Record<string, number> = {};
    const bySpec: Record<string, number> = {};
    filtered.forEach((s) => {
      const uName = getUnitName(s.unitId);
      byUnit[uName] = (byUnit[uName] || 0) + 1;
      if (s.governorate) byGov[s.governorate] = (byGov[s.governorate] || 0) + 1;
      if (s.weapon) byWeapon[s.weapon] = (byWeapon[s.weapon] || 0) + 1;
      byReligion[s.religion] = (byReligion[s.religion] || 0) + 1;
      byMarital[s.maritalStatus] = (byMarital[s.maritalStatus] || 0) + 1;
      if (s.economicStatus)
        byEconomic[s.economicStatus] = (byEconomic[s.economicStatus] || 0) + 1;
      const att = s.attendance || "بدون";
      byAttendance[att] = (byAttendance[att] || 0) + 1;
      if (s.secondaryAttendance) {
        const secAtt = s.secondaryAttendance + " (فرعي)";
        byAttendance[secAtt] = (byAttendance[secAtt] || 0) + 1;
      }
      if (s.specialization)
        bySpec[s.specialization] = (bySpec[s.specialization] || 0) + 1;
    });
    const toArr = (obj: Record<string, number>) =>
      Object.entries(obj)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value);
    const ensureKeys = (obj: Record<string, number>, keys: string[]) => {
      keys.forEach((k) => {
        if (!(k in obj)) obj[k] = 0;
      });
    };
    ensureKeys(byReligion, ["مسلم", "مسيحي"]);
    ensureKeys(byMarital, ["أعزب", "متزوج", "أخرى"]);
    ensureKeys(byEconomic, ["ميسور", "متوسط", "محدود"]);
    attendanceTypes.forEach((t) => {
      if (!(t.name in byAttendance)) byAttendance[t.name] = 0;
    });
    return {
      byUnit: toArr(byUnit),
      byGov: toArr(byGov),
      byWeapon: toArr(byWeapon),
      byReligion: toArr(byReligion),
      byMarital: toArr(byMarital),
      byEconomic: toArr(byEconomic),
      byAttendance: toArr(byAttendance),
      bySpec: toArr(bySpec),
    };
  }, [filtered, units, attendanceTypes]);

  // Export helper
  const exportExcel = async (
    data: Record<string, string>[],
    filename: string,
  ) => {
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet("بيانات", { views: [{ rightToLeft: true }] });
    const keys = data.length > 0 ? Object.keys(data[0]) : [];
    ws.columns = keys.map((k) => ({
      header: k,
      key: k,
      width: k === "م" ? 5 : 20,
    }));
    data.forEach((row) => ws.addRow(row));
    ws.eachRow((row, rowIdx) => {
      row.eachCell((cell) => {
        cell.alignment = {
          horizontal: "right",
          vertical: "middle",
          readingOrder: "rtl",
          wrapText: true,
        };
        cell.font = { name: "Arial", size: 11, bold: rowIdx === 1 };
      });
    });
    const buf = await wb.xlsx.writeBuffer();
    const blob = new Blob([buf], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${filename}.xlsx`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Generic Word export — RTL landscape table from key/value rows
  const exportWord = async (
    data: Record<string, string>[],
    filename: string,
    titleText?: string,
  ) => {
    if (!data.length) return;
    const headers = Object.keys(data[0]);
    const cellW = (
      text: string,
      opts: { bold?: boolean; shaded?: boolean; width?: number } = {},
    ) =>
      new DocxTableCell({
        width: opts.width
          ? { size: opts.width, type: WidthType.DXA }
          : undefined,
        shading: opts.shaded
          ? { fill: "1f2937", type: ShadingType.CLEAR, color: "auto" }
          : undefined,
        margins: { top: 60, bottom: 60, left: 80, right: 80 },
        children: String(text ?? "-")
          .split("\n")
          .map(
            (line) =>
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                bidirectional: true,
                children: [
                  new TextRun({
                    text: line,
                    bold: !!opts.bold,
                    color: opts.shaded ? "FFFFFF" : "000000",
                    rightToLeft: true,
                    font: "Arial",
                    size: 16,
                  }),
                ],
              }),
          ),
      });
    const totalW = 15400;
    const mW = 500;
    const restW = Math.floor(
      (totalW - (headers.includes("م") ? mW : 0)) /
        Math.max(1, headers.length - (headers.includes("م") ? 1 : 0)),
    );
    const widths = headers.map((h) => (h === "م" ? mW : restW));
    const rows: DocxTableRow[] = [
      new DocxTableRow({
        tableHeader: true,
        children: headers.map((h, i) =>
          cellW(h, { bold: true, shaded: true, width: widths[i] }),
        ),
      }),
    ];
    data.forEach((row) => {
      rows.push(
        new DocxTableRow({
          children: headers.map((h, i) =>
            cellW(row[h] ?? "", { width: widths[i] }),
          ),
        }),
      );
    });
    const table = new DocxTable({
      width: { size: totalW, type: WidthType.DXA },
      columnWidths: widths,
      visuallyRightToLeft: true,
      rows,
    });
    const title = new Paragraph({
      alignment: AlignmentType.CENTER,
      bidirectional: true,
      spacing: { after: 200 },
      children: [
        new TextRun({
          text: `${titleText || filename} (${data.length})`,
          bold: true,
          size: 32,
          rightToLeft: true,
          font: "Arial",
        }),
      ],
    });
    const subtitle = new Paragraph({
      alignment: AlignmentType.CENTER,
      bidirectional: true,
      spacing: { after: 200 },
      children: [
        new TextRun({
          text: `تاريخ التصدير: ${new Date().toLocaleDateString("ar-EG")}`,
          rightToLeft: true,
          font: "Arial",
          size: 20,
        }),
      ],
    });
    const doc = new Document({
      styles: { default: { document: { run: { font: "Arial", size: 18 } } } },
      sections: [
        {
          properties: {
            page: {
              size: {
                width: 11906,
                height: 16838,
                orientation: PageOrientation.LANDSCAPE,
              },
              margin: { top: 720, right: 720, bottom: 720, left: 720 },
            },
          },
          children: [title, subtitle, table],
        },
      ],
    });
    const blob = await Packer.toBlob(doc);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${filename}.docx`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Word landscape table export — soldier rows with all related details inline
  const exportSoldiersWord = async () => {
    if (soldiersFiltered.length === 0) return;
    const fmtDate = (d?: string) => d || "-";
    const runTime = (s: number) =>
      s ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : "-";
    const cell = (
      text: string,
      opts: { bold?: boolean; shaded?: boolean; width?: number } = {},
    ) =>
      new DocxTableCell({
        width: opts.width
          ? { size: opts.width, type: WidthType.DXA }
          : undefined,
        shading: opts.shaded
          ? { fill: "1f2937", type: ShadingType.CLEAR, color: "auto" }
          : undefined,
        margins: { top: 60, bottom: 60, left: 80, right: 80 },
        children: String(text ?? "-")
          .split("\n")
          .map(
            (line) =>
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                bidirectional: true,
                children: [
                  new TextRun({
                    text: line,
                    bold: !!opts.bold,
                    color: opts.shaded ? "FFFFFF" : "000000",
                    rightToLeft: true,
                    font: "Arial",
                    size: 16,
                  }),
                ],
              }),
          ),
      });

    // Base columns: always present
    const headers: string[] = [
      "م",
      "رقم السجل",
      "الاسم",
      "الرقم العسكري",
      "الوحدة",
    ];
    type ColExtractor = (s: any, idx: number) => string;
    const extractors: ColExtractor[] = [
      (_s, i) => String(i + 1),
      (s) => s.registryNumber || "-",
      (s) => s.name,
      (s) => s.militaryNumber || "-",
      (s) => getUnitName(s.unitId),
    ];

    const addCol = (name: string, fn: ColExtractor) => {
      headers.push(name);
      extractors.push(fn);
    };

    if (filterSubUnit)
      addCol("الجناح", (s) => getSubUnitName(s.unitId, s.subUnitId));
    if (filterBarracks) addCol("العنبر", (s) => getBarracksName(s.barracksId));
    if (filterWeapon) addCol("السلاح", (s) => s.weapon || "-");
    if (filterSpecialization) addCol("التخصص", (s) => s.specialization || "-");
    if (filterReligion) addCol("الديانة", (s) => s.religion || "-");
    if (filterGov) addCol("المحافظة", (s) => s.governorate || "-");
    if (filterMarital) addCol("ح. اجتماعية", (s) => s.maritalStatus || "-");
    if (filterEconomic) addCol("ح. اقتصادية", (s) => s.economicStatus || "-");
    if (filterAttendance) addCol("التمام الرئيسي", (s) => s.attendance || "-");
    if (filterSecondaryAtt)
      addCol("التمام الفرعي", (s) => s.secondaryAttendance || "-");
    if (filterPhase) addCol("الدفعة", (s) => getPhaseName(s.phaseId));

    if (
      filterFitLevel ||
      filterMinPct ||
      filterMaxPct ||
      filterQualification === "fitness"
    ) {
      const maxFit = Math.max(
        1,
        ...soldiersFiltered.map(
          (s) => fitnessTests.filter((t) => t.soldierId === s.id).length,
        ),
      );
      for (let i = 0; i < maxFit; i++) {
        const idx = i;
        const label = maxFit === 1 ? "النسبة %" : `النسبة ${idx + 1} %`;
        addCol(label, (s) => {
          const sFit = fitnessTests.filter((t) => t.soldierId === s.id);
          const t = sFit[idx];
          return t && t.overallPercent != null ? `${t.overallPercent}%` : "-";
        });
      }
    }
    if (filterShootGrade || filterQualification === "shooting") {
      addCol("نتائج الرماية", (s) => {
        const sSh = shootingTests.filter((t) => t.soldierId === s.id);
        return sSh.length
          ? sSh
              .map(
                (t) =>
                  `${fmtDate(t.date)}: ${shootingTypes.find((x) => x.id === t.shootingTypeId)?.name || "-"} = ${t.score}`,
              )
              .join("\n")
          : "-";
      });
    }
    if (filterMedical) {
      addCol("الزيارات الطبية", (s) => {
        const sMed = visits.filter((v) => v.soldierId === s.id);
        return sMed.length
          ? sMed
              .map(
                (v) =>
                  `${fmtDate(v.date)} [${v.clinic}]: ${v.diagnosis || "-"}${v.treatment ? " — " + v.treatment : ""}${v.medicalStatus ? " (" + v.medicalStatus + ")" : ""}`,
              )
              .join("\n")
          : "-";
      });
      addCol("اللجنة العليا", (s) => {
        const sDism = dismissals.filter((d) => d.soldierId === s.id);
        return sDism.length
          ? sDism
              .map(
                (d) =>
                  `${fmtDate(d.scheduledDate)}: ${d.reason || "-"}${d.result ? " → " + d.result : ""}`,
              )
              .join("\n")
          : "-";
      });
    }
    if (filterLiteracy) {
      addCol("محو الأمية", (s) => {
        const sLit = litEnrollments.filter((e) => e.soldierId === s.id);
        return sLit.length
          ? sLit
              .map((e) => {
                const c =
                  litCourses.find((c) => c.id === e.courseId)?.name || "-";
                const pr = litProgress.filter((p) => p.enrollmentId === e.id);
                const last = pr.length
                  ? ` — آخر: ${pr[pr.length - 1].step} ${pr[pr.length - 1].score}/${pr[pr.length - 1].maxScore}`
                  : "";
                return `${c} (${e.status})${last}`;
              })
              .join("\n")
          : "-";
      });
    }
    if (filterSocialStatus) {
      addCol("الحالات الاجتماعية", (s) => {
        const sSoc = socialRecords.filter((r) => r.soldierId === s.id);
        return sSoc.length
          ? sSoc
              .map(
                (r) =>
                  `${fmtDate(r.date)}: ${socialTypes.find((x) => x.id === r.statusTypeId)?.name || "-"}${r.notes ? " — " + r.notes : ""}`,
              )
              .join("\n")
          : "-";
      });
    }
    if (filterSecurity) {
      addCol("الموقف الأمني", (s) => {
        const sSec = securityRecords.find((r) => r.soldierId === s.id);
        return sSec
          ? `${sSec.status}${sSec.notes ? " — " + sSec.notes : ""}`
          : "-";
      });
    }

    // "م" column narrow, others share remaining width
    const totalW = 15400;
    const mW = 500;
    const restW = Math.floor((totalW - mW) / Math.max(1, headers.length - 1));
    const widths = headers.map((h) => (h === "م" ? mW : restW));

    const rows: DocxTableRow[] = [
      new DocxTableRow({
        tableHeader: true,
        children: headers.map((h, i) =>
          cell(h, { bold: true, shaded: true, width: widths[i] }),
        ),
      }),
    ];

    soldiersFiltered.forEach((s, idx) => {
      const values = extractors.map((fn) => fn(s, idx));
      rows.push(
        new DocxTableRow({
          children: values.map((v, i) => cell(v, { width: widths[i] })),
        }),
      );
    });

    const table = new DocxTable({
      width: { size: totalW, type: WidthType.DXA },
      columnWidths: widths,
      visuallyRightToLeft: true,
      rows,
    });

    const title = new Paragraph({
      alignment: AlignmentType.CENTER,
      bidirectional: true,
      spacing: { after: 200 },
      children: [
        new TextRun({
          text: `تقرير الجنود المفلترين (${soldiersFiltered.length})`,
          bold: true,
          size: 32,
          rightToLeft: true,
          font: "Arial",
        }),
      ],
    });
    const subtitle = new Paragraph({
      alignment: AlignmentType.CENTER,
      bidirectional: true,
      spacing: { after: 200 },
      children: [
        new TextRun({
          text: `تاريخ التصدير: ${new Date().toLocaleDateString("ar-EG")}`,
          rightToLeft: true,
          font: "Arial",
          size: 20,
        }),
      ],
    });

    const doc = new Document({
      styles: { default: { document: { run: { font: "Arial", size: 18 } } } },
      sections: [
        {
          properties: {
            page: {
              size: {
                width: 11906,
                height: 16838,
                orientation: PageOrientation.LANDSCAPE,
              },
              margin: { top: 720, right: 720, bottom: 720, left: 720 },
            },
          },
          children: [title, subtitle, table],
        },
      ],
    });
    const blob = await Packer.toBlob(doc);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `تقرير_الجنود_${soldiersFiltered.length}.docx`;
    a.click();
    URL.revokeObjectURL(url);
  };
  const getSoldierProfile = (s: Soldier) => {
    const med = visits
      .filter((v) => v.soldierId === s.id)
      .sort((a, b) => b.date.localeCompare(a.date));
    const dis = dismissals
      .filter((d) => d.soldierId === s.id)
      .sort((a, b) => b.scheduledDate.localeCompare(a.scheduledDate));
    const fit = fitnessTests
      .filter((t) => t.soldierId === s.id)
      .sort((a, b) => b.date.localeCompare(a.date));
    const shoot = shootingTests
      .filter((t) => t.soldierId === s.id)
      .sort((a, b) => b.date.localeCompare(a.date));
    const sec = securityRecords.find((r) => r.soldierId === s.id);
    const punish = punishmentRecords
      .filter((p) => p.soldierId === s.id)
      .sort((a, b) => b.date.localeCompare(a.date));
    return { med, dis, fit, shoot, sec, punish };
  };

  const getTabHeader = () => {
    const t = SIDEBAR_TABS.find((x) => x.id === tab);
    return { label: t?.label || "", Icon: t?.icon || BarChart3 };
  };
  const { label: headerLabel, Icon: HeaderIcon } = getTabHeader();

  const filterTabs: TabId[] = ["soldiers", "stats-charts", "reports"];
  const showFilterBar = filterTabs.includes(tab);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  // Group tabs by group
  const tabGroups = useMemo(() => {
    const groups: { name: string; tabs: typeof SIDEBAR_TABS }[] = [];
    SIDEBAR_TABS.forEach((t) => {
      const g = groups.find((g) => g.name === t.group);
      if (g) g.tabs.push(t);
      else groups.push({ name: t.group || "", tabs: [t] });
    });
    return groups;
  }, []);

  // ─── RENDER ───
  return (
    <div className="h-screen bg-background flex overflow-hidden" dir="rtl">
      {/* ═══ SIDEBAR ═══ */}
      <aside
        className={`${sidebarCollapsed ? "w-[72px]" : "w-60"} bg-card border-l border-border flex flex-col shrink-0 sticky top-0 h-screen transition-all duration-300`}
      >
        {/* Logo */}
        <div
          className={`border-b border-border ${sidebarCollapsed ? "p-3" : "p-4"}`}
        >
          <div className="flex items-center gap-3 justify-center">
            <div className="w-10 h-10 rounded-xl gradient-gold-static flex items-center justify-center shrink-0">
              <Award className="w-5 h-5 text-primary-foreground" />
            </div>
            {!sidebarCollapsed && (
              <div className="flex-1 min-w-0">
                <h1 className="font-heading text-base font-bold text-foreground truncate">
                  القائد
                </h1>
                <p className="text-[10px] text-muted-foreground">
                  مركز القيادة والتحكم
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-2 overflow-y-auto space-y-3">
          {tabGroups.map((group) => (
            <div key={group.name}>
              {!sidebarCollapsed && (
                <p className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-wider px-3 mb-1">
                  {group.name}
                </p>
              )}
              <div className="space-y-0.5">
                {group.tabs.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setTab(item.id)}
                    title={sidebarCollapsed ? item.label : undefined}
                    className={`w-full flex items-center gap-2.5 ${sidebarCollapsed ? "justify-center px-2" : "px-3"} py-2 rounded-xl text-sm transition-all ${
                      tab === item.id
                        ? "bg-primary text-primary-foreground font-bold shadow-md"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    <item.icon className="w-4 h-4 shrink-0" />
                    {!sidebarCollapsed && (
                      <span className="truncate">{item.label}</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div
          className={`border-t border-border ${sidebarCollapsed ? "p-2" : "p-2"} space-y-0.5`}
        >
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className={`w-full flex items-center gap-2.5 ${sidebarCollapsed ? "justify-center" : ""} px-3 py-2 rounded-xl text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-all`}
          >
            <Menu className="w-4 h-4 shrink-0" />
            {!sidebarCollapsed && <span>طي القائمة</span>}
          </button>
          <button
            onClick={() => navigate("/")}
            className={`w-full flex items-center gap-2.5 ${sidebarCollapsed ? "justify-center" : ""} px-3 py-2 rounded-xl text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-all`}
          >
            <Home className="w-4 h-4 shrink-0" />
            {!sidebarCollapsed && <span>الرئيسية</span>}
          </button>
          <button
            onClick={handleLogout}
            className={`w-full flex items-center gap-2.5 ${sidebarCollapsed ? "justify-center" : ""} px-3 py-2 rounded-xl text-sm text-destructive hover:bg-destructive/10 transition-all`}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!sidebarCollapsed && <span>خروج</span>}
          </button>
        </div>
      </aside>

      {/* ═══ MAIN ═══ */}
      <main className="flex-1 h-screen flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="z-40 border-b border-border bg-card/95 backdrop-blur-xl px-6 h-14 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <HeaderIcon className="w-5 h-5 text-primary" />
            <h2 className="font-heading text-lg font-bold text-foreground">
              {headerLabel}
            </h2>
            {tab !== "dashboard" &&
              tab !== "settings" &&
              tab !== "stats-numbers" && (
                <Badge variant="secondary" className="text-[10px] font-normal">
                  عرض فقط
                </Badge>
              )}
            {tab === "stats-numbers" && (
              <Button
                variant={statsEditMode ? "default" : "outline"}
                size="sm"
                className="h-7 text-xs"
                onClick={() => setStatsEditMode(!statsEditMode)}
              >
                {statsEditMode ? (
                  <Check className="w-3 h-3 ml-1" />
                ) : (
                  <Pencil className="w-3 h-3 ml-1" />
                )}
                {statsEditMode ? "تم" : "تخصيص"}
              </Button>
            )}
          </div>
          <div className="flex items-center gap-3">
            {/* Single customization icon for all tabs that have customization */}
            {[
              "soldiers",
              "security",
              "medical",
              "fitness",
              "shooting",
              "punishments",
              "literacy",
            ].includes(tab) && (
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    title="تخصيص المظهر"
                  >
                    <Paintbrush className="w-4 h-4" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent
                  className="w-auto p-2 flex flex-col gap-1"
                  align="end"
                  dir="rtl"
                >
                  {tab === "soldiers" && (
                    <>
                      <PageCustomizationPanel
                        config={soldiersPageCustom.config}
                        updateCards={soldiersPageCustom.updateCards}
                        updateFilters={soldiersPageCustom.updateFilters}
                        resetAll={soldiersPageCustom.resetAll}
                      />
                      <TableCustomizationPanel
                        config={soldiersCustom.config}
                        columns={[
                          { key: "num", label: "#" },
                          { key: "name", label: "الاسم" },
                          { key: "milNum", label: "الرقم العسكري" },
                          { key: "weapon", label: "السلاح" },
                          { key: "unit", label: "الوحدة" },
                          { key: "subUnit", label: "الجناح" },
                          { key: "barracks", label: "العنبر" },
                          { key: "att", label: "نوع التمام" },
                          { key: "summary", label: "نبذة" },
                          { key: "_actions", label: "" },
                        ]}
                        updateColumn={soldiersCustom.updateColumn}
                        updateGlobal={soldiersCustom.updateGlobal}
                        resetAll={soldiersCustom.resetAll}
                      />
                    </>
                  )}
                  {tab === "security" && (
                    <>
                      <PageCustomizationPanel
                        config={secPageCustom.config}
                        updateCards={secPageCustom.updateCards}
                        updateFilters={secPageCustom.updateFilters}
                        resetAll={secPageCustom.resetAll}
                      />
                      <TableCustomizationPanel
                        config={secCustom.config}
                        columns={[
                          { key: "num", label: "#" },
                          { key: "name", label: "الاسم" },
                          { key: "milNum", label: "الرقم العسكري" },
                          { key: "unit", label: "الوحدة" },
                          { key: "gov", label: "المحافظة" },
                          { key: "status", label: "الحالة" },
                          { key: "notes", label: "ملاحظات" },
                        ]}
                        updateColumn={secCustom.updateColumn}
                        updateGlobal={secCustom.updateGlobal}
                        resetAll={secCustom.resetAll}
                      />
                    </>
                  )}
                  {tab === "medical" && (
                    <>
                      <PageCustomizationPanel
                        config={medPageCustom.config}
                        updateCards={medPageCustom.updateCards}
                        updateFilters={medPageCustom.updateFilters}
                        resetAll={medPageCustom.resetAll}
                      />
                      <TableCustomizationPanel
                        config={medCustom.config}
                        columns={[
                          { key: "num", label: "#" },
                          { key: "name", label: "الجندي" },
                          { key: "milNum", label: "الرقم العسكري" },
                          { key: "unit", label: "الوحدة" },
                          { key: "داخلية", label: "داخلية" },
                          { key: "خارجية", label: "خارجية" },
                          { key: "طوارئ", label: "طوارئ" },
                          { key: "لجنة عليا", label: "لجنة عليا" },
                          { key: "total", label: "الإجمالي" },
                        ]}
                        updateColumn={medCustom.updateColumn}
                        updateGlobal={medCustom.updateGlobal}
                        resetAll={medCustom.resetAll}
                      />
                    </>
                  )}
                  {tab === "fitness" && (
                    <>
                      <PageCustomizationPanel
                        config={fitPageCustom.config}
                        updateCards={fitPageCustom.updateCards}
                        updateFilters={fitPageCustom.updateFilters}
                        resetAll={fitPageCustom.resetAll}
                      />
                      <TableCustomizationPanel
                        config={fitCustom.config}
                        columns={[
                          { key: "num", label: "#" },
                          { key: "name", label: "الجندي" },
                          { key: "milNum", label: "الرقم العسكري" },
                          { key: "pushups", label: "ضغط" },
                          { key: "situps", label: "بطن" },
                          { key: "pullups", label: "عقلة" },
                          { key: "run", label: "ضاحية" },
                          { key: "pct", label: "النسبة" },
                          { key: "level", label: "المستوى" },
                          { key: "count", label: "العدد" },
                        ]}
                        updateColumn={fitCustom.updateColumn}
                        updateGlobal={fitCustom.updateGlobal}
                        resetAll={fitCustom.resetAll}
                      />
                    </>
                  )}
                  {tab === "shooting" && (
                    <>
                      <PageCustomizationPanel
                        config={shootPageCustom.config}
                        updateCards={shootPageCustom.updateCards}
                        updateFilters={shootPageCustom.updateFilters}
                        resetAll={shootPageCustom.resetAll}
                      />
                      <TableCustomizationPanel
                        config={shootCustom.config}
                        columns={[
                          { key: "num", label: "#" },
                          { key: "name", label: "الجندي" },
                          { key: "milNum", label: "الرقم العسكري" },
                          { key: "att", label: "التمام" },
                          ...shootingTypes.map((st) => ({
                            key: st.id,
                            label: st.name,
                          })),
                          { key: "perf", label: "الأداء" },
                        ]}
                        updateColumn={shootCustom.updateColumn}
                        updateGlobal={shootCustom.updateGlobal}
                        resetAll={shootCustom.resetAll}
                      />
                    </>
                  )}
                  {tab === "punishments" && (
                    <>
                      <PageCustomizationPanel
                        config={punishPageCustom.config}
                        updateCards={punishPageCustom.updateCards}
                        updateFilters={punishPageCustom.updateFilters}
                        resetAll={punishPageCustom.resetAll}
                      />
                      <TableCustomizationPanel
                        config={punishCustom.config}
                        columns={[
                          { key: "num", label: "#" },
                          { key: "name", label: "الجندي" },
                          { key: "milNum", label: "الرقم العسكري" },
                          { key: "type", label: "النوع" },
                          { key: "reason", label: "السبب" },
                          { key: "date", label: "التاريخ" },
                          { key: "notes", label: "ملاحظات" },
                        ]}
                        updateColumn={punishCustom.updateColumn}
                        updateGlobal={punishCustom.updateGlobal}
                        resetAll={punishCustom.resetAll}
                      />
                    </>
                  )}
                  {tab === "literacy" && (
                    <>
                      <PageCustomizationPanel
                        config={litPageCustom.config}
                        updateCards={litPageCustom.updateCards}
                        updateFilters={litPageCustom.updateFilters}
                        resetAll={litPageCustom.resetAll}
                      />
                      <TableCustomizationPanel
                        config={litCustom.config}
                        columns={[
                          { key: "num", label: "#" },
                          { key: "name", label: "الاسم" },
                          { key: "milNum", label: "الرقم العسكري" },
                          { key: "unit", label: "الوحدة" },
                          { key: "courses", label: "الدورات" },
                          { key: "level", label: "المستوى" },
                          { key: "steps", label: "خطوات التقدم" },
                        ]}
                        updateColumn={litCustom.updateColumn}
                        updateGlobal={litCustom.updateGlobal}
                        resetAll={litCustom.resetAll}
                      />
                    </>
                  )}
                </PopoverContent>
              </Popover>
            )}
            {phases.length > 0 &&
              (() => {
                const years = [...new Set(phases.map((p) => p.year))]
                  .sort()
                  .reverse();
                const selectedPhase = phases.find(
                  (p) => p.id === selectedPhaseId,
                );
                const filterYear = selectedPhase?.year || years[0] || "";
                const yearPhases = phases.filter((p) => p.year === filterYear);
                return (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">
                      السنة:
                    </span>
                    <select
                      value={filterYear}
                      onChange={(e) => {
                        const first = phases.find(
                          (p) => p.year === e.target.value,
                        );
                        if (first) setSelectedPhaseId(first.id);
                      }}
                      className="h-8 rounded-lg border border-input bg-background px-3 text-sm"
                    >
                      {years.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                    <span className="text-xs text-muted-foreground">
                      الدفعة:
                    </span>
                    <select
                      value={selectedPhaseId || ""}
                      onChange={(e) => setSelectedPhaseId(e.target.value)}
                      className="h-8 rounded-lg border border-input bg-background px-3 text-sm"
                    >
                      {yearPhases.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name.replace(` - ${p.year}`, "")}{" "}
                          {p.status === "ended" ? "(منتهية)" : ""}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              })()}
          </div>
        </header>

        <div className="flex-1 p-4 space-y-3 overflow-y-auto">
          {/* filter bar removed */}

          {/* ═══════ DASHBOARD ═══════ */}
          {tab === "dashboard" && (
            <LeaderDashboard
              filtered={filtered}
              soldiers={soldiers}
              units={units}
              phases={phases}
              visits={visits}
              dismissals={dismissals}
              fitnessTests={fitnessTests}
              shootingTests={shootingTests}
              shootingTypes={shootingTypes}
              securityRecords={securityRecords}
              punishmentRecords={punishmentRecords}
              litEnrollments={litEnrollments}
              litCourses={litCourses}
              attendanceTypes={attendanceTypes}
              barracks={barracks}
              selectedPhaseId={selectedPhaseId}
              filterPhase={filterPhase}
              getUnitName={getUnitName}
            />
          )}

          {/* ═══════ SOLDIERS TABLE ═══════ */}
          {tab === "soldiers" &&
            (() => {
              const availableBarracks = filterUnit
                ? barracks.filter((b) => {
                    const subs =
                      units.find((u) => u.id === filterUnit)?.subUnits || [];
                    return subs.some((su) => su.id === b.subUnitId);
                  })
                : barracks;
              const SHOOT_GRADES = [
                "ممتاز",
                "جيد جداً",
                "جيد",
                "مقبول",
                "ضعيف",
              ];

              return (
                <div className="space-y-4">
                  {/* ═══ Comprehensive Search & Filters ═══ */}
                  <div className="bg-card border border-border rounded-2xl p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="flex items-center gap-2 text-sm font-medium text-foreground shrink-0">
                        <Filter className="w-4 h-4 text-primary" />
                        البحث والفلترة
                        {activeFiltersCount + soldiersExtraFiltersCount > 0 && (
                          <Badge variant="secondary" className="text-xs">
                            {activeFiltersCount + soldiersExtraFiltersCount}
                          </Badge>
                        )}
                      </div>
                      <div className="relative flex-1">
                        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          value={search}
                          onChange={(e) => {
                            setSearch(e.target.value);
                            setPage(1);
                          }}
                          placeholder="بحث بالاسم أو الرقم العسكري أو رقم السجل..."
                          className="pr-10 h-9"
                        />
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-9 text-xs gap-1 shrink-0"
                        onClick={() => setShowSoldiersFilters((v) => !v)}
                      >
                        {showSoldiersFilters ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                        {showSoldiersFilters ? "إخفاء الفلاتر" : "عرض الفلاتر"}
                      </Button>
                      {activeFiltersCount + soldiersExtraFiltersCount > 0 && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-9 text-xs text-destructive gap-1 shrink-0"
                          onClick={() => {
                            clearFilters();
                            clearSoldiersExtraFilters();
                          }}
                        >
                          <X className="w-3.5 h-3.5" />
                          مسح الكل
                        </Button>
                      )}
                    </div>

                    {showSoldiersFilters &&
                      (() => {
                        const filterItems: {
                          id: string;
                          node: React.ReactNode;
                        }[] = [
                          {
                            id: "weapon",
                            node: (
                              <select
                                value={filterWeapon}
                                onChange={(e) => {
                                  setFilterWeapon(e.target.value);
                                  setPage(1);
                                }}
                                className={selectClass}
                              >
                                <option value="">كل الأسلحة</option>
                                {uniqueWeapons.map((w) => (
                                  <option key={w} value={w}>
                                    {w}
                                  </option>
                                ))}
                              </select>
                            ),
                          },
                          {
                            id: "attendance",
                            node: (
                              <select
                                value={filterAttendance}
                                onChange={(e) => {
                                  setFilterAttendance(e.target.value);
                                  setFilterSecondaryAtt("");
                                  setPage(1);
                                }}
                                className={selectClass}
                              >
                                <option value="">كل التمامات</option>
                                {attendanceTypes
                                  .filter((t) => !t.parentId)
                                  .map((t) => (
                                    <option key={t.id} value={t.name}>
                                      {t.name}
                                    </option>
                                  ))}
                              </select>
                            ),
                          },
                          {
                            id: "secondaryAtt",
                            node: (
                              <select
                                value={filterSecondaryAtt}
                                onChange={(e) => {
                                  setFilterSecondaryAtt(e.target.value);
                                  setPage(1);
                                }}
                                className={selectClass}
                                disabled={!filterAttendance}
                              >
                                <option value="">
                                  {filterAttendance
                                    ? "كل التمامات الفرعية"
                                    : "اختر التمام أولاً"}
                                </option>
                                {(() => {
                                  const parent = attendanceTypes.find(
                                    (t) =>
                                      t.name === filterAttendance &&
                                      !t.parentId,
                                  );
                                  const subs = parent
                                    ? attendanceTypes.filter(
                                        (t) => t.parentId === parent.id,
                                      )
                                    : [];
                                  return subs.map((t) => (
                                    <option key={t.id} value={t.name}>
                                      {t.name}
                                    </option>
                                  ));
                                })()}
                              </select>
                            ),
                          },
                          {
                            id: "unit",
                            node: (
                              <select
                                value={filterUnit}
                                onChange={(e) => {
                                  setFilterUnit(e.target.value);
                                  setFilterSubUnit("");
                                  setFilterBarracks("");
                                  setPage(1);
                                }}
                                className={selectClass}
                              >
                                <option value="">كل الوحدات</option>
                                {units.map((u) => (
                                  <option key={u.id} value={u.id}>
                                    {u.name}
                                  </option>
                                ))}
                              </select>
                            ),
                          },
                          {
                            id: "subUnit",
                            node: (
                              <select
                                value={filterSubUnit}
                                onChange={(e) => {
                                  setFilterSubUnit(e.target.value);
                                  setPage(1);
                                }}
                                className={selectClass}
                                disabled={!filterUnit}
                              >
                                <option value="">كل الكتائب/الأجنحة</option>
                                {subUnitsForUnit.map((su) => (
                                  <option key={su.id} value={su.id}>
                                    {su.name}
                                  </option>
                                ))}
                              </select>
                            ),
                          },
                          {
                            id: "barracks",
                            node: (
                              <select
                                value={filterBarracks}
                                onChange={(e) => {
                                  setFilterBarracks(e.target.value);
                                  setPage(1);
                                }}
                                className={selectClass}
                              >
                                <option value="">كل العنابر</option>
                                {availableBarracks.map((b) => (
                                  <option key={b.id} value={b.id}>
                                    {b.name}
                                  </option>
                                ))}
                              </select>
                            ),
                          },
                          {
                            id: "specialization",
                            node: (
                              <select
                                value={filterSpecialization}
                                onChange={(e) => {
                                  setFilterSpecialization(e.target.value);
                                  setPage(1);
                                }}
                                className={selectClass}
                              >
                                <option value="">كل التخصصات</option>
                                {uniqueSpecs.map((sp) => (
                                  <option key={sp} value={sp}>
                                    {sp}
                                  </option>
                                ))}
                              </select>
                            ),
                          },
                          {
                            id: "qualification",
                            node: (
                              <select
                                value={filterQualification}
                                onChange={(e) => {
                                  setFilterQualification(e.target.value);
                                  setPage(1);
                                }}
                                className={selectClass}
                              >
                                <option value="">كل المؤهلات</option>
                                {uniqueSpecs.map((sp) => (
                                  <option key={sp} value={sp}>
                                    {sp}
                                  </option>
                                ))}
                              </select>
                            ),
                          },
                          {
                            id: "literacy",
                            node: (
                              <select
                                value={filterLiteracy}
                                onChange={(e) => {
                                  setFilterLiteracy(e.target.value);
                                  setPage(1);
                                }}
                                className={selectClass}
                              >
                                <option value="">محو الأمية — الكل</option>
                                <option value="enrolled">
                                  مسجل في محو أمية
                                </option>
                                <option value="not">غير مسجل</option>
                              </select>
                            ),
                          },
                          {
                            id: "medical",
                            node: (
                              <select
                                value={filterMedical}
                                onChange={(e) => {
                                  setFilterMedical(e.target.value);
                                  setPage(1);
                                }}
                                className={selectClass}
                              >
                                <option value="">الحالة الطبية — الكل</option>
                                <option value="visited">زار العيادة</option>
                                <option value="committee">لجنة عليا</option>
                                <option value="emergency">طوارئ</option>
                                <option value="none">بدون زيارات</option>
                              </select>
                            ),
                          },
                          {
                            id: "shootGrade",
                            node: (
                              <select
                                value={filterShootGrade}
                                onChange={(e) => {
                                  setFilterShootGrade(e.target.value);
                                  setPage(1);
                                }}
                                className={selectClass}
                              >
                                <option value="">كل درجات الرماية</option>
                                {SHOOT_GRADES.map((g) => (
                                  <option key={g} value={g}>
                                    {g}
                                  </option>
                                ))}
                              </select>
                            ),
                          },
                          {
                            id: "security",
                            node: (
                              <select
                                value={filterSecurity}
                                onChange={(e) => {
                                  setFilterSecurity(e.target.value);
                                  setPage(1);
                                }}
                                className={selectClass}
                              >
                                <option value="">كل الحالات الأمنية</option>
                                <option value="متابع">متابع</option>
                                <option value="فحص">فحص</option>
                                <option value="غير متابع">غير متابع</option>
                              </select>
                            ),
                          },
                          {
                            id: "marital",
                            node: (
                              <select
                                value={filterMarital}
                                onChange={(e) => {
                                  setFilterMarital(e.target.value);
                                  setPage(1);
                                }}
                                className={selectClass}
                              >
                                <option value="">كل الحالات الاجتماعية</option>
                                <option value="أعزب">أعزب</option>
                                <option value="متزوج">متزوج</option>
                                <option value="أخرى">أخرى</option>
                              </select>
                            ),
                          },
                          {
                            id: "economic",
                            node: (
                              <select
                                value={filterEconomic}
                                onChange={(e) => {
                                  setFilterEconomic(e.target.value);
                                  setPage(1);
                                }}
                                className={selectClass}
                              >
                                <option value="">كل الحالات الاقتصادية</option>
                                <option value="ميسور">ميسور</option>
                                <option value="متوسط">متوسط</option>
                                <option value="محدود">محدود</option>
                              </select>
                            ),
                          },
                          {
                            id: "socialStatus",
                            node: (
                              <select
                                value={filterSocialStatus}
                                onChange={(e) => {
                                  setFilterSocialStatus(e.target.value);
                                  setPage(1);
                                }}
                                className={selectClass}
                              >
                                <option value="">
                                  كل الحالات الاجتماعية (مسجلة)
                                </option>
                                <option value="none">بدون حالة مسجلة</option>
                                {socialTypes.map((t) => (
                                  <option key={t.id} value={t.id}>
                                    {t.name}
                                  </option>
                                ))}
                              </select>
                            ),
                          },
                          {
                            id: "religion",
                            node: (
                              <select
                                value={filterReligion}
                                onChange={(e) => {
                                  setFilterReligion(e.target.value);
                                  setPage(1);
                                }}
                                className={selectClass}
                              >
                                <option value="">كل الديانات</option>
                                <option value="مسلم">مسلم</option>
                                <option value="مسيحي">مسيحي</option>
                              </select>
                            ),
                          },
                          {
                            id: "gov",
                            node: (
                              <select
                                value={filterGov}
                                onChange={(e) => {
                                  setFilterGov(e.target.value);
                                  setPage(1);
                                }}
                                className={selectClass}
                              >
                                <option value="">كل المحافظات</option>
                                {EGYPTIAN_GOVERNORATES.map((g) => (
                                  <option key={g} value={g}>
                                    {g}
                                  </option>
                                ))}
                              </select>
                            ),
                          },
                          {
                            id: "fitLevel",
                            node: (
                              <select
                                value={filterFitLevel}
                                onChange={(e) => {
                                  setFilterFitLevel(e.target.value);
                                  setPage(1);
                                }}
                                className={selectClass}
                              >
                                <option value="">كل مستويات اللياقة</option>
                                <option value="أ">مستوى أ (≥70%)</option>
                                <option value="ب">مستوى ب (50-69%)</option>
                                <option value="ج">مستوى ج (&lt;50%)</option>
                              </select>
                            ),
                          },
                          {
                            id: "minPct",
                            node: (
                              <Input
                                type="number"
                                min={0}
                                max={100}
                                placeholder="من نسبة %"
                                value={filterMinPct}
                                onChange={(e) => {
                                  setFilterMinPct(e.target.value);
                                  setPage(1);
                                }}
                                className="h-9"
                              />
                            ),
                          },
                          {
                            id: "maxPct",
                            node: (
                              <Input
                                type="number"
                                min={0}
                                max={100}
                                placeholder="إلى نسبة %"
                                value={filterMaxPct}
                                onChange={(e) => {
                                  setFilterMaxPct(e.target.value);
                                  setPage(1);
                                }}
                                className="h-9"
                              />
                            ),
                          },
                        ];
                        const allIds = filterItems.map((f) => f.id);
                        const orderedIds = [
                          ...soldiersFiltersOrder.filter((id) =>
                            allIds.includes(id),
                          ),
                          ...allIds.filter(
                            (id) => !soldiersFiltersOrder.includes(id),
                          ),
                        ];
                        const ordered = orderedIds
                          .map((id) => filterItems.find((f) => f.id === id)!)
                          .filter(Boolean);
                        const handleDragStart =
                          (id: string) => (e: React.DragEvent) => {
                            e.dataTransfer.setData("text/plain", id);
                            e.dataTransfer.effectAllowed = "move";
                          };
                        const handleDragOver = (e: React.DragEvent) => {
                          e.preventDefault();
                          e.dataTransfer.dropEffect = "move";
                        };
                        const handleDrop =
                          (targetId: string) => (e: React.DragEvent) => {
                            e.preventDefault();
                            const sourceId =
                              e.dataTransfer.getData("text/plain");
                            if (!sourceId || sourceId === targetId) return;
                            const next = [...orderedIds];
                            const from = next.indexOf(sourceId);
                            const to = next.indexOf(targetId);
                            if (from < 0 || to < 0) return;
                            next.splice(from, 1);
                            next.splice(to, 0, sourceId);
                            setSoldiersFiltersOrder(next);
                          };
                        return (
                          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2.5">
                            {ordered.map((item) => (
                              <div
                                key={item.id}
                                draggable
                                onDragStart={handleDragStart(item.id)}
                                onDragOver={handleDragOver}
                                onDrop={handleDrop(item.id)}
                                className="relative group cursor-grab active:cursor-grabbing"
                              >
                                <div className="absolute -top-1 -right-1 z-10 w-4 h-4 rounded-full bg-muted/70 text-muted-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                                  <GripVertical className="w-3 h-3" />
                                </div>
                                {item.node}
                              </div>
                            ))}
                          </div>
                        );
                      })()}
                  </div>

                  {/* ═══ Soldiers Table ═══ */}
                  <div className="bg-card border border-border rounded-2xl overflow-hidden">
                    <div className="px-5 py-3 border-b border-border flex items-center justify-between">
                      <h3 className="font-heading text-sm font-bold text-foreground flex items-center gap-2">
                        <Users className="w-4 h-4 text-primary" />
                        قائمة الجنود{" "}
                        <span className="text-xs text-muted-foreground font-normal">
                          ({soldiersFiltered.length})
                        </span>
                      </h3>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const fmtDate = (d?: string) => d || "";
                            const runTime = (sec: number) =>
                              sec
                                ? `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`
                                : "";
                            const joinLines = (arr: string[]) =>
                              arr.join(" | ");
                            const data = soldiersFiltered.map((s) => {
                              const row: Record<string, string> = {
                                "رقم السجل": s.registryNumber || "",
                                الاسم: s.name,
                                "الرقم العسكري": s.militaryNumber || "",
                                الوحدة: getUnitName(s.unitId),
                              };
                              if (filterSubUnit)
                                row["الجناح"] = getSubUnitName(
                                  s.unitId,
                                  s.subUnitId,
                                );
                              if (filterBarracks)
                                row["العنبر"] = getBarracksName(s.barracksId);
                              if (filterWeapon) row["السلاح"] = s.weapon || "";
                              if (filterSpecialization)
                                row["التخصص"] = s.specialization || "";
                              if (filterReligion)
                                row["الديانة"] = s.religion || "";
                              if (filterGov)
                                row["المحافظة"] = s.governorate || "";
                              if (filterMarital)
                                row["الحالة الاجتماعية"] =
                                  s.maritalStatus || "";
                              if (filterEconomic)
                                row["الحالة الاقتصادية"] =
                                  s.economicStatus || "";
                              if (filterAttendance)
                                row["التمام الرئيسي"] = s.attendance || "";
                              if (filterSecondaryAtt)
                                row["التمام الفرعي"] =
                                  s.secondaryAttendance || "";
                              if (filterPhase)
                                row["الدفعة"] = getPhaseName(s.phaseId);

                              if (
                                filterFitLevel ||
                                filterMinPct ||
                                filterMaxPct ||
                                filterQualification === "fitness"
                              ) {
                                const fits = fitnessTests.filter(
                                  (t) => t.soldierId === s.id,
                                );
                                const maxFit = Math.max(
                                  1,
                                  ...soldiersFiltered.map(
                                    (x) =>
                                      fitnessTests.filter(
                                        (t) => t.soldierId === x.id,
                                      ).length,
                                  ),
                                );
                                for (let i = 0; i < maxFit; i++) {
                                  const label =
                                    maxFit === 1
                                      ? "النسبة %"
                                      : `النسبة ${i + 1} %`;
                                  const t = fits[i];
                                  row[label] =
                                    t && t.overallPercent != null
                                      ? `${t.overallPercent}%`
                                      : "";
                                }
                              }
                              if (
                                filterShootGrade ||
                                filterQualification === "shooting"
                              ) {
                                const sh = shootingTests.filter(
                                  (t) => t.soldierId === s.id,
                                );
                                row["نتائج الرماية"] = sh.length
                                  ? joinLines(
                                      sh.map(
                                        (t) =>
                                          `${fmtDate(t.date)}: ${shootingTypes.find((x) => x.id === t.shootingTypeId)?.name || "-"} = ${t.score}`,
                                      ),
                                    )
                                  : "";
                              }
                              if (filterMedical) {
                                const med = visits.filter(
                                  (v) => v.soldierId === s.id,
                                );
                                row["الزيارات الطبية"] = med.length
                                  ? joinLines(
                                      med.map(
                                        (v) =>
                                          `${fmtDate(v.date)} [${v.clinic}]: ${v.diagnosis || "-"}${v.medicalStatus ? " (" + v.medicalStatus + ")" : ""}`,
                                      ),
                                    )
                                  : "";
                                const dis = dismissals.filter(
                                  (d) => d.soldierId === s.id,
                                );
                                if (dis.length)
                                  row["لجنة عليا"] = joinLines(
                                    dis.map(
                                      (d) =>
                                        `${fmtDate(d.scheduledDate)}: ${d.reason || "-"}${d.result ? " → " + d.result : ""}`,
                                    ),
                                  );
                              }
                              if (filterLiteracy) {
                                const enr = litEnrollments.filter(
                                  (e) => e.soldierId === s.id,
                                );
                                row["محو الأمية"] = enr.length
                                  ? joinLines(
                                      enr.map((e) => {
                                        const c =
                                          litCourses.find(
                                            (c) => c.id === e.courseId,
                                          )?.name || "-";
                                        const pr = litProgress.filter(
                                          (p) => p.enrollmentId === e.id,
                                        );
                                        const last = pr.length
                                          ? ` — آخر خطوة: ${pr[pr.length - 1].step} ${pr[pr.length - 1].score}/${pr[pr.length - 1].maxScore}`
                                          : "";
                                        return `${c} (${e.status})${last}`;
                                      }),
                                    )
                                  : "";
                              }
                              if (filterSocialStatus) {
                                const soc = socialRecords.filter(
                                  (r) => r.soldierId === s.id,
                                );
                                row["الحالات الاجتماعية"] = soc.length
                                  ? joinLines(
                                      soc.map(
                                        (r) =>
                                          `${fmtDate(r.date)}: ${socialTypes.find((x) => x.id === r.statusTypeId)?.name || "-"}${r.notes ? " — " + r.notes : ""}`,
                                      ),
                                    )
                                  : "";
                              }
                              if (filterSecurity) {
                                const sec = securityRecords.find(
                                  (r) => r.soldierId === s.id,
                                );
                                row["الموقف الأمني"] = sec
                                  ? `${sec.status}${sec.notes ? " — " + sec.notes : ""}`
                                  : "";
                              }
                              return row;
                            });
                            exportExcel(data, "تقرير_الجنود");
                          }}
                          className="gap-1.5 h-8"
                        >
                          <Download className="w-3.5 h-3.5" />
                          تصدير Excel
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={exportSoldiersWord}
                          className="gap-1.5 h-8"
                        >
                          <Download className="w-3.5 h-3.5" />
                          تصدير Word
                        </Button>
                      </div>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-border bg-muted/40">
                            {[
                              { k: "num", l: "#" },
                              { k: "name", l: "الاسم" },
                              { k: "milNum", l: "الرقم العسكري" },
                              { k: "weapon", l: "السلاح" },
                              { k: "unit", l: "الوحدة" },
                              { k: "subUnit", l: "الجناح" },
                              { k: "barracks", l: "العنبر" },
                              { k: "att", l: "نوع التمام" },
                              { k: "summary", l: "نبذة" },
                              { k: "_actions", l: "" },
                            ].map((col) => (
                              <th
                                key={col.k}
                                className="text-right px-4 py-3 font-semibold text-muted-foreground uppercase tracking-wider"
                                style={soldiersCustom.getColumnStyle(
                                  col.k,
                                  true,
                                )}
                              >
                                {soldiersCustom.getHeaderLabel(col.k, col.l)}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {soldiersFiltered
                            .slice((page - 1) * pageSize, page * pageSize)
                            .map((s, i) => {
                              const medCount = visits.filter(
                                (v) => v.soldierId === s.id,
                              ).length;
                              const fitCount = fitnessTests.filter(
                                (t) => t.soldierId === s.id,
                              ).length;
                              const shootCount = shootingTests.filter(
                                (t) => t.soldierId === s.id,
                              ).length;
                              const punishCount = punishmentRecords.filter(
                                (p) => p.soldierId === s.id,
                              ).length;
                              const secRec = securityRecords.find(
                                (r) => r.soldierId === s.id,
                              );
                              const litCount = litEnrollments.filter(
                                (e) => e.soldierId === s.id,
                              ).length;
                              const socialCount = socialRecords.filter(
                                (r) => r.soldierId === s.id,
                              ).length;
                              return (
                                <tr
                                  key={s.id}
                                  className={`border-b transition-colors ${soldiersCustom.getHoverClass()}`}
                                  style={soldiersCustom.getRowStyle()}
                                  onMouseEnter={(e) => {
                                    if (soldiersCustom.config.hoverColor)
                                      (
                                        e.currentTarget as HTMLElement
                                      ).style.backgroundColor =
                                        soldiersCustom.config.hoverColor;
                                  }}
                                  onMouseLeave={(e) => {
                                    if (soldiersCustom.config.hoverColor)
                                      (
                                        e.currentTarget as HTMLElement
                                      ).style.backgroundColor = "";
                                  }}
                                >
                                  <td
                                    className="px-4 py-3 text-xs text-muted-foreground font-mono"
                                    style={soldiersCustom.getColumnStyle(
                                      "num",
                                      false,
                                    )}
                                  >
                                    {(page - 1) * pageSize + i + 1}
                                  </td>
                                  <td
                                    className="px-4 py-3 font-bold text-foreground whitespace-nowrap"
                                    style={soldiersCustom.getColumnStyle(
                                      "name",
                                      false,
                                    )}
                                  >
                                    {(() => {
                                      const hl = soldiersCustom.shouldHighlight(
                                        "name",
                                        s.name,
                                      );
                                      return hl ? (
                                        <span
                                          className={`inline-flex items-center justify-center px-2 py-0.5 border-2 ${hl.style === "circle" ? "rounded-full" : "rounded-md"}`}
                                          style={{
                                            borderColor: hl.color,
                                            backgroundColor: `${hl.color}20`,
                                          }}
                                        >
                                          {s.name}
                                        </span>
                                      ) : (
                                        s.name
                                      );
                                    })()}
                                  </td>
                                  <td
                                    className="px-4 py-3 font-mono text-xs text-muted-foreground"
                                    style={soldiersCustom.getColumnStyle(
                                      "milNum",
                                      false,
                                    )}
                                  >
                                    {(() => {
                                      const val = s.militaryNumber;
                                      const hl = soldiersCustom.shouldHighlight(
                                        "milNum",
                                        val,
                                      );
                                      return hl ? (
                                        <span
                                          className={`inline-flex items-center justify-center px-2 py-0.5 border-2 ${hl.style === "circle" ? "rounded-full" : "rounded-md"}`}
                                          style={{
                                            borderColor: hl.color,
                                            backgroundColor: `${hl.color}20`,
                                          }}
                                        >
                                          {val}
                                        </span>
                                      ) : (
                                        val
                                      );
                                    })()}
                                  </td>
                                  <td
                                    className="px-4 py-3 text-xs"
                                    style={soldiersCustom.getColumnStyle(
                                      "weapon",
                                      false,
                                    )}
                                  >
                                    {(() => {
                                      const val = s.weapon || "—";
                                      const hl = soldiersCustom.shouldHighlight(
                                        "weapon",
                                        val,
                                      );
                                      return hl ? (
                                        <span
                                          className={`inline-flex items-center justify-center px-2 py-0.5 border-2 ${hl.style === "circle" ? "rounded-full" : "rounded-md"}`}
                                          style={{
                                            borderColor: hl.color,
                                            backgroundColor: `${hl.color}20`,
                                          }}
                                        >
                                          {val}
                                        </span>
                                      ) : (
                                        val
                                      );
                                    })()}
                                  </td>
                                  <td
                                    className="px-4 py-3 text-xs text-foreground"
                                    style={soldiersCustom.getColumnStyle(
                                      "unit",
                                      false,
                                    )}
                                  >
                                    {(() => {
                                      const val = getUnitName(s.unitId);
                                      const hl = soldiersCustom.shouldHighlight(
                                        "unit",
                                        val,
                                      );
                                      return hl ? (
                                        <span
                                          className={`inline-flex items-center justify-center px-2 py-0.5 border-2 ${hl.style === "circle" ? "rounded-full" : "rounded-md"}`}
                                          style={{
                                            borderColor: hl.color,
                                            backgroundColor: `${hl.color}20`,
                                          }}
                                        >
                                          {val}
                                        </span>
                                      ) : (
                                        val
                                      );
                                    })()}
                                  </td>
                                  <td
                                    className="px-4 py-3 text-xs text-foreground"
                                    style={soldiersCustom.getColumnStyle(
                                      "subUnit",
                                      false,
                                    )}
                                  >
                                    {(() => {
                                      const val = getSubUnitName(
                                        s.unitId,
                                        s.subUnitId,
                                      );
                                      const hl = soldiersCustom.shouldHighlight(
                                        "subUnit",
                                        val,
                                      );
                                      return hl ? (
                                        <span
                                          className={`inline-flex items-center justify-center px-2 py-0.5 border-2 ${hl.style === "circle" ? "rounded-full" : "rounded-md"}`}
                                          style={{
                                            borderColor: hl.color,
                                            backgroundColor: `${hl.color}20`,
                                          }}
                                        >
                                          {val}
                                        </span>
                                      ) : (
                                        val
                                      );
                                    })()}
                                  </td>
                                  <td
                                    className="px-4 py-3 text-xs text-foreground"
                                    style={soldiersCustom.getColumnStyle(
                                      "barracks",
                                      false,
                                    )}
                                  >
                                    {(() => {
                                      const val = getBarracksName(s.barracksId);
                                      const hl = soldiersCustom.shouldHighlight(
                                        "barracks",
                                        val,
                                      );
                                      return hl ? (
                                        <span
                                          className={`inline-flex items-center justify-center px-2 py-0.5 border-2 ${hl.style === "circle" ? "rounded-full" : "rounded-md"}`}
                                          style={{
                                            borderColor: hl.color,
                                            backgroundColor: `${hl.color}20`,
                                          }}
                                        >
                                          {val}
                                        </span>
                                      ) : (
                                        val
                                      );
                                    })()}
                                  </td>
                                  <td
                                    className="px-4 py-3"
                                    style={soldiersCustom.getColumnStyle(
                                      "att",
                                      false,
                                    )}
                                  >
                                    <div className="flex items-center gap-1">
                                      {s.attendance ? (
                                        (() => {
                                          const hl =
                                            soldiersCustom.shouldHighlight(
                                              "att",
                                              s.attendance,
                                            );
                                          const badge = (
                                            <Badge
                                              variant="outline"
                                              className="text-[11px]"
                                            >
                                              {s.attendance}
                                            </Badge>
                                          );
                                          return hl ? (
                                            <span
                                              className={`inline-flex items-center justify-center px-1 py-0.5 border-2 ${hl.style === "circle" ? "rounded-full" : "rounded-md"}`}
                                              style={{
                                                borderColor: hl.color,
                                                backgroundColor: `${hl.color}20`,
                                              }}
                                            >
                                              {badge}
                                            </span>
                                          ) : (
                                            badge
                                          );
                                        })()
                                      ) : (
                                        <span className="text-muted-foreground text-xs">
                                          —
                                        </span>
                                      )}
                                      {s.secondaryAttendance && (
                                        <Badge
                                          variant="outline"
                                          className="text-[11px] border-dashed"
                                        >
                                          {s.secondaryAttendance}
                                        </Badge>
                                      )}
                                    </div>
                                  </td>
                                  <td className="px-4 py-3">
                                    <div className="flex gap-1.5">
                                      {[
                                        {
                                          icon: Shield,
                                          count:
                                            secRec &&
                                            secRec.status !== "غير متابع"
                                              ? 1
                                              : 0,
                                          color:
                                            "text-orange-500 bg-orange-500/10",
                                          tab: "security" as TabId,
                                          setSearch: setSecSearchQuery,
                                        },
                                        {
                                          icon: Stethoscope,
                                          count: medCount,
                                          color: "text-red-500 bg-red-500/10",
                                          tab: "medical" as TabId,
                                          setSearch: setMedSearchQuery,
                                        },
                                        {
                                          icon: Dumbbell,
                                          count: fitCount,
                                          color:
                                            "text-emerald-500 bg-emerald-500/10",
                                          tab: "fitness" as TabId,
                                          setSearch: setFitSearchQuery,
                                        },
                                        {
                                          icon: Crosshair,
                                          count: shootCount,
                                          color: "text-sky-500 bg-sky-500/10",
                                          tab: "shooting" as TabId,
                                          setSearch: setShootSearchQuery,
                                        },
                                        {
                                          icon: AlertTriangle,
                                          count: punishCount,
                                          color:
                                            "text-amber-500 bg-amber-500/10",
                                          tab: "punishments" as TabId,
                                          setSearch: setPunishSearchQuery,
                                        },
                                        {
                                          icon: GraduationCap,
                                          count: litCount,
                                          color:
                                            "text-purple-500 bg-purple-500/10",
                                          tab: "literacy" as TabId,
                                          setSearch: setLitSearchQuery,
                                        },
                                        {
                                          icon: HandHeart,
                                          count: socialCount,
                                          color: "text-rose-500 bg-rose-500/10",
                                          tab: "social" as TabId,
                                          setSearch: setSocialSearchQuery,
                                        },
                                      ].map((item, idx) => (
                                        <button
                                          key={idx}
                                          onClick={() => {
                                            if (item.count > 0) {
                                              item.setSearch(s.name);
                                              setTab(item.tab);
                                            }
                                          }}
                                          className={`relative w-8 h-8 rounded-lg flex items-center justify-center transition-all ${item.count > 0 ? `${item.color} cursor-pointer hover:scale-110` : "bg-muted/30 text-muted-foreground/30 cursor-default"}`}
                                          title={
                                            SIDEBAR_TABS.find(
                                              (t) => t.id === item.tab,
                                            )?.label
                                          }
                                        >
                                          <item.icon className="w-3.5 h-3.5" />
                                          {item.count > 0 && (
                                            <span className="absolute -top-1 -right-1 min-w-[16px] h-4 rounded-full bg-foreground text-background text-[9px] font-bold flex items-center justify-center px-1">
                                              {item.count}
                                            </span>
                                          )}
                                        </button>
                                      ))}
                                    </div>
                                  </td>
                                  <td className="px-4 py-3">
                                    <div className="flex gap-1">
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => setProfileSoldier(s)}
                                        className="h-8 w-8 p-0 hover:bg-primary/10 rounded-lg"
                                        title="عرض التفاصيل"
                                      >
                                        <Eye className="w-4 h-4 text-primary" />
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() =>
                                          setPersonalFileSoldier(s)
                                        }
                                        className="h-8 w-8 p-0 hover:bg-accent rounded-lg"
                                        title="الملف الشخصي"
                                      >
                                        <FileText className="w-4 h-4 text-foreground" />
                                      </Button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                        </tbody>
                      </table>
                    </div>
                    <TablePagination
                      currentPage={page}
                      totalItems={soldiersFiltered.length}
                      pageSize={pageSize}
                      onPageChange={setPage}
                      onPageSizeChange={(s) => {
                        setPageSize(s);
                        setPage(1);
                      }}
                    />
                  </div>
                </div>
              );
            })()}

          {/* ═══════ SECURITY TAB ═══════ */}
          {tab === "security" &&
            (() => {
              const SEC_COLUMNS = [
                { key: "num", label: "#" },
                { key: "name", label: "الاسم" },
                { key: "milNum", label: "الرقم العسكري" },
                { key: "unit", label: "الوحدة" },
                { key: "gov", label: "المحافظة" },
                { key: "status", label: "الحالة" },
                { key: "notes", label: "ملاحظات" },
              ];
              let secFiltered = filtered.filter((s) => {
                const rec = getSecurityRecord(s.id);
                return (
                  rec &&
                  (rec.status === "متابع" || rec.status === "فحص" || rec.notes)
                );
              });
              if (secFilterUnit)
                secFiltered = secFiltered.filter(
                  (s) => s.unitId === secFilterUnit,
                );
              if (secFilterStatus)
                secFiltered = secFiltered.filter(
                  (s) => getSecurityRecord(s.id)?.status === secFilterStatus,
                );
              if (secSearchQuery) {
                const q = secSearchQuery.trim().toLowerCase();
                secFiltered = secFiltered.filter(
                  (s) =>
                    s.name.toLowerCase().includes(q) ||
                    s.militaryNumber.includes(q),
                );
              }
              const tracked = secFiltered.filter(
                (s) => getSecurityRecord(s.id)?.status === "متابع",
              ).length;
              const review = secFiltered.filter(
                (s) => getSecurityRecord(s.id)?.status === "فحص",
              ).length;
              const clear = secFiltered.filter((s) => {
                const rec = getSecurityRecord(s.id);
                return !rec || rec.status === "غير متابع";
              }).length;
              const paged = secFiltered.slice(
                (secPage - 1) * secPageSize,
                secPage * secPageSize,
              );
              const rowStyle = secCustom.getRowStyle();
              return (
                <div className="space-y-5">
                  {/* Stats Row */}
                  <div className="grid grid-cols-4 gap-4">
                    {[
                      {
                        label: "إجمالي",
                        value: secFiltered.length,
                        icon: Users,
                        color: "text-foreground",
                      },
                      {
                        label: "متابع",
                        value: tracked,
                        icon: ShieldAlert,
                        color: "text-destructive",
                      },
                      {
                        label: "فحص",
                        value: review,
                        icon: ShieldQuestion,
                        color: "text-primary",
                      },
                      {
                        label: "غير متابع",
                        value: clear,
                        icon: ShieldCheck,
                        color: "text-muted-foreground",
                      },
                    ].map((card, i) => (
                      <div
                        key={i}
                        className="relative overflow-hidden bg-card border border-border rounded-2xl p-5 hover:border-primary/30 transition-all group"
                        style={secPageCustom.getCardStyle()}
                      >
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <p
                              className="text-3xl font-bold font-heading text-foreground"
                              style={secPageCustom.getCardValueStyle()}
                            >
                              {card.value}
                            </p>
                            <p
                              className="text-sm font-medium text-muted-foreground"
                              style={secPageCustom.getCardLabelStyle()}
                            >
                              {card.label}
                            </p>
                          </div>
                          <div
                            className={`p-3 rounded-xl ${card.color} bg-opacity-15`}
                          >
                            <card.icon className="w-6 h-6" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Filters */}
                  <div
                    className="bg-card border border-border rounded-2xl p-4"
                    style={secPageCustom.getFilterStyle()}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                        <Filter className="w-4 h-4 text-primary" />
                        فلترة السجلات الأمنية
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs gap-1"
                          onClick={() => {
                            const data = secFiltered.map((s, i) => {
                              const rec = getSecurityRecord(s.id);
                              return {
                                م: String(i + 1),
                                الاسم: s.name,
                                "الرقم العسكري": s.militaryNumber,
                                الوحدة: getUnitName(s.unitId),
                                المحافظة: s.governorate,
                                الحالة: rec?.status || "—",
                                ملاحظات: rec?.notes || "",
                              };
                            });
                            exportExcel(data, "تقرير_الأمن");
                          }}
                        >
                          <Download className="w-3.5 h-3.5" />
                          Excel
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs gap-1"
                          onClick={() => {
                            const data = secFiltered.map((s, i) => {
                              const rec = getSecurityRecord(s.id);
                              return {
                                م: String(i + 1),
                                الاسم: s.name,
                                "الرقم العسكري": s.militaryNumber,
                                الوحدة: getUnitName(s.unitId),
                                المحافظة: s.governorate,
                                الحالة: rec?.status || "—",
                                ملاحظات: rec?.notes || "",
                              };
                            });
                            exportWord(
                              data,
                              "تقرير_الأمن",
                              "تقرير الموقف الأمني",
                            );
                          }}
                        >
                          <Download className="w-3.5 h-3.5" />
                          Word
                        </Button>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div className="relative">
                        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          value={secSearchQuery}
                          onChange={(e) => {
                            setSecSearchQuery(e.target.value);
                            setSecPage(1);
                          }}
                          placeholder="بحث بالاسم أو الرقم..."
                          className="pr-10"
                        />
                      </div>
                      <select
                        value={secFilterUnit}
                        onChange={(e) => {
                          setSecFilterUnit(e.target.value);
                          setSecPage(1);
                        }}
                        className={selectClass}
                      >
                        <option value="">كل الوحدات</option>
                        {units.map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.name}
                          </option>
                        ))}
                      </select>
                      <select
                        value={secFilterStatus}
                        onChange={(e) => {
                          setSecFilterStatus(e.target.value);
                          setSecPage(1);
                        }}
                        className={selectClass}
                      >
                        <option value="">كل الحالات</option>
                        <option value="متابع">متابع</option>
                        <option value="فحص">فحص</option>
                        <option value="غير متابع">غير متابع</option>
                      </select>
                    </div>
                    {(secFilterUnit || secFilterStatus || secSearchQuery) && (
                      <div className="mt-2 flex justify-end">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 text-xs text-destructive"
                          onClick={() => {
                            setSecFilterUnit("");
                            setSecFilterStatus("");
                            setSecSearchQuery("");
                            setSecPage(1);
                          }}
                        >
                          <X className="w-3.5 h-3.5 ml-1" />
                          مسح الفلاتر
                        </Button>
                      </div>
                    )}
                  </div>

                  {/* Table */}
                  <div className="bg-card border border-border rounded-2xl overflow-hidden">
                    <div className="px-5 py-3 border-b border-border flex items-center justify-between">
                      <h3 className="font-heading text-sm font-bold text-foreground flex items-center gap-2">
                        <Shield className="w-4 h-4 text-primary" />
                        السجلات الأمنية
                      </h3>
                      <span className="text-xs text-muted-foreground">
                        {secFiltered.length} سجل
                      </span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-border bg-muted/40">
                            {SEC_COLUMNS.map((col) => (
                              <th
                                key={col.key}
                                className="text-right px-4 py-3 font-semibold text-muted-foreground"
                                style={secCustom.getColumnStyle(col.key, true)}
                              >
                                {secCustom.getHeaderLabel(col.key, col.label)}
                              </th>
                            ))}
                            <th className="text-right px-4 py-3 font-semibold text-xs text-muted-foreground"></th>
                          </tr>
                        </thead>
                        <tbody>
                          {paged.map((s, idx) => {
                            const rec = getSecurityRecord(s.id);
                            const cfg = rec ? statusConfig[rec.status] : null;
                            const Icon = cfg?.icon || ShieldCheck;
                            const statusVal = rec?.status || "—";
                            const hl = secCustom.shouldHighlight(
                              "status",
                              statusVal,
                            );
                            return (
                              <tr
                                key={s.id}
                                className={`border-b transition-colors ${secCustom.getHoverClass()}`}
                                style={{
                                  ...rowStyle,
                                  ...(secCustom.config.hoverColor ? {} : {}),
                                }}
                                onMouseEnter={(e) => {
                                  if (secCustom.config.hoverColor)
                                    (
                                      e.currentTarget as HTMLElement
                                    ).style.backgroundColor =
                                      secCustom.config.hoverColor;
                                }}
                                onMouseLeave={(e) => {
                                  if (secCustom.config.hoverColor)
                                    (
                                      e.currentTarget as HTMLElement
                                    ).style.backgroundColor = "";
                                }}
                              >
                                <td
                                  className="px-4 py-3 text-muted-foreground font-mono"
                                  style={secCustom.getColumnStyle("num", false)}
                                >
                                  {(secPage - 1) * secPageSize + idx + 1}
                                </td>
                                <td
                                  className="px-4 py-3 font-bold text-foreground whitespace-nowrap"
                                  style={secCustom.getColumnStyle(
                                    "name",
                                    false,
                                  )}
                                >
                                  {s.name}
                                </td>
                                <td
                                  className="px-4 py-3 font-mono text-muted-foreground"
                                  style={secCustom.getColumnStyle(
                                    "milNum",
                                    false,
                                  )}
                                >
                                  {s.militaryNumber}
                                </td>
                                <td
                                  className="px-4 py-3"
                                  style={secCustom.getColumnStyle(
                                    "unit",
                                    false,
                                  )}
                                >
                                  {getUnitName(s.unitId)}
                                </td>
                                <td
                                  className="px-4 py-3"
                                  style={secCustom.getColumnStyle("gov", false)}
                                >
                                  {s.governorate}
                                </td>
                                <td
                                  className="px-4 py-3"
                                  style={secCustom.getColumnStyle(
                                    "status",
                                    false,
                                  )}
                                >
                                  {rec ? (
                                    <span
                                      className={`inline-flex items-center gap-1 px-2.5 py-1 font-medium ${
                                        hl
                                          ? hl.style === "circle"
                                            ? "rounded-full"
                                            : "rounded-md"
                                          : "rounded-full"
                                      } border ${hl ? "" : cfg?.color}`}
                                      style={
                                        hl
                                          ? {
                                              borderColor: hl.color,
                                              backgroundColor: `${hl.color}20`,
                                              color: hl.color,
                                            }
                                          : {}
                                      }
                                    >
                                      <Icon className="w-3 h-3" />
                                      {rec.status}
                                    </span>
                                  ) : (
                                    <span className="text-muted-foreground">
                                      —
                                    </span>
                                  )}
                                </td>
                                <td
                                  className="px-4 py-3 text-muted-foreground max-w-[150px] truncate"
                                  style={secCustom.getColumnStyle(
                                    "notes",
                                    false,
                                  )}
                                >
                                  {rec?.notes || "—"}
                                </td>
                                <td className="px-4 py-3">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setProfileSoldier(s)}
                                    className="h-8 w-8 p-0 hover:bg-primary/10 rounded-lg"
                                  >
                                    <Eye className="w-4 h-4 text-primary" />
                                  </Button>
                                </td>
                              </tr>
                            );
                          })}
                          {secFiltered.length === 0 && (
                            <tr>
                              <td
                                colSpan={8}
                                className="p-12 text-center text-muted-foreground"
                              >
                                لا يوجد جنود
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                    <TablePagination
                      currentPage={secPage}
                      totalItems={secFiltered.length}
                      pageSize={secPageSize}
                      onPageChange={setSecPage}
                      onPageSizeChange={(s) => {
                        setSecPageSize(s);
                        setSecPage(1);
                      }}
                    />
                  </div>
                </div>
              );
            })()}

          {/* ═══════ MEDICAL TAB ═══════ */}
          {tab === "medical" &&
            (() => {
              // Build per-soldier aggregated medical data
              const clinicDefs = [
                {
                  key: "داخلية",
                  label: "داخلية",
                  icon: Stethoscope,
                  colorClass: "text-blue-500",
                  bgClass: "bg-blue-500/10 border-blue-500/20",
                },
                {
                  key: "خارجية",
                  label: "خارجية",
                  icon: Building2,
                  colorClass: "text-emerald-500",
                  bgClass: "bg-emerald-500/10 border-emerald-500/20",
                },
                {
                  key: "طوارئ",
                  label: "طوارئ",
                  icon: AlertTriangle,
                  colorClass: "text-red-500",
                  bgClass: "bg-red-500/10 border-red-500/20",
                },
                {
                  key: "لجنة عليا",
                  label: "لجنة عليا",
                  icon: ShieldAlert,
                  colorClass: "text-amber-500",
                  bgClass: "bg-amber-500/10 border-amber-500/20",
                },
              ];

              // Collect all soldier IDs that have medical records
              const soldierMedMap = new Map<
                string,
                {
                  داخلية: number;
                  خارجية: number;
                  طوارئ: number;
                  "لجنة عليا": number;
                  totalVisits: number;
                }
              >();

              visits.forEach((v) => {
                const s = filtered.find((sol) => sol.id === v.soldierId);
                if (!s) return;
                if (!soldierMedMap.has(v.soldierId))
                  soldierMedMap.set(v.soldierId, {
                    داخلية: 0,
                    خارجية: 0,
                    طوارئ: 0,
                    "لجنة عليا": 0,
                    totalVisits: 0,
                  });
                const entry = soldierMedMap.get(v.soldierId)!;
                if (
                  v.clinic === "داخلية" ||
                  v.clinic === "خارجية" ||
                  v.clinic === "طوارئ"
                ) {
                  entry[v.clinic]++;
                }
                entry.totalVisits++;
              });

              dismissals.forEach((d) => {
                const s = filtered.find((sol) => sol.id === d.soldierId);
                if (!s) return;
                if (!soldierMedMap.has(d.soldierId))
                  soldierMedMap.set(d.soldierId, {
                    داخلية: 0,
                    خارجية: 0,
                    طوارئ: 0,
                    "لجنة عليا": 0,
                    totalVisits: 0,
                  });
                const entry = soldierMedMap.get(d.soldierId)!;
                entry["لجنة عليا"]++;
                entry.totalVisits++;
              });

              // Build soldier rows
              let medSoldierRows = Array.from(soldierMedMap.entries())
                .map(([soldierId, counts]) => {
                  const s = soldiers.find((sol) => sol.id === soldierId)!;
                  return { soldierId, soldier: s, ...counts };
                })
                .filter((row) => row.soldier);

              // Apply filters
              if (medFilterUnit)
                medSoldierRows = medSoldierRows.filter(
                  (r) => r.soldier.unitId === medFilterUnit,
                );
              if (medFilterClinic) {
                const clinicKey = medFilterClinic as
                  | "داخلية"
                  | "خارجية"
                  | "طوارئ"
                  | "لجنة عليا";
                medSoldierRows = medSoldierRows.filter((r) => r[clinicKey] > 0);
              }
              if (medSearchQuery) {
                medSoldierRows = medSoldierRows.filter(
                  (r) =>
                    r.soldier.name.includes(medSearchQuery) ||
                    r.soldier.militaryNumber.includes(medSearchQuery),
                );
              }
              // Result filter: check if soldier has dismissal with/without result
              if (medResultFilter === "pending") {
                medSoldierRows = medSoldierRows.filter((r) => {
                  const soldierDismissals = dismissals.filter(
                    (d) => d.soldierId === r.soldierId,
                  );
                  return soldierDismissals.some(
                    (d) =>
                      !d.result ||
                      d.result === "pending" ||
                      d.result.trim() === "",
                  );
                });
              } else if (medResultFilter === "done") {
                medSoldierRows = medSoldierRows.filter((r) => {
                  const soldierDismissals = dismissals.filter(
                    (d) => d.soldierId === r.soldierId,
                  );
                  return soldierDismissals.some(
                    (d) =>
                      d.result &&
                      d.result !== "pending" &&
                      d.result.trim() !== "",
                  );
                });
              }

              // Sort by total visits descending
              medSoldierRows.sort((a, b) => b.totalVisits - a.totalVisits);

              const medTotalPages =
                Math.ceil(medSoldierRows.length / medPageSize) || 1;
              const medSafePage = Math.min(medPage, medTotalPages);
              const pagedMed = medSoldierRows.slice(
                (medSafePage - 1) * medPageSize,
                medSafePage * medPageSize,
              );

              const totalVisitsAll = visits.filter((v) =>
                filtered.some((s) => s.id === v.soldierId),
              ).length;
              const totalDismissals = dismissals.filter((d) =>
                filtered.some((s) => s.id === d.soldierId),
              ).length;
              const pendingCount = dismissals.filter(
                (d) =>
                  filtered.some((s) => s.id === d.soldierId) &&
                  (!d.result || d.result === "pending"),
              ).length;

              const buildMedRows = () =>
                medSoldierRows.map((r, i) => ({
                  م: String(i + 1),
                  الجندي: r.soldier.name,
                  "الرقم العسكري": r.soldier.militaryNumber,
                  الوحدة: getUnitName(r.soldier.unitId),
                  داخلية: String(r["داخلية"]),
                  خارجية: String(r["خارجية"]),
                  طوارئ: String(r["طوارئ"]),
                  "لجنة عليا": String(r["لجنة عليا"]),
                  الإجمالي: String(r.totalVisits),
                }));
              const exportMedExcel = () =>
                exportExcel(buildMedRows(), "البيانات_الطبية");
              const exportMedWord = () =>
                exportWord(
                  buildMedRows(),
                  "البيانات_الطبية",
                  "تقرير البيانات الطبية",
                );

              const medColumns = [
                { key: "num", label: "#" },
                { key: "name", label: "الجندي" },
                { key: "milNum", label: "الرقم العسكري" },
                { key: "unit", label: "الوحدة" },
                ...clinicDefs.map((c) => ({ key: c.key, label: c.label })),
                { key: "total", label: "الإجمالي" },
                { key: "_view", label: "عرض" },
              ];

              return (
                <div className="space-y-5">
                  {/* Stats */}
                  <div className="grid grid-cols-4 gap-4">
                    {[
                      {
                        label: "جنود لديهم سجلات",
                        value: medSoldierRows.length,
                        icon: Users,
                        color: "text-primary",
                      },
                      {
                        label: "إجمالي الزيارات",
                        value: totalVisitsAll + totalDismissals,
                        icon: Heart,
                        color: "text-red-500",
                      },
                      {
                        label: "لجنة عليا",
                        value: totalDismissals,
                        icon: ShieldAlert,
                        color: "text-foreground",
                      },
                      {
                        label: "معلق",
                        value: pendingCount,
                        icon: Clock,
                        color: "text-primary",
                        subtitle: "بدون نتيجة",
                      },
                    ].map((card, i) => (
                      <div
                        key={i}
                        className="relative overflow-hidden bg-card border border-border rounded-2xl p-5 hover:border-primary/30 transition-all group"
                        style={medPageCustom.getCardStyle()}
                      >
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <p
                              className="text-3xl font-bold font-heading text-foreground"
                              style={medPageCustom.getCardValueStyle()}
                            >
                              {card.value}
                            </p>
                            <p
                              className="text-sm font-medium text-muted-foreground"
                              style={medPageCustom.getCardLabelStyle()}
                            >
                              {card.label}
                            </p>
                            {card.subtitle && (
                              <p className="text-xs text-muted-foreground/70">
                                {card.subtitle}
                              </p>
                            )}
                          </div>
                          <div
                            className={`p-3 rounded-xl ${card.color} bg-opacity-15`}
                          >
                            <card.icon className="w-6 h-6" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Filters */}
                  <div
                    className="bg-card border border-border rounded-2xl p-4"
                    style={medPageCustom.getFilterStyle()}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                        <Filter className="w-4 h-4 text-primary" />
                        فلترة السجلات الطبية
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8 text-xs gap-1"
                          onClick={exportMedExcel}
                        >
                          <Download className="w-3.5 h-3.5" />
                          تصدير Excel
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8 text-xs gap-1"
                          onClick={exportMedWord}
                        >
                          <Download className="w-3.5 h-3.5" />
                          تصدير Word
                        </Button>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                      <div className="relative">
                        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          value={medSearchQuery}
                          onChange={(e) => {
                            setMedSearchQuery(e.target.value);
                            setMedPage(1);
                          }}
                          placeholder="بحث بالاسم أو الرقم العسكري..."
                          className="pr-10"
                        />
                      </div>
                      <select
                        value={medFilterUnit}
                        onChange={(e) => {
                          setMedFilterUnit(e.target.value);
                          setMedPage(1);
                        }}
                        className={selectClass}
                      >
                        <option value="">كل الوحدات</option>
                        {units.map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.name}
                          </option>
                        ))}
                      </select>
                      <select
                        value={medFilterClinic}
                        onChange={(e) => {
                          setMedFilterClinic(e.target.value);
                          setMedPage(1);
                        }}
                        className={selectClass}
                      >
                        <option value="">كل العيادات</option>
                        <option value="داخلية">داخلية</option>
                        <option value="خارجية">خارجية</option>
                        <option value="طوارئ">طوارئ</option>
                        <option value="لجنة عليا">لجنة عليا</option>
                      </select>
                      <select
                        value={medResultFilter}
                        onChange={(e) => {
                          setMedResultFilter(e.target.value as any);
                          setMedPage(1);
                        }}
                        className={selectClass}
                      >
                        <option value="">كل النتائج</option>
                        <option value="done">له نتيجة</option>
                        <option value="pending">منتظر نتيجة</option>
                      </select>
                    </div>
                    {(medFilterUnit ||
                      medFilterClinic ||
                      medSearchQuery ||
                      medResultFilter) && (
                      <div className="mt-2 flex justify-end">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 text-xs text-destructive"
                          onClick={() => {
                            setMedFilterUnit("");
                            setMedFilterClinic("");
                            setMedResultFilter("");
                            setMedSearchQuery("");
                            setMedPage(1);
                          }}
                        >
                          <X className="w-3.5 h-3.5 ml-1" />
                          مسح الفلاتر
                        </Button>
                      </div>
                    )}
                  </div>

                  {/* Aggregated Table */}
                  <div className="bg-card border border-border rounded-2xl overflow-hidden">
                    <div className="px-5 py-3 border-b border-border flex items-center justify-between">
                      <h3 className="font-heading text-sm font-bold text-foreground flex items-center gap-2">
                        <Stethoscope className="w-4 h-4 text-primary" />
                        ملخص الحالات الطبية لكل جندي
                      </h3>
                      <span className="text-xs text-muted-foreground">
                        {medSoldierRows.length} جندي
                      </span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-border bg-muted/40">
                            <th
                              className="text-right px-4 py-3 font-semibold text-xs text-muted-foreground"
                              style={medCustom.getColumnStyle("num", true)}
                            >
                              {medCustom.getHeaderLabel("num", "#")}
                            </th>
                            <th
                              className="text-right px-4 py-3 font-semibold text-xs text-muted-foreground"
                              style={medCustom.getColumnStyle("name", true)}
                            >
                              {medCustom.getHeaderLabel("name", "الجندي")}
                            </th>
                            <th
                              className="text-right px-4 py-3 font-semibold text-xs text-muted-foreground"
                              style={medCustom.getColumnStyle("milNum", true)}
                            >
                              {medCustom.getHeaderLabel(
                                "milNum",
                                "الرقم العسكري",
                              )}
                            </th>
                            <th
                              className="text-right px-4 py-3 font-semibold text-xs text-muted-foreground"
                              style={medCustom.getColumnStyle("unit", true)}
                            >
                              {medCustom.getHeaderLabel("unit", "الوحدة")}
                            </th>
                            {clinicDefs.map((cd) => {
                              const Icon = cd.icon;
                              return (
                                <th
                                  key={cd.key}
                                  className="text-center px-3 py-3 font-semibold text-xs"
                                  style={medCustom.getColumnStyle(cd.key, true)}
                                >
                                  <div className="flex flex-col items-center gap-1">
                                    <span
                                      className={`inline-flex items-center justify-center w-7 h-7 rounded-full border ${cd.bgClass}`}
                                    >
                                      <Icon
                                        className={`w-3.5 h-3.5 ${cd.colorClass}`}
                                      />
                                    </span>
                                    <span className={cd.colorClass}>
                                      {medCustom.getHeaderLabel(
                                        cd.key,
                                        cd.label,
                                      )}
                                    </span>
                                  </div>
                                </th>
                              );
                            })}
                            <th
                              className="text-center px-3 py-3 font-semibold text-xs text-muted-foreground"
                              style={medCustom.getColumnStyle("total", true)}
                            >
                              {medCustom.getHeaderLabel("total", "الإجمالي")}
                            </th>
                            <th className="text-center px-3 py-3 font-semibold text-xs text-muted-foreground">
                              عرض
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {pagedMed.map((row, idx) => (
                            <tr
                              key={row.soldierId}
                              className={`border-b transition-colors ${medCustom.getHoverClass()}`}
                              style={medCustom.getRowStyle()}
                              onMouseEnter={(e) => {
                                if (medCustom.config.hoverColor)
                                  (
                                    e.currentTarget as HTMLElement
                                  ).style.backgroundColor =
                                    medCustom.config.hoverColor;
                              }}
                              onMouseLeave={(e) => {
                                if (medCustom.config.hoverColor)
                                  (
                                    e.currentTarget as HTMLElement
                                  ).style.backgroundColor = "";
                              }}
                            >
                              <td
                                className="px-4 py-3 text-xs text-muted-foreground font-mono"
                                style={medCustom.getColumnStyle("num", false)}
                              >
                                {(medSafePage - 1) * medPageSize + idx + 1}
                              </td>
                              <td
                                className="px-4 py-3 font-bold text-foreground whitespace-nowrap"
                                style={medCustom.getColumnStyle("name", false)}
                              >
                                {row.soldier.name}
                              </td>
                              <td
                                className="px-4 py-3 font-mono text-xs text-muted-foreground"
                                style={medCustom.getColumnStyle(
                                  "milNum",
                                  false,
                                )}
                              >
                                {row.soldier.militaryNumber}
                              </td>
                              <td
                                className="px-4 py-3 text-xs"
                                style={medCustom.getColumnStyle("unit", false)}
                              >
                                {getUnitName(row.soldier.unitId)}
                              </td>
                              {clinicDefs.map((cd) => {
                                const count = row[
                                  cd.key as keyof typeof row
                                ] as number;
                                const val = count > 0 ? String(count) : "—";
                                const hl = medCustom.shouldHighlight(
                                  cd.key,
                                  val,
                                );
                                return (
                                  <td
                                    key={cd.key}
                                    className="px-3 py-3 text-center"
                                    style={medCustom.getColumnStyle(
                                      cd.key,
                                      false,
                                    )}
                                  >
                                    {count > 0 ? (
                                      hl ? (
                                        <span
                                          className={`inline-flex items-center justify-center min-w-[28px] px-2 py-0.5 border-2 font-bold text-xs ${hl.style === "circle" ? "rounded-full" : "rounded-md"}`}
                                          style={{
                                            borderColor: hl.color,
                                            backgroundColor: `${hl.color}20`,
                                            color: hl.color,
                                          }}
                                        >
                                          {count}
                                        </span>
                                      ) : (
                                        <span
                                          className={`inline-flex items-center justify-center min-w-[24px] px-1.5 py-0.5 rounded-full text-xs font-bold border ${cd.bgClass} ${cd.colorClass}`}
                                        >
                                          {count}
                                        </span>
                                      )
                                    ) : (
                                      <span className="text-muted-foreground text-xs">
                                        —
                                      </span>
                                    )}
                                  </td>
                                );
                              })}
                              <td
                                className="px-3 py-3 text-center"
                                style={medCustom.getColumnStyle("total", false)}
                              >
                                <span className="inline-flex items-center justify-center min-w-[28px] px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 text-xs font-bold">
                                  {row.totalVisits}
                                </span>
                              </td>
                              <td className="px-3 py-3 text-center">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-7 w-7 p-0"
                                  onClick={() =>
                                    setMedHistorySoldier(row.soldierId)
                                  }
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </Button>
                              </td>
                            </tr>
                          ))}
                          {medSoldierRows.length === 0 && (
                            <tr>
                              <td
                                colSpan={9}
                                className="p-12 text-center text-muted-foreground"
                              >
                                لا توجد سجلات طبية
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                    <TablePagination
                      currentPage={medSafePage}
                      totalItems={medSoldierRows.length}
                      pageSize={medPageSize}
                      onPageChange={setMedPage}
                      onPageSizeChange={(s) => {
                        setMedPageSize(s);
                        setMedPage(1);
                      }}
                    />
                  </div>
                </div>
              );
            })()}

          {/* ═══════ FITNESS TAB ═══════ */}
          {tab === "fitness" &&
            (() => {
              // Build per-soldier fitness summary
              const soldiersWithFit = filtered
                .map((s) => {
                  const soldierTests = fitnessTests
                    .filter((t) => t.soldierId === s.id)
                    .sort((a, b) => a.date.localeCompare(b.date));
                  const lastTest =
                    soldierTests.length > 0
                      ? soldierTests[soldierTests.length - 1]
                      : null;
                  const level =
                    lastTest?.overallPercent != null
                      ? lastTest.overallPercent >= 70
                        ? "أ"
                        : lastTest.overallPercent >= 50
                          ? "ب"
                          : "ج"
                      : null;
                  return {
                    soldier: s,
                    tests: soldierTests,
                    lastTest,
                    level,
                    totalTests: soldierTests.length,
                  };
                })
                .filter((x) => x.totalTests > 0);

              // Apply fitness-specific filters
              let filteredSoldiers = soldiersWithFit;
              if (fitFilterUnit)
                filteredSoldiers = filteredSoldiers.filter(
                  (x) => x.soldier.unitId === fitFilterUnit,
                );
              if (fitFilterLevel)
                filteredSoldiers = filteredSoldiers.filter(
                  (x) => x.level === fitFilterLevel,
                );
              if (fitFilterMinPct)
                filteredSoldiers = filteredSoldiers.filter(
                  (x) =>
                    x.lastTest?.overallPercent != null &&
                    x.lastTest.overallPercent >= Number(fitFilterMinPct),
                );
              if (fitFilterMaxPct)
                filteredSoldiers = filteredSoldiers.filter(
                  (x) =>
                    x.lastTest?.overallPercent != null &&
                    x.lastTest.overallPercent <= Number(fitFilterMaxPct),
                );
              if (fitSearchQuery) {
                const q = fitSearchQuery.trim().toLowerCase();
                filteredSoldiers = filteredSoldiers.filter(
                  (x) =>
                    x.soldier.name.toLowerCase().includes(q) ||
                    x.soldier.militaryNumber.includes(q),
                );
              }

              const pagedSoldiers = filteredSoldiers.slice(
                (fitPage - 1) * fitPageSize,
                fitPage * fitPageSize,
              );

              const testedCount = soldiersWithFit.filter(
                (x) => x.totalTests > 0,
              ).length;
              const totalTestsCount = fitnessTests.filter((t) =>
                filtered.some((s) => s.id === t.soldierId),
              ).length;
              const allPercents = soldiersWithFit
                .filter((x) => x.lastTest?.overallPercent != null)
                .map((x) => x.lastTest!.overallPercent!);
              const avgPercent =
                allPercents.length > 0
                  ? (
                      allPercents.reduce((a, b) => a + b, 0) /
                      allPercents.length
                    ).toFixed(1)
                  : "—";

              const FitSparkline = ({
                tests,
              }: {
                tests: { overallPercent?: number; date: string }[];
              }) => {
                const valid = tests
                  .filter((t) => t.overallPercent != null)
                  .slice(-6)
                  .map((t) => ({ p: t.overallPercent }));
                if (valid.length < 2)
                  return (
                    <span className="text-[10px] text-muted-foreground">—</span>
                  );
                return (
                  <ResponsiveContainer width={60} height={24}>
                    <LineChart data={valid}>
                      <Line
                        type="monotone"
                        dataKey="p"
                        stroke="hsl(var(--primary))"
                        strokeWidth={1.5}
                        dot={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                );
              };

              return (
                <div className="space-y-5">
                  <div className="grid grid-cols-3 gap-4">
                    {[
                      {
                        label: "جندي مختبر",
                        value: testedCount,
                        icon: Users,
                        color: "text-foreground",
                      },
                      {
                        label: "إجمالي الاختبارات",
                        value: totalTestsCount,
                        icon: Dumbbell,
                        color: "text-emerald-600",
                      },
                      {
                        label: "متوسط النسبة",
                        value: avgPercent === "—" ? "—" : `${avgPercent}%`,
                        icon: TrendingUp,
                        color: "text-primary",
                      },
                    ].map((card, i) => (
                      <div
                        key={i}
                        className="relative overflow-hidden bg-card border border-border rounded-2xl p-5 hover:border-primary/30 transition-all group"
                        style={fitPageCustom.getCardStyle()}
                      >
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <p
                              className="text-3xl font-bold font-heading text-foreground"
                              style={fitPageCustom.getCardValueStyle()}
                            >
                              {card.value}
                            </p>
                            <p
                              className="text-sm font-medium text-muted-foreground"
                              style={fitPageCustom.getCardLabelStyle()}
                            >
                              {card.label}
                            </p>
                          </div>
                          <div
                            className={`p-3 rounded-xl ${card.color} bg-opacity-15`}
                          >
                            <card.icon className="w-6 h-6" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Filters */}
                  <div
                    className="bg-card border border-border rounded-2xl p-4"
                    style={fitPageCustom.getFilterStyle()}
                  >
                    <div className="flex flex-wrap gap-3 items-center">
                      <div className="relative max-w-[220px]">
                        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          value={fitSearchQuery}
                          onChange={(e) => {
                            setFitSearchQuery(e.target.value);
                            setFitPage(1);
                          }}
                          placeholder="بحث بالاسم أو الرقم..."
                          className="pr-10"
                        />
                      </div>
                      <select
                        className={selectClass + " max-w-[180px]"}
                        value={fitFilterUnit}
                        onChange={(e) => {
                          setFitFilterUnit(e.target.value);
                          setFitPage(1);
                        }}
                      >
                        <option value="">كل الوحدات</option>
                        {units.map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.name}
                          </option>
                        ))}
                      </select>
                      <select
                        className={selectClass + " max-w-[150px]"}
                        value={fitFilterLevel}
                        onChange={(e) => {
                          setFitFilterLevel(e.target.value);
                          setFitPage(1);
                        }}
                      >
                        <option value="">كل المستويات</option>
                        <option value="أ">مستوى أ (≥70%)</option>
                        <option value="ب">مستوى ب (50-69%)</option>
                        <option value="ج">مستوى ج (&lt;50%)</option>
                      </select>
                      <div className="flex items-center gap-1.5">
                        <Input
                          type="number"
                          placeholder="من %"
                          className="h-9 w-20 text-sm"
                          value={fitFilterMinPct}
                          onChange={(e) => {
                            setFitFilterMinPct(e.target.value);
                            setFitPage(1);
                          }}
                        />
                        <span className="text-xs text-muted-foreground">
                          إلى
                        </span>
                        <Input
                          type="number"
                          placeholder="إلى %"
                          className="h-9 w-20 text-sm"
                          value={fitFilterMaxPct}
                          onChange={(e) => {
                            setFitFilterMaxPct(e.target.value);
                            setFitPage(1);
                          }}
                        />
                      </div>
                      {(fitFilterUnit ||
                        fitFilterLevel ||
                        fitFilterMinPct ||
                        fitFilterMaxPct ||
                        fitSearchQuery) && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setFitFilterUnit("");
                            setFitFilterLevel("");
                            setFitFilterMinPct("");
                            setFitFilterMaxPct("");
                            setFitSearchQuery("");
                            setFitPage(1);
                          }}
                          className="text-xs gap-1 h-8"
                        >
                          <X className="w-3 h-3" />
                          مسح الفلاتر
                        </Button>
                      )}
                      <div className="mr-auto flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const allTests = fitnessTests.filter((t) =>
                              filtered.some((s) => s.id === t.soldierId),
                            );
                            const data = allTests.map((t, i) => {
                              const s = soldiers.find(
                                (s) => s.id === t.soldierId,
                              );
                              return {
                                م: String(i + 1),
                                الاسم: s?.name || "",
                                "الرقم العسكري": s?.militaryNumber || "",
                                التاريخ: t.date,
                                ضغط: String(t.pushUps),
                                بطن: String(t.sitUps),
                                عقلة: String(t.pullUps),
                                "جري معدل": String(t.modifiedPushUps),
                                "جري (ثانية)": String(t.runTimeSeconds),
                                "النسبة %": String(t.overallPercent ?? ""),
                              };
                            });
                            exportExcel(data, "تقرير_اللياقة");
                          }}
                          className="gap-1.5 h-8"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Excel
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const allTests = fitnessTests.filter((t) =>
                              filtered.some((s) => s.id === t.soldierId),
                            );
                            const data = allTests.map((t, i) => {
                              const s = soldiers.find(
                                (s) => s.id === t.soldierId,
                              );
                              return {
                                م: String(i + 1),
                                الاسم: s?.name || "",
                                "الرقم العسكري": s?.militaryNumber || "",
                                التاريخ: t.date,
                                ضغط: String(t.pushUps),
                                بطن: String(t.sitUps),
                                عقلة: String(t.pullUps),
                                "جري معدل": String(t.modifiedPushUps),
                                "جري (ثانية)": String(t.runTimeSeconds),
                                "النسبة %": String(t.overallPercent ?? ""),
                              };
                            });
                            exportWord(data, "تقرير_اللياقة", "تقرير اللياقة");
                          }}
                          className="gap-1.5 h-8"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Word
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Soldiers table */}
                  <div className="bg-card border border-border rounded-2xl overflow-hidden">
                    <div className="px-5 py-3 border-b border-border flex items-center justify-between">
                      <h3 className="font-heading text-sm font-bold text-foreground flex items-center gap-2">
                        <Dumbbell className="w-4 h-4 text-primary" />
                        نتائج اللياقة حسب الجندي
                      </h3>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-border bg-muted/40">
                            {[
                              { k: "num", l: "#", a: "right" },
                              { k: "name", l: "الجندي", a: "right" },
                              { k: "milNum", l: "الرقم العسكري", a: "right" },
                              { k: "pushups", l: "ضغط", a: "center" },
                              { k: "situps", l: "بطن", a: "center" },
                              { k: "pullups", l: "عقلة", a: "center" },
                              { k: "run", l: "جري", a: "center" },
                              { k: "pct", l: "النسبة %", a: "center" },
                              { k: "level", l: "المستوى", a: "center" },
                              { k: "count", l: "الاختبارات", a: "center" },
                              { k: "_perf", l: "الأداء", a: "center" },
                              { k: "_view", l: "", a: "center" },
                            ].map((col) => (
                              <th
                                key={col.k}
                                className={`text-${col.a} px-3 py-3 font-semibold text-xs text-muted-foreground`}
                                style={fitCustom.getColumnStyle(col.k, true)}
                              >
                                {fitCustom.getHeaderLabel(col.k, col.l)}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {pagedSoldiers.map(
                            (
                              {
                                soldier: s,
                                lastTest,
                                level,
                                totalTests,
                                tests,
                              },
                              idx,
                            ) => (
                              <tr
                                key={s.id}
                                className={`border-b transition-colors ${fitCustom.getHoverClass()}`}
                                style={fitCustom.getRowStyle()}
                                onMouseEnter={(e) => {
                                  if (fitCustom.config.hoverColor)
                                    (
                                      e.currentTarget as HTMLElement
                                    ).style.backgroundColor =
                                      fitCustom.config.hoverColor;
                                }}
                                onMouseLeave={(e) => {
                                  if (fitCustom.config.hoverColor)
                                    (
                                      e.currentTarget as HTMLElement
                                    ).style.backgroundColor = "";
                                }}
                              >
                                <td
                                  className="px-4 py-3 text-xs text-muted-foreground"
                                  style={fitCustom.getColumnStyle("num", false)}
                                >
                                  {(fitPage - 1) * fitPageSize + idx + 1}
                                </td>
                                <td
                                  className="px-4 py-3 font-bold text-foreground whitespace-nowrap"
                                  style={fitCustom.getColumnStyle(
                                    "name",
                                    false,
                                  )}
                                >
                                  {s.name}
                                </td>
                                <td
                                  className="px-4 py-3 font-mono text-xs text-muted-foreground"
                                  style={fitCustom.getColumnStyle(
                                    "milNum",
                                    false,
                                  )}
                                >
                                  {s.militaryNumber}
                                </td>
                                {lastTest ? (
                                  <>
                                    <td
                                      className="text-center px-3 py-3 font-medium text-foreground"
                                      style={fitCustom.getColumnStyle(
                                        "pushups",
                                        false,
                                      )}
                                    >
                                      {(() => {
                                        const hl = fitCustom.shouldHighlight(
                                          "pushups",
                                          String(lastTest.pushUps),
                                        );
                                        return hl ? (
                                          <span
                                            className={`inline-flex items-center justify-center px-2 py-0.5 border-2 ${hl.style === "circle" ? "rounded-full" : "rounded-md"}`}
                                            style={{
                                              borderColor: hl.color,
                                              backgroundColor: `${hl.color}20`,
                                            }}
                                          >
                                            {lastTest.pushUps}
                                          </span>
                                        ) : (
                                          lastTest.pushUps
                                        );
                                      })()}
                                    </td>
                                    <td
                                      className="text-center px-3 py-3 font-medium text-foreground"
                                      style={fitCustom.getColumnStyle(
                                        "situps",
                                        false,
                                      )}
                                    >
                                      {(() => {
                                        const hl = fitCustom.shouldHighlight(
                                          "situps",
                                          String(lastTest.sitUps),
                                        );
                                        return hl ? (
                                          <span
                                            className={`inline-flex items-center justify-center px-2 py-0.5 border-2 ${hl.style === "circle" ? "rounded-full" : "rounded-md"}`}
                                            style={{
                                              borderColor: hl.color,
                                              backgroundColor: `${hl.color}20`,
                                            }}
                                          >
                                            {lastTest.sitUps}
                                          </span>
                                        ) : (
                                          lastTest.sitUps
                                        );
                                      })()}
                                    </td>
                                    <td
                                      className="text-center px-3 py-3 font-medium text-foreground"
                                      style={fitCustom.getColumnStyle(
                                        "pullups",
                                        false,
                                      )}
                                    >
                                      {(() => {
                                        const hl = fitCustom.shouldHighlight(
                                          "pullups",
                                          String(lastTest.pullUps),
                                        );
                                        return hl ? (
                                          <span
                                            className={`inline-flex items-center justify-center px-2 py-0.5 border-2 ${hl.style === "circle" ? "rounded-full" : "rounded-md"}`}
                                            style={{
                                              borderColor: hl.color,
                                              backgroundColor: `${hl.color}20`,
                                            }}
                                          >
                                            {lastTest.pullUps}
                                          </span>
                                        ) : (
                                          lastTest.pullUps
                                        );
                                      })()}
                                    </td>
                                    <td
                                      className="text-center px-3 py-3 font-medium text-foreground"
                                      style={fitCustom.getColumnStyle(
                                        "run",
                                        false,
                                      )}
                                    >
                                      {Math.floor(lastTest.runTimeSeconds / 60)}
                                      :
                                      {String(
                                        lastTest.runTimeSeconds % 60,
                                      ).padStart(2, "0")}
                                    </td>
                                    <td
                                      className="text-center px-3 py-3"
                                      style={fitCustom.getColumnStyle(
                                        "pct",
                                        false,
                                      )}
                                    >
                                      {lastTest.overallPercent != null ? (
                                        <span
                                          className={`font-bold text-sm ${lastTest.overallPercent >= 70 ? "text-emerald-600" : lastTest.overallPercent >= 50 ? "text-sky-500" : "text-destructive"}`}
                                        >
                                          {lastTest.overallPercent}%
                                        </span>
                                      ) : (
                                        "—"
                                      )}
                                    </td>
                                    <td
                                      className="text-center px-3 py-3"
                                      style={fitCustom.getColumnStyle(
                                        "level",
                                        false,
                                      )}
                                    >
                                      {level
                                        ? (() => {
                                            const hl =
                                              fitCustom.shouldHighlight(
                                                "level",
                                                level,
                                              );
                                            const badge = (
                                              <Badge
                                                variant={
                                                  level === "أ"
                                                    ? "default"
                                                    : level === "ب"
                                                      ? "secondary"
                                                      : "destructive"
                                                }
                                                className="text-[11px] min-w-[28px]"
                                              >
                                                {level}
                                              </Badge>
                                            );
                                            return hl ? (
                                              <span
                                                className={`inline-flex items-center justify-center px-1 py-0.5 border-2 ${hl.style === "circle" ? "rounded-full" : "rounded-md"}`}
                                                style={{
                                                  borderColor: hl.color,
                                                  backgroundColor: `${hl.color}20`,
                                                }}
                                              >
                                                {badge}
                                              </span>
                                            ) : (
                                              badge
                                            );
                                          })()
                                        : "—"}
                                    </td>
                                  </>
                                ) : (
                                  <>
                                    <td
                                      className="text-center px-3 py-3 text-xs text-muted-foreground"
                                      style={fitCustom.getColumnStyle(
                                        "pushups",
                                        false,
                                      )}
                                    >
                                      —
                                    </td>
                                    <td
                                      className="text-center px-3 py-3 text-xs text-muted-foreground"
                                      style={fitCustom.getColumnStyle(
                                        "situps",
                                        false,
                                      )}
                                    >
                                      —
                                    </td>
                                    <td
                                      className="text-center px-3 py-3 text-xs text-muted-foreground"
                                      style={fitCustom.getColumnStyle(
                                        "pullups",
                                        false,
                                      )}
                                    >
                                      —
                                    </td>
                                    <td
                                      className="text-center px-3 py-3 text-xs text-muted-foreground"
                                      style={fitCustom.getColumnStyle(
                                        "run",
                                        false,
                                      )}
                                    >
                                      —
                                    </td>
                                    <td
                                      className="text-center px-3 py-3 text-xs text-muted-foreground"
                                      style={fitCustom.getColumnStyle(
                                        "pct",
                                        false,
                                      )}
                                    >
                                      —
                                    </td>
                                    <td
                                      className="text-center px-3 py-3 text-xs text-muted-foreground"
                                      style={fitCustom.getColumnStyle(
                                        "level",
                                        false,
                                      )}
                                    >
                                      —
                                    </td>
                                  </>
                                )}
                                <td
                                  className="text-center px-3 py-3 text-xs text-muted-foreground"
                                  style={fitCustom.getColumnStyle(
                                    "count",
                                    false,
                                  )}
                                >
                                  {totalTests}
                                </td>
                                <td className="text-center px-3 py-3">
                                  <FitSparkline tests={tests} />
                                </td>
                                <td className="text-center px-3 py-3">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setFitDetailSoldier(s)}
                                    className="h-8 w-8 p-0 hover:bg-primary/10 rounded-lg"
                                  >
                                    <Eye className="w-4 h-4 text-primary" />
                                  </Button>
                                </td>
                              </tr>
                            ),
                          )}
                          {filteredSoldiers.length === 0 && (
                            <tr>
                              <td
                                colSpan={12}
                                className="p-12 text-center text-muted-foreground"
                              >
                                لا توجد بيانات
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                    <TablePagination
                      currentPage={fitPage}
                      totalItems={filteredSoldiers.length}
                      pageSize={fitPageSize}
                      onPageChange={setFitPage}
                      onPageSizeChange={(s) => {
                        setFitPageSize(s);
                        setFitPage(1);
                      }}
                    />
                  </div>
                </div>
              );
            })()}

          {/* ═══════ SHOOTING TAB ═══════ */}
          {tab === "shooting" &&
            (() => {
              // Build per-soldier shooting summary
              const soldiersWithShoot = filtered
                .map((s) => {
                  const soldierTests = shootingTests.filter(
                    (t) => t.soldierId === s.id,
                  );
                  const byType: Record<string, typeof soldierTests> = {};
                  soldierTests.forEach((t) => {
                    if (!byType[t.shootingTypeId])
                      byType[t.shootingTypeId] = [];
                    byType[t.shootingTypeId].push(t);
                  });
                  Object.values(byType).forEach((arr) =>
                    arr.sort((a, b) => a.date.localeCompare(b.date)),
                  );
                  return {
                    soldier: s,
                    testsByType: byType,
                    totalTests: soldierTests.length,
                  };
                })
                .filter((x) => x.totalTests > 0);

              // Apply shooting-specific filters
              let filteredSoldiers = soldiersWithShoot;
              if (shootFilterUnit)
                filteredSoldiers = filteredSoldiers.filter(
                  (x) => x.soldier.unitId === shootFilterUnit,
                );
              if (shootFilterType)
                filteredSoldiers = filteredSoldiers.filter(
                  (x) => x.testsByType[shootFilterType]?.length > 0,
                );
              if (shootFilterGrade && shootFilterType) {
                const type = shootingTypes.find(
                  (st) => st.id === shootFilterType,
                );
                if (type) {
                  filteredSoldiers = filteredSoldiers.filter((x) => {
                    const tests = x.testsByType[shootFilterType];
                    if (!tests?.length) return false;
                    const lastTest = tests[tests.length - 1];
                    return getGrade(lastTest.score, type) === shootFilterGrade;
                  });
                }
              }
              if (shootSearchQuery) {
                const q = shootSearchQuery.trim().toLowerCase();
                filteredSoldiers = filteredSoldiers.filter(
                  (x) =>
                    x.soldier.name.toLowerCase().includes(q) ||
                    x.soldier.militaryNumber.includes(q),
                );
              }

              const pagedSoldiers = filteredSoldiers.slice(
                (shootPage - 1) * shootPageSize,
                shootPage * shootPageSize,
              );

              // Get trend arrow
              const getTrend = (tests: { score: number }[]) => {
                if (tests.length < 2) return null;
                const last = tests[tests.length - 1].score;
                const prev = tests[tests.length - 2].score;
                if (last > prev) return "up";
                if (last < prev) return "down";
                return "same";
              };

              // Mini sparkline component
              const MiniSparkline = ({
                tests,
              }: {
                tests: { score: number; date: string }[];
              }) => {
                if (tests.length < 2)
                  return (
                    <span className="text-[10px] text-muted-foreground">—</span>
                  );
                const data = tests.slice(-6).map((t) => ({ s: t.score }));
                return (
                  <ResponsiveContainer width={60} height={24}>
                    <LineChart data={data}>
                      <Line
                        type="monotone"
                        dataKey="s"
                        stroke="hsl(var(--primary))"
                        strokeWidth={1.5}
                        dot={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                );
              };

              // Unique grades for selected type
              const gradeOptions = shootFilterType
                ? (() => {
                    const type = shootingTypes.find(
                      (st) => st.id === shootFilterType,
                    );
                    if (!type) return [];
                    if (type.isTrainingAuthority)
                      return ["ممتاز", "جيد جداً", "جيد", "مقبول", "ضعيف"];
                    return [
                      ...new Set(type.scoreRanges.map((r: any) => r.label)),
                    ];
                  })()
                : [];

              return (
                <div className="space-y-5">
                  <div className="grid grid-cols-3 gap-4">
                    {[
                      {
                        label: "جندي مختبر",
                        value: soldiersWithShoot.filter((x) => x.totalTests > 0)
                          .length,
                        icon: Users,
                        color: "text-foreground",
                      },
                      {
                        label: "إجمالي الاختبارات",
                        value: shootingTests.filter((t) =>
                          filtered.some((s) => s.id === t.soldierId),
                        ).length,
                        icon: Crosshair,
                        color: "text-sky-600",
                      },
                      {
                        label: "أنواع الرماية",
                        value: shootingTypes.length,
                        icon: Award,
                        color: "text-primary",
                      },
                    ].map((card, i) => (
                      <div
                        key={i}
                        className="relative overflow-hidden bg-card border border-border rounded-2xl p-5 hover:border-primary/30 transition-all group"
                        style={shootPageCustom.getCardStyle()}
                      >
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <p
                              className="text-3xl font-bold font-heading text-foreground"
                              style={shootPageCustom.getCardValueStyle()}
                            >
                              {card.value}
                            </p>
                            <p
                              className="text-sm font-medium text-muted-foreground"
                              style={shootPageCustom.getCardLabelStyle()}
                            >
                              {card.label}
                            </p>
                          </div>
                          <div
                            className={`p-3 rounded-xl ${card.color} bg-opacity-15`}
                          >
                            <card.icon className="w-6 h-6" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Filters */}
                  <div
                    className="bg-card border border-border rounded-2xl p-4"
                    style={shootPageCustom.getFilterStyle()}
                  >
                    <div className="flex flex-wrap gap-3 items-center">
                      <div className="relative max-w-[220px]">
                        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          value={shootSearchQuery}
                          onChange={(e) => {
                            setShootSearchQuery(e.target.value);
                            setShootPage(1);
                          }}
                          placeholder="بحث بالاسم أو الرقم..."
                          className="pr-10"
                        />
                      </div>
                      <select
                        className={selectClass + " max-w-[180px]"}
                        value={shootFilterUnit}
                        onChange={(e) => {
                          setShootFilterUnit(e.target.value);
                          setShootPage(1);
                        }}
                      >
                        <option value="">كل الوحدات</option>
                        {units.map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.name}
                          </option>
                        ))}
                      </select>
                      <select
                        className={selectClass + " max-w-[180px]"}
                        value={shootFilterType}
                        onChange={(e) => {
                          setShootFilterType(e.target.value);
                          setShootFilterGrade("");
                          setShootPage(1);
                        }}
                      >
                        <option value="">كل أنواع الرماية</option>
                        {shootingTypes.map((st) => (
                          <option key={st.id} value={st.id}>
                            {st.name}
                          </option>
                        ))}
                      </select>
                      {shootFilterType && gradeOptions.length > 0 && (
                        <select
                          className={selectClass + " max-w-[150px]"}
                          value={shootFilterGrade}
                          onChange={(e) => {
                            setShootFilterGrade(e.target.value);
                            setShootPage(1);
                          }}
                        >
                          <option value="">كل التقييمات</option>
                          {gradeOptions.map((g) => (
                            <option key={g} value={g}>
                              {g}
                            </option>
                          ))}
                        </select>
                      )}
                      {(shootFilterUnit ||
                        shootFilterType ||
                        shootFilterGrade ||
                        shootSearchQuery) && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setShootFilterUnit("");
                            setShootFilterType("");
                            setShootFilterGrade("");
                            setShootSearchQuery("");
                            setShootPage(1);
                          }}
                          className="text-xs gap-1 h-8"
                        >
                          <X className="w-3 h-3" />
                          مسح الفلاتر
                        </Button>
                      )}
                      <div className="mr-auto flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const allTests = shootingTests.filter((t) =>
                              filtered.some((s) => s.id === t.soldierId),
                            );
                            const data = allTests.map((t, i) => {
                              const s = soldiers.find(
                                (s) => s.id === t.soldierId,
                              );
                              const type = shootingTypes.find(
                                (st) => st.id === t.shootingTypeId,
                              );
                              return {
                                م: String(i + 1),
                                الاسم: s?.name || "",
                                "الرقم العسكري": s?.militaryNumber || "",
                                النوع: type?.name || "",
                                التاريخ: t.date,
                                الدرجة: String(t.score),
                                التقييم: type ? getGrade(t.score, type) : "",
                              };
                            });
                            exportExcel(data, "تقرير_الرماية");
                          }}
                          className="gap-1.5 h-8"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Excel
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const allTests = shootingTests.filter((t) =>
                              filtered.some((s) => s.id === t.soldierId),
                            );
                            const data = allTests.map((t, i) => {
                              const s = soldiers.find(
                                (s) => s.id === t.soldierId,
                              );
                              const type = shootingTypes.find(
                                (st) => st.id === t.shootingTypeId,
                              );
                              return {
                                م: String(i + 1),
                                الاسم: s?.name || "",
                                "الرقم العسكري": s?.militaryNumber || "",
                                النوع: type?.name || "",
                                التاريخ: t.date,
                                الدرجة: String(t.score),
                                التقييم: type ? getGrade(t.score, type) : "",
                              };
                            });
                            exportWord(data, "تقرير_الرماية", "تقرير الرماية");
                          }}
                          className="gap-1.5 h-8"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Word
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Soldiers table with shooting columns */}
                  <div className="bg-card border border-border rounded-2xl overflow-hidden">
                    <div className="px-5 py-3 border-b border-border flex items-center justify-between">
                      <h3 className="font-heading text-sm font-bold text-foreground flex items-center gap-2">
                        <Crosshair className="w-4 h-4 text-primary" />
                        نتائج الرماية حسب الجندي
                      </h3>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-border bg-muted/40">
                            {[
                              { k: "num", l: "#", a: "right" },
                              { k: "name", l: "الجندي", a: "right" },
                              { k: "milNum", l: "الرقم العسكري", a: "right" },
                              { k: "att", l: "التمام", a: "right" },
                            ].map((col) => (
                              <th
                                key={col.k}
                                className={`text-${col.a} px-4 py-3 font-semibold text-xs text-muted-foreground`}
                                style={shootCustom.getColumnStyle(col.k, true)}
                              >
                                {shootCustom.getHeaderLabel(col.k, col.l)}
                              </th>
                            ))}
                            {shootingTypes.map((st) => (
                              <th
                                key={st.id}
                                className="text-center px-3 py-3 font-semibold text-xs text-muted-foreground"
                                style={shootCustom.getColumnStyle(st.id, true)}
                              >
                                {shootCustom.getHeaderLabel(st.id, st.name)}
                              </th>
                            ))}
                            <th
                              className="text-center px-3 py-3 font-semibold text-xs text-muted-foreground"
                              style={shootCustom.getColumnStyle("perf", true)}
                            >
                              {shootCustom.getHeaderLabel("perf", "الأداء")}
                            </th>
                            <th className="text-center px-3 py-3 font-semibold text-xs text-muted-foreground w-10"></th>
                          </tr>
                        </thead>
                        <tbody>
                          {pagedSoldiers.map(
                            ({ soldier: s, testsByType }, idx) => (
                              <tr
                                key={s.id}
                                className={`border-b transition-colors ${shootCustom.getHoverClass()}`}
                                style={shootCustom.getRowStyle()}
                                onMouseEnter={(e) => {
                                  if (shootCustom.config.hoverColor)
                                    (
                                      e.currentTarget as HTMLElement
                                    ).style.backgroundColor =
                                      shootCustom.config.hoverColor;
                                }}
                                onMouseLeave={(e) => {
                                  if (shootCustom.config.hoverColor)
                                    (
                                      e.currentTarget as HTMLElement
                                    ).style.backgroundColor = "";
                                }}
                              >
                                <td
                                  className="px-4 py-3 text-xs text-muted-foreground font-mono"
                                  style={shootCustom.getColumnStyle(
                                    "num",
                                    false,
                                  )}
                                >
                                  {(shootPage - 1) * shootPageSize + idx + 1}
                                </td>
                                <td
                                  className="px-4 py-3 font-bold text-foreground whitespace-nowrap"
                                  style={shootCustom.getColumnStyle(
                                    "name",
                                    false,
                                  )}
                                >
                                  {s.name}
                                </td>
                                <td
                                  className="px-4 py-3 font-mono text-xs text-muted-foreground"
                                  style={shootCustom.getColumnStyle(
                                    "milNum",
                                    false,
                                  )}
                                >
                                  {s.militaryNumber}
                                </td>
                                <td
                                  className="px-4 py-3 text-xs"
                                  style={shootCustom.getColumnStyle(
                                    "att",
                                    false,
                                  )}
                                >
                                  {(() => {
                                    const val = s.attendance || "—";
                                    const hl = shootCustom.shouldHighlight(
                                      "att",
                                      val,
                                    );
                                    return hl ? (
                                      <span
                                        className={`inline-flex items-center justify-center px-2 py-0.5 border-2 ${hl.style === "circle" ? "rounded-full" : "rounded-md"}`}
                                        style={{
                                          borderColor: hl.color,
                                          backgroundColor: `${hl.color}20`,
                                        }}
                                      >
                                        {val}
                                      </span>
                                    ) : (
                                      val
                                    );
                                  })()}
                                </td>
                                {shootingTypes.map((st) => {
                                  const tests = testsByType[st.id];
                                  if (!tests?.length)
                                    return (
                                      <td
                                        key={st.id}
                                        className="text-center px-3 py-3 text-xs text-muted-foreground"
                                        style={shootCustom.getColumnStyle(
                                          st.id,
                                          false,
                                        )}
                                      >
                                        —
                                      </td>
                                    );
                                  const lastTest = tests[tests.length - 1];
                                  const grade = getGrade(lastTest.score, st);
                                  const gradeColor =
                                    grade === "ممتاز"
                                      ? "text-emerald-600"
                                      : grade === "جيد جداً"
                                        ? "text-emerald-500"
                                        : grade === "جيد"
                                          ? "text-sky-500"
                                          : grade === "مقبول"
                                            ? "text-amber-500"
                                            : grade === "ضعيف"
                                              ? "text-destructive"
                                              : "text-muted-foreground";
                                  const scoreStr = String(lastTest.score);
                                  const hl =
                                    shootCustom.shouldHighlight(
                                      st.id,
                                      scoreStr,
                                    ) ||
                                    shootCustom.shouldHighlight(st.id, grade);
                                  return (
                                    <td
                                      key={st.id}
                                      className="text-center px-3 py-3"
                                      style={shootCustom.getColumnStyle(
                                        st.id,
                                        false,
                                      )}
                                    >
                                      {hl ? (
                                        <span
                                          className={`inline-flex flex-col items-center justify-center px-2 py-0.5 border-2 ${hl.style === "circle" ? "rounded-full" : "rounded-md"}`}
                                          style={{
                                            borderColor: hl.color,
                                            backgroundColor: `${hl.color}20`,
                                          }}
                                        >
                                          <span
                                            className={`font-bold text-sm ${gradeColor}`}
                                          >
                                            {lastTest.score}
                                          </span>
                                          <span
                                            className={`text-[10px] ${gradeColor}`}
                                          >
                                            {grade}
                                          </span>
                                        </span>
                                      ) : (
                                        <>
                                          <span
                                            className={`font-bold text-sm ${gradeColor}`}
                                          >
                                            {lastTest.score}
                                          </span>
                                          <span
                                            className={`block text-[10px] ${gradeColor}`}
                                          >
                                            {grade}
                                          </span>
                                        </>
                                      )}
                                    </td>
                                  );
                                })}
                                <td
                                  className="text-center px-3 py-3"
                                  style={shootCustom.getColumnStyle(
                                    "perf",
                                    false,
                                  )}
                                >
                                  {(() => {
                                    const allTests = Object.values(testsByType)
                                      .flat()
                                      .sort((a, b) =>
                                        a.date.localeCompare(b.date),
                                      );
                                    return <MiniSparkline tests={allTests} />;
                                  })()}
                                </td>
                                <td className="text-center px-3 py-3">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setShootDetailSoldier(s)}
                                    className="h-8 w-8 p-0 hover:bg-primary/10 rounded-lg"
                                  >
                                    <Eye className="w-4 h-4 text-primary" />
                                  </Button>
                                </td>
                              </tr>
                            ),
                          )}
                          {filteredSoldiers.length === 0 && (
                            <tr>
                              <td
                                colSpan={shootingTypes.length + 6}
                                className="p-12 text-center text-muted-foreground"
                              >
                                لا توجد بيانات
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                    <TablePagination
                      currentPage={shootPage}
                      totalItems={filteredSoldiers.length}
                      pageSize={shootPageSize}
                      onPageChange={setShootPage}
                      onPageSizeChange={(s) => {
                        setShootPageSize(s);
                        setShootPage(1);
                      }}
                    />
                  </div>
                </div>
              );
            })()}

          {/* ═══════ PUNISHMENTS TAB ═══════ */}
          {tab === "punishments" &&
            (() => {
              let filteredPunish = punishmentRecords
                .filter((p) => filtered.some((s) => s.id === p.soldierId))
                .sort((a, b) => b.date.localeCompare(a.date));
              if (punishSearchQuery) {
                const q = punishSearchQuery.trim().toLowerCase();
                filteredPunish = filteredPunish.filter((p) => {
                  const s = soldiers.find((s) => s.id === p.soldierId);
                  return (
                    s &&
                    (s.name.toLowerCase().includes(q) ||
                      s.militaryNumber.includes(q))
                  );
                });
              }
              const pagedPunish = filteredPunish.slice(
                (punishPage - 1) * punishPageSize,
                punishPage * punishPageSize,
              );
              return (
                <div className="space-y-5">
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      {
                        label: "جزاء",
                        value: filteredPunish.length,
                        icon: AlertTriangle,
                        color: "text-amber-600",
                      },
                      {
                        label: "جندي",
                        value: new Set(filteredPunish.map((p) => p.soldierId))
                          .size,
                        icon: Users,
                        color: "text-foreground",
                      },
                    ].map((card, i) => (
                      <div
                        key={i}
                        className="relative overflow-hidden bg-card border border-border rounded-2xl p-5 hover:border-primary/30 transition-all group"
                        style={punishPageCustom.getCardStyle()}
                      >
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <p
                              className="text-3xl font-bold font-heading text-foreground"
                              style={punishPageCustom.getCardValueStyle()}
                            >
                              {card.value}
                            </p>
                            <p
                              className="text-sm font-medium text-muted-foreground"
                              style={punishPageCustom.getCardLabelStyle()}
                            >
                              {card.label}
                            </p>
                          </div>
                          <div
                            className={`p-3 rounded-xl ${card.color} bg-opacity-15`}
                          >
                            <card.icon className="w-6 h-6" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Search & Filters */}
                  <div
                    className="bg-card border border-border rounded-2xl p-4"
                    style={punishPageCustom.getFilterStyle()}
                  >
                    <div className="flex flex-wrap gap-3 items-center">
                      <div className="relative max-w-[220px]">
                        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          value={punishSearchQuery}
                          onChange={(e) => {
                            setPunishSearchQuery(e.target.value);
                            setPunishPage(1);
                          }}
                          placeholder="بحث بالاسم أو الرقم..."
                          className="pr-10"
                        />
                      </div>
                      {punishSearchQuery && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setPunishSearchQuery("");
                            setPunishPage(1);
                          }}
                          className="text-xs gap-1 h-8"
                        >
                          <X className="w-3 h-3" />
                          مسح
                        </Button>
                      )}
                      <div className="mr-auto flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const data = filteredPunish.map((p, i) => {
                              const s = soldiers.find(
                                (s) => s.id === p.soldierId,
                              );
                              return {
                                م: String(i + 1),
                                الاسم: s?.name || "",
                                "الرقم العسكري": s?.militaryNumber || "",
                                النوع: p.punishmentType,
                                السبب: p.reason,
                                التاريخ: p.date,
                                ملاحظات: p.notes || "",
                              };
                            });
                            exportExcel(data, "تقرير_الجزاءات");
                          }}
                          className="gap-1.5 h-8"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Excel
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const data = filteredPunish.map((p, i) => {
                              const s = soldiers.find(
                                (s) => s.id === p.soldierId,
                              );
                              return {
                                م: String(i + 1),
                                الاسم: s?.name || "",
                                "الرقم العسكري": s?.militaryNumber || "",
                                النوع: p.punishmentType,
                                السبب: p.reason,
                                التاريخ: p.date,
                                ملاحظات: p.notes || "",
                              };
                            });
                            exportWord(
                              data,
                              "تقرير_الجزاءات",
                              "تقرير الجزاءات",
                            );
                          }}
                          className="gap-1.5 h-8"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Word
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div className="bg-card border border-border rounded-2xl overflow-hidden">
                    <div className="px-5 py-3 border-b border-border flex items-center justify-between">
                      <h3 className="font-heading text-sm font-bold text-foreground flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-primary" />
                        سجل الجزاءات
                      </h3>
                      <span className="text-xs text-muted-foreground">
                        {filteredPunish.length} سجل
                      </span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-border bg-muted/40">
                            {[
                              { k: "num", l: "#" },
                              { k: "name", l: "الجندي" },
                              { k: "milNum", l: "الرقم العسكري" },
                              { k: "type", l: "النوع" },
                              { k: "reason", l: "السبب" },
                              { k: "date", l: "التاريخ" },
                              { k: "notes", l: "ملاحظات" },
                            ].map((col) => (
                              <th
                                key={col.k}
                                className="text-right px-4 py-3 font-semibold text-xs text-muted-foreground"
                                style={punishCustom.getColumnStyle(col.k, true)}
                              >
                                {punishCustom.getHeaderLabel(col.k, col.l)}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {pagedPunish.map((p, idx) => {
                            const s = soldiers.find(
                              (s) => s.id === p.soldierId,
                            );
                            return (
                              <tr
                                key={p.id}
                                className={`border-b transition-colors ${punishCustom.getHoverClass()}`}
                                style={punishCustom.getRowStyle()}
                                onMouseEnter={(e) => {
                                  if (punishCustom.config.hoverColor)
                                    (
                                      e.currentTarget as HTMLElement
                                    ).style.backgroundColor =
                                      punishCustom.config.hoverColor;
                                }}
                                onMouseLeave={(e) => {
                                  if (punishCustom.config.hoverColor)
                                    (
                                      e.currentTarget as HTMLElement
                                    ).style.backgroundColor = "";
                                }}
                              >
                                <td
                                  className="px-4 py-3 text-xs text-muted-foreground font-mono"
                                  style={punishCustom.getColumnStyle(
                                    "num",
                                    false,
                                  )}
                                >
                                  {(punishPage - 1) * punishPageSize + idx + 1}
                                </td>
                                <td
                                  className="px-4 py-3 font-bold text-foreground whitespace-nowrap"
                                  style={punishCustom.getColumnStyle(
                                    "name",
                                    false,
                                  )}
                                >
                                  {s?.name || "—"}
                                </td>
                                <td
                                  className="px-4 py-3 font-mono text-xs text-muted-foreground"
                                  style={punishCustom.getColumnStyle(
                                    "milNum",
                                    false,
                                  )}
                                >
                                  {s?.militaryNumber || "—"}
                                </td>
                                <td
                                  className="px-4 py-3"
                                  style={punishCustom.getColumnStyle(
                                    "type",
                                    false,
                                  )}
                                >
                                  {(() => {
                                    const val = p.punishmentType;
                                    const hl = punishCustom.shouldHighlight(
                                      "type",
                                      val,
                                    );
                                    const badge = (
                                      <Badge
                                        variant="destructive"
                                        className="text-[11px]"
                                      >
                                        {val}
                                      </Badge>
                                    );
                                    return hl ? (
                                      <span
                                        className={`inline-flex items-center justify-center px-1 py-0.5 border-2 ${hl.style === "circle" ? "rounded-full" : "rounded-md"}`}
                                        style={{
                                          borderColor: hl.color,
                                          backgroundColor: `${hl.color}20`,
                                        }}
                                      >
                                        {badge}
                                      </span>
                                    ) : (
                                      badge
                                    );
                                  })()}
                                </td>
                                <td
                                  className="px-4 py-3 text-xs"
                                  style={punishCustom.getColumnStyle(
                                    "reason",
                                    false,
                                  )}
                                >
                                  {p.reason}
                                </td>
                                <td
                                  className="px-4 py-3 text-xs text-muted-foreground"
                                  style={punishCustom.getColumnStyle(
                                    "date",
                                    false,
                                  )}
                                >
                                  {p.date}
                                </td>
                                <td
                                  className="px-4 py-3 text-xs text-muted-foreground max-w-[180px] truncate"
                                  style={punishCustom.getColumnStyle(
                                    "notes",
                                    false,
                                  )}
                                >
                                  {p.notes || "—"}
                                </td>
                              </tr>
                            );
                          })}
                          {filteredPunish.length === 0 && (
                            <tr>
                              <td
                                colSpan={7}
                                className="p-12 text-center text-muted-foreground"
                              >
                                لا توجد جزاءات
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                    <TablePagination
                      currentPage={punishPage}
                      totalItems={filteredPunish.length}
                      pageSize={punishPageSize}
                      onPageChange={setPunishPage}
                      onPageSizeChange={(s) => {
                        setPunishPageSize(s);
                        setPunishPage(1);
                      }}
                    />
                  </div>
                </div>
              );
            })()}

          {/* ═══════ STATS NUMBERS ═══════ */}
          {tab === "stats-numbers" &&
            (() => {
              const selectedPhase = phases.find(
                (p) => p.id === (filterPhase || selectedPhaseId),
              );
              const expectedCount = selectedPhase?.expectedCount || 0;
              const arrivedCount = filtered.length;
              const remainingCount = Math.max(0, expectedCount - arrivedCount);
              const selectionTested = selectedPhase?.selectionTestedCount || 0;
              const selectionNotTested = Math.max(
                0,
                arrivedCount - selectionTested,
              );

              const attendanceCounts = attendanceTypes.map((at) => ({
                name: at.name,
                color: at.color,
                affectsStrength: at.affectsStrength,
                count: filtered.filter(
                  (s) =>
                    s.attendance === at.name ||
                    s.secondaryAttendance === at.name,
                ).length,
              }));
              const presentCount = filtered.filter(
                (s) =>
                  !s.attendance ||
                  s.attendance === "حاضر" ||
                  !attendanceTypes.some((at) => at.name === s.attendance),
              ).length;
              const absentCount = attendanceCounts
                .filter((a) => a.affectsStrength)
                .reduce((sum, a) => sum + a.count, 0);
              const effectiveStrength = arrivedCount - absentCount;

              const soldierFit = filtered
                .map((s) => {
                  const tests = fitnessTests.filter(
                    (t) => t.soldierId === s.id,
                  );
                  if (!tests.length) return null;
                  const latest = tests.sort((a, b) =>
                    b.date.localeCompare(a.date),
                  )[0];
                  return latest.overallPercent;
                })
                .filter(Boolean) as number[];
              const levelA = soldierFit.filter((p) => p >= 70).length;
              const levelB = soldierFit.filter((p) => p >= 50 && p < 70).length;
              const levelC = soldierFit.filter((p) => p < 50).length;

              const eco = { ميسور: 0, متوسط: 0, محدود: 0 } as Record<
                string,
                number
              >;
              filtered.forEach((s) => {
                if (s.economicStatus && eco[s.economicStatus] !== undefined)
                  eco[s.economicStatus]++;
              });

              const mar = { أعزب: 0, متزوج: 0, أخرى: 0 } as Record<
                string,
                number
              >;
              filtered.forEach((s) => {
                mar[s.maritalStatus] = (mar[s.maritalStatus] || 0) + 1;
              });
              const marEntries = Object.entries(mar);

              const filteredIds = new Set(filtered.map((s) => s.id));
              const secMonitored = securityRecords.filter(
                (r) => r.status === "متابع" && filteredIds.has(r.soldierId),
              ).length;
              const secInspected = securityRecords.filter(
                (r) => r.status === "فحص" && filteredIds.has(r.soldierId),
              ).length;
              const secNotMonitored =
                filtered.length - secMonitored - secInspected;

              const shootingGradeLabels = [
                "ممتاز",
                "جيد جداً",
                "جيد",
                "مقبول",
                "ضعيف",
                "راسب",
              ];
              // Build matrix: rows = shooting types, columns per unit = 6 grade buckets
              const shootingMatrix = shootingTypes.map((type) => {
                const perUnit = units.map((unit) => {
                  const unitSoldierIds = filtered
                    .filter((s) => s.unitId === unit.id)
                    .map((s) => s.id);
                  const buckets: Record<string, number> = {};
                  shootingGradeLabels.forEach((g) => {
                    buckets[g] = 0;
                  });
                  unitSoldierIds.forEach((sid) => {
                    const soldierTypeTests = shootingTests
                      .filter(
                        (t) =>
                          t.soldierId === sid && t.shootingTypeId === type.id,
                      )
                      .sort((a, b) => b.date.localeCompare(a.date));
                    if (!soldierTypeTests.length) return;
                    const latest = soldierTypeTests[0];
                    const grade = getGrade(latest.score, type);
                    if (shootingGradeLabels.includes(grade)) buckets[grade]++;
                    else buckets["راسب"]++;
                  });
                  return { unit, buckets };
                });
                return { type, perUnit };
              });

              const rel = { مسلم: 0, مسيحي: 0 } as Record<string, number>;
              filtered.forEach((s) => {
                rel[s.religion] = (rel[s.religion] || 0) + 1;
              });
              const relEntries = Object.entries(rel);

              const govs = {} as Record<string, number>;
              filtered.forEach((s) => {
                if (s.governorate)
                  govs[s.governorate] = (govs[s.governorate] || 0) + 1;
              });
              const govsSorted = Object.entries(govs).sort(
                (a, b) => b[1] - a[1],
              );

              // Medical stats
              const filteredSoldierIds = new Set(filtered.map((s) => s.id));
              const relevantVisits = visits.filter((v) =>
                filteredSoldierIds.has(v.soldierId),
              );
              const relevantDismissals = dismissals.filter((d) =>
                filteredSoldierIds.has(d.soldierId),
              );
              const uniqueDates = new Set(relevantVisits.map((v) => v.date));
              const dayCount = uniqueDates.size || 1;
              const avgVisits = (relevantVisits.length / dayCount).toFixed(1);
              const extClinic = relevantVisits.filter(
                (v) => v.clinic === "خارجية",
              ).length;
              const emergency = relevantVisits.filter(
                (v) => v.clinic === "طوارئ",
              ).length;
              const totalCommittee = relevantDismissals.length;
              const pendingCommittee = relevantDismissals.filter(
                (d) => !d.result || d.result === "pending",
              ).length;
              const dismissed = relevantDismissals.filter(
                (d) => d.result === "غير لائق",
              ).length;

              // Resources stats
              const allSubUnits = units.flatMap((u) => u.subUnits || []);
              const relevantBarracks = barracks.filter((b) => {
                const sub = allSubUnits.find((s) => s.id === b.subUnitId);
                if (!sub) return false;
                return filtered.some((soldier) => soldier.subUnitId === sub.id);
              });
              const totalBeds = relevantBarracks.reduce(
                (s, b) => s + b.capacity,
                0,
              );
              const brokenBeds = relevantBarracks.reduce(
                (s, b) => s + b.brokenBeds,
                0,
              );
              const workingBeds = totalBeds - brokenBeds;
              const totalLockers = relevantBarracks.reduce(
                (s, b) => s + b.capacity,
                0,
              );
              const brokenLockers = relevantBarracks.reduce(
                (s, b) => s + b.brokenLockers,
                0,
              );
              const workingLockers = totalLockers - brokenLockers;

              const relevantBathrooms = bathrooms.filter((b) => {
                const sub = allSubUnits.find((s) => s.id === b.subUnitId);
                if (!sub) return false;
                return filtered.some((soldier) => soldier.subUnitId === sub.id);
              });
              const totalToilets = relevantBathrooms.reduce(
                (s, b) => s + b.toilets.total,
                0,
              );
              const brokenToilets = relevantBathrooms.reduce(
                (s, b) => s + b.toilets.broken,
                0,
              );
              const totalUrinals = relevantBathrooms.reduce(
                (s, b) => s + b.urinals.total,
                0,
              );
              const brokenUrinals = relevantBathrooms.reduce(
                (s, b) => s + b.urinals.broken,
                0,
              );
              const totalSinks = relevantBathrooms.reduce(
                (s, b) => s + b.sinks.total,
                0,
              );
              const brokenSinks = relevantBathrooms.reduce(
                (s, b) => s + b.sinks.broken,
                0,
              );

              const relevantCustomItems = customItems.filter((c) => {
                const sub = allSubUnits.find((s) => s.id === c.subUnitId);
                if (!sub) return false;
                return filtered.some((soldier) => soldier.subUnitId === sub.id);
              });
              const totalCustomWorking = relevantCustomItems.reduce(
                (s, c) => s + (c.total - c.broken),
                0,
              );
              const totalCustomBroken = relevantCustomItems.reduce(
                (s, c) => s + c.broken,
                0,
              );

              // Literacy stats
              const enrolledLiteracyIds = new Set(
                litEnrollments.map((e) => e.soldierId),
              );
              const totalEnrolled = filtered.filter((s) =>
                enrolledLiteracyIds.has(s.id),
              ).length;
              const litStatusActive = litEnrollments.filter(
                (e) =>
                  filteredSoldierIds.has(e.soldierId) && e.status === "ملتحق",
              ).length;
              const litStatusGraduated = litEnrollments.filter(
                (e) =>
                  filteredSoldierIds.has(e.soldierId) && e.status === "متخرج",
              ).length;
              const litStatusDropped = litEnrollments.filter(
                (e) =>
                  filteredSoldierIds.has(e.soldierId) && e.status === "منسحب",
              ).length;

              // Punishment stats
              const totalPunishments = punishmentRecords.filter((p) =>
                filteredSoldierIds.has(p.soldierId),
              ).length;
              const soldiersWithPunishments = new Set(
                punishmentRecords
                  .filter((p) => filteredSoldierIds.has(p.soldierId))
                  .map((p) => p.soldierId),
              ).size;
              const punishmentTypes = {} as Record<string, number>;
              punishmentRecords
                .filter((p) => filteredSoldierIds.has(p.soldierId))
                .forEach((p) => {
                  punishmentTypes[p.punishmentType] =
                    (punishmentTypes[p.punishmentType] || 0) + 1;
                });
              const punishmentTypeEntries = Object.entries(
                punishmentTypes,
              ).sort((a, b) => b[1] - a[1]);

              // Build sections data
              const statsSections: StatSectionData[] = [
                {
                  id: "attendance",
                  title: "التمامات",
                  icon: UserCheck,
                  cards: [
                    {
                      label: "مقرر الوصول",
                      value: expectedCount,
                      color: "text-primary",
                    },
                    { label: "تم الوصول", value: arrivedCount },
                    {
                      label: "متبقي",
                      value: remainingCount,
                      color: "text-destructive",
                    },
                    {
                      label: "القوة الفعلية",
                      value: effectiveStrength,
                      color: "text-primary",
                    },
                    { label: "حاضر", value: presentCount },
                    ...attendanceCounts.map((at) => ({
                      label: at.name,
                      value: at.count,
                    })),
                  ],
                },
                {
                  id: "fitness",
                  title: "مستويات اختبار اللياقة",
                  icon: Dumbbell,
                  cards: [
                    { label: "مستوى أ", value: levelA },
                    { label: "مستوى ب", value: levelB },
                    { label: "مستوى ج", value: levelC },
                  ],
                },
                {
                  id: "economic",
                  title: "الحالة الاقتصادية",
                  icon: Briefcase,
                  cards: Object.entries(eco).map(([k, v]) => ({
                    label: k,
                    value: v,
                  })),
                },
                {
                  id: "marital",
                  title: "الحالة الاجتماعية",
                  icon: Users,
                  cards: marEntries.map(([k, v]) => ({ label: k, value: v })),
                },
                {
                  id: "selection-tests",
                  title: "اختبارات الانتقاء",
                  icon: ClipboardCheck,
                  cards: [
                    {
                      label: "اختبر الانتقاء",
                      value: selectionTested,
                      color: "text-primary",
                    },
                    {
                      label: "لم يختبر الانتقاء",
                      value: selectionNotTested,
                      color: "text-destructive",
                    },
                  ],
                },
                {
                  id: "security",
                  title: "المواقف الأمنية",
                  icon: Shield,
                  cards: [
                    { label: "غير متابع", value: secNotMonitored },
                    {
                      label: "متابع",
                      value: secMonitored,
                      color: "text-destructive",
                    },
                    {
                      label: "فحص",
                      value: secInspected,
                      color: "text-primary",
                    },
                  ],
                },
                {
                  id: "medical",
                  title: "الموقف الطبي للمستجدين",
                  icon: Heart,
                  cards: [
                    { label: "متوسط الزيارات", value: avgVisits },
                    { label: "العيادات الخارجية", value: extClinic },
                    { label: "الطوارئ", value: emergency },
                    { label: "إجمالي اللجنة العليا", value: totalCommittee },
                    { label: "منتظر لجنة عليا", value: pendingCommittee },
                    { label: "الرفت", value: dismissed },
                  ],
                },
                {
                  id: "shooting",
                  title: "نتائج الرماية",
                  icon: Crosshair,
                  cards: [],
                  customContent: (
                    <div className="overflow-x-auto rounded-xl border border-border">
                      <table
                        dir="rtl"
                        className="w-full text-center text-xs border-collapse"
                      >
                        <thead>
                          <tr className="bg-muted/50">
                            <th
                              rowSpan={2}
                              className="border border-border p-2 font-bold text-foreground sticky right-0 bg-muted/50 min-w-[110px]"
                            >
                              نوع الرماية
                            </th>
                            {units.map((u) => (
                              <th
                                key={u.id}
                                colSpan={shootingGradeLabels.length}
                                className="border border-border p-2 font-bold text-primary"
                              >
                                {u.name}
                              </th>
                            ))}
                          </tr>
                          <tr className="bg-muted/30">
                            {units.map((u) =>
                              shootingGradeLabels.map((g) => (
                                <th
                                  key={`${u.id}-${g}`}
                                  className="border border-border p-1.5 font-semibold text-muted-foreground text-[11px]"
                                >
                                  {g}
                                </th>
                              )),
                            )}
                          </tr>
                        </thead>
                        <tbody>
                          {shootingMatrix.length === 0 ? (
                            <tr>
                              <td
                                colSpan={
                                  1 + units.length * shootingGradeLabels.length
                                }
                                className="p-4 text-muted-foreground"
                              >
                                لا توجد أنواع رماية
                              </td>
                            </tr>
                          ) : (
                            shootingMatrix.map(({ type, perUnit }) => (
                              <tr key={type.id} className="hover:bg-primary/5">
                                <td className="border border-border p-2 font-bold text-foreground sticky right-0 bg-card">
                                  {type.name}
                                </td>
                                {perUnit.map(({ unit, buckets }) =>
                                  shootingGradeLabels.map((g) => (
                                    <td
                                      key={`${type.id}-${unit.id}-${g}`}
                                      className={`border border-border p-1.5 ${buckets[g] > 0 ? "font-bold text-foreground" : "text-muted-foreground/60"}`}
                                    >
                                      {buckets[g] || ""}
                                    </td>
                                  )),
                                )}
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  ),
                },
                {
                  id: "resources",
                  title: "الموارد والمرافق",
                  icon: Warehouse,
                  cards: [
                    {
                      label: "سراير صالحة",
                      value: workingBeds,
                      color: "text-emerald-600",
                    },
                    {
                      label: "سراير معطلة",
                      value: brokenBeds,
                      color: "text-destructive",
                    },
                    {
                      label: "دواليب صالحة",
                      value: workingLockers,
                      color: "text-emerald-600",
                    },
                    {
                      label: "دواليب معطلة",
                      value: brokenLockers,
                      color: "text-destructive",
                    },
                    {
                      label: "مراحيض صالحة",
                      value: totalToilets - brokenToilets,
                      color: "text-emerald-600",
                    },
                    {
                      label: "مراحيض معطلة",
                      value: brokenToilets,
                      color: "text-destructive",
                    },
                    {
                      label: "مباول صالحة",
                      value: totalUrinals - brokenUrinals,
                      color: "text-emerald-600",
                    },
                    {
                      label: "مباول معطلة",
                      value: brokenUrinals,
                      color: "text-destructive",
                    },
                    {
                      label: "أحواض صالحة",
                      value: totalSinks - brokenSinks,
                      color: "text-emerald-600",
                    },
                    {
                      label: "أحواض معطلة",
                      value: brokenSinks,
                      color: "text-destructive",
                    },
                    {
                      label: "أعطال أخرى (صالح)",
                      value: totalCustomWorking,
                      color: "text-emerald-600",
                    },
                    {
                      label: "أعطال أخرى (تالف)",
                      value: totalCustomBroken,
                      color: "text-destructive",
                    },
                  ],
                },
                {
                  id: "literacy",
                  title: "محو الأمية",
                  icon: GraduationCap,
                  cards: [
                    {
                      label: "إجمالي المسجلين",
                      value: totalEnrolled,
                      color: "text-primary",
                    },
                    {
                      label: "ملتحق حالياً",
                      value: litStatusActive,
                      color: "text-emerald-600",
                    },
                    {
                      label: "متخرج",
                      value: litStatusGraduated,
                      color: "text-sky-600",
                    },
                    {
                      label: "منسحب",
                      value: litStatusDropped,
                      color: "text-amber-600",
                    },
                  ],
                },
                {
                  id: "punishments",
                  title: "الجزاءات",
                  icon: AlertTriangle,
                  cards: [
                    {
                      label: "إجمالي الجزاءات",
                      value: totalPunishments,
                      color: "text-destructive",
                    },
                    {
                      label: "جنود حصلوا على جزاء",
                      value: soldiersWithPunishments,
                      color: "text-amber-600",
                    },
                    ...punishmentTypeEntries.map(([k, v]) => ({
                      label: k,
                      value: v,
                    })),
                  ],
                },
                (() => {
                  const socialByType: Record<string, number> = {};
                  socialTypes.forEach((t) => {
                    socialByType[t.name] = 0;
                  });
                  const filteredSocialIds = new Set<string>();
                  socialRecords.forEach((r) => {
                    if (!filteredSoldierIds.has(r.soldierId)) return;
                    const t = socialTypes.find(
                      (st) => st.id === r.statusTypeId,
                    );
                    if (!t) return;
                    socialByType[t.name] = (socialByType[t.name] || 0) + 1;
                    filteredSocialIds.add(r.soldierId);
                  });
                  return {
                    id: "socialCases",
                    title: "المواقف الاجتماعية والاقتصادية",
                    icon: HandHeart,
                    cards: [
                      {
                        label: "إجمالي السجلات",
                        value: Object.values(socialByType).reduce(
                          (a, b) => a + b,
                          0,
                        ),
                        color: "text-rose-500",
                      },
                      {
                        label: "جنود لهم سجل",
                        value: filteredSocialIds.size,
                        color: "text-amber-600",
                      },
                      ...Object.entries(socialByType).map(([k, v]) => ({
                        label: k,
                        value: v,
                      })),
                    ],
                  };
                })(),
                {
                  id: "religion",
                  title: "الديانات",
                  icon: User,
                  cards: relEntries.map(([k, v]) => ({ label: k, value: v })),
                },
                {
                  id: "govs",
                  title: "توزيع المحافظات",
                  icon: MapPin,
                  cards: govsSorted.map(([k, v]) => ({ label: k, value: v })),
                },
              ];

              return (
                <StatsNumbersCustomizable
                  sections={statsSections}
                  editMode={statsEditMode}
                />
              );
            })()}

          {/* ═══════ STATS CHARTS ═══════ */}
          {tab === "stats-charts" &&
            (() => {
              const filteredIds = new Set(filtered.map((s) => s.id));
              const selectedPhase = phases.find(
                (p) => p.id === (filterPhase || selectedPhaseId),
              );
              const expectedCount = selectedPhase?.expectedCount || 0;
              const arrivedCount = filtered.length;
              const remainingCount = Math.max(0, expectedCount - arrivedCount);

              // Attendance breakdown
              const attData = attendanceTypes
                .map((at) => ({
                  name: at.name,
                  value: filtered.filter(
                    (s) =>
                      s.attendance === at.name ||
                      s.secondaryAttendance === at.name,
                  ).length,
                }))
                .filter((d) => d.value > 0);
              const presentCount = filtered.filter(
                (s) => !s.attendance || s.attendance === "حاضر",
              ).length;
              const absentCount = attendanceTypes
                .filter((t) => t.affectsStrength)
                .reduce(
                  (sum, t) =>
                    sum +
                    filtered.filter((s) => s.attendance === t.name).length,
                  0,
                );
              const effectiveStrength = arrivedCount - absentCount;

              // Fitness levels
              const fitVals = filtered
                .map((s) => {
                  const t = fitnessTests
                    .filter((x) => x.soldierId === s.id)
                    .sort((a, b) => b.date.localeCompare(a.date))[0];
                  return t?.overallPercent;
                })
                .filter((x): x is number => typeof x === "number");
              const fitData = [
                {
                  name: "ممتاز (A)",
                  value: fitVals.filter((p) => p >= 70).length,
                },
                {
                  name: "جيد (B)",
                  value: fitVals.filter((p) => p >= 50 && p < 70).length,
                },
                {
                  name: "ضعيف (C)",
                  value: fitVals.filter((p) => p < 50).length,
                },
                { name: "بدون اختبار", value: arrivedCount - fitVals.length },
              ].filter((d) => d.value > 0);

              // Security
              const secMonitored = securityRecords.filter(
                (r) => r.status === "متابع" && filteredIds.has(r.soldierId),
              ).length;
              const secInspected = securityRecords.filter(
                (r) => r.status === "فحص" && filteredIds.has(r.soldierId),
              ).length;
              const secData = [
                { name: "متابع", value: secMonitored },
                { name: "فحص", value: secInspected },
                {
                  name: "غير متابع",
                  value: Math.max(
                    0,
                    arrivedCount - secMonitored - secInspected,
                  ),
                },
              ].filter((d) => d.value > 0);

              // Medical clinics
              const relVisits = visits.filter((v) =>
                filteredIds.has(v.soldierId),
              );
              const clinicMap: Record<string, number> = {};
              relVisits.forEach((v) => {
                clinicMap[v.clinic] = (clinicMap[v.clinic] || 0) + 1;
              });
              const medData = Object.entries(clinicMap).map(
                ([name, value]) => ({ name, value }),
              );

              // Medical timeline (last 30 days)
              const dateMap: Record<string, number> = {};
              relVisits.forEach((v) => {
                dateMap[v.date] = (dateMap[v.date] || 0) + 1;
              });
              const medTimeline = Object.entries(dateMap)
                .sort((a, b) => a[0].localeCompare(b[0]))
                .slice(-30)
                .map(([date, value]) => ({ name: date.slice(5), value }));

              // Punishments
              const relPun = punishmentRecords.filter((p) =>
                filteredIds.has(p.soldierId),
              );
              const punMap: Record<string, number> = {};
              relPun.forEach((p) => {
                punMap[p.punishmentType] = (punMap[p.punishmentType] || 0) + 1;
              });
              const punData = Object.entries(punMap)
                .map(([name, value]) => ({ name, value }))
                .sort((a, b) => b.value - a.value);

              // Literacy
              const litData = [
                {
                  name: "ملتحق",
                  value: litEnrollments.filter(
                    (e) => filteredIds.has(e.soldierId) && e.status === "ملتحق",
                  ).length,
                },
                {
                  name: "متخرج",
                  value: litEnrollments.filter(
                    (e) => filteredIds.has(e.soldierId) && e.status === "متخرج",
                  ).length,
                },
                {
                  name: "منسحب",
                  value: litEnrollments.filter(
                    (e) => filteredIds.has(e.soldierId) && e.status === "منسحب",
                  ).length,
                },
              ].filter((d) => d.value > 0);

              // Shooting per unit
              const shootData = units
                .map((u) => {
                  const unitSoldierIds = new Set(
                    filtered.filter((s) => s.unitId === u.id).map((s) => s.id),
                  );
                  const tests = shootingTests.filter((t) =>
                    unitSoldierIds.has(t.soldierId),
                  );
                  const avg = tests.length
                    ? +(
                        tests.reduce((s, t) => s + t.score, 0) / tests.length
                      ).toFixed(2)
                    : 0;
                  return { name: u.name, value: avg };
                })
                .filter((d) => d.value > 0);

              // Resources
              const allSubUnits = units.flatMap((u) => u.subUnits || []);
              const relB = barracks.filter((b) =>
                allSubUnits.find(
                  (s) =>
                    s.id === b.subUnitId &&
                    filtered.some((sd) => sd.subUnitId === s.id),
                ),
              );
              const totalBeds = relB.reduce((s, b) => s + b.capacity, 0);
              const brokenBeds = relB.reduce((s, b) => s + b.brokenBeds, 0);
              const brokenLockers = relB.reduce(
                (s, b) => s + b.brokenLockers,
                0,
              );
              const resData = [
                { name: "سراير صالحة", value: totalBeds - brokenBeds },
                { name: "سراير معطلة", value: brokenBeds },
                { name: "دواليب صالحة", value: totalBeds - brokenLockers },
                { name: "دواليب معطلة", value: brokenLockers },
              ].filter((d) => d.value > 0);

              // Arrived vs expected
              const arrivalData =
                expectedCount > 0
                  ? [
                      { name: "تم الوصول", value: arrivedCount },
                      { name: "متبقي", value: remainingCount },
                    ]
                  : [];

              // Strength
              const strengthData = [
                { name: "قوة فعلية", value: effectiveStrength },
                { name: "غائب يؤثر", value: absentCount },
              ];

              const charts: {
                title: string;
                items: { name: string; value: number }[];
                type: "bar" | "pie" | "line" | "donut";
              }[] = [
                ...(arrivalData.length
                  ? [
                      {
                        title: "نسبة الوصول",
                        items: arrivalData,
                        type: "donut" as const,
                      },
                    ]
                  : []),
                { title: "القوة الفعلية", items: strengthData, type: "donut" },
                { title: "التمام التفصيلي", items: attData, type: "pie" },
                { title: "مستويات اللياقة", items: fitData, type: "donut" },
                { title: "الحالة الأمنية", items: secData, type: "pie" },
                { title: "زيارات العيادات", items: medData, type: "bar" },
                ...(medTimeline.length > 1
                  ? [
                      {
                        title: "زيارات الطب اليومية (آخر 30)",
                        items: medTimeline,
                        type: "line" as const,
                      },
                    ]
                  : []),
                ...(punData.length
                  ? [
                      {
                        title: "أنواع الجزاءات",
                        items: punData,
                        type: "bar" as const,
                      },
                    ]
                  : []),
                { title: "محو الأمية", items: litData, type: "donut" },
                ...(shootData.length
                  ? [
                      {
                        title: "متوسط الرماية لكل وحدة",
                        items: shootData,
                        type: "bar" as const,
                      },
                    ]
                  : []),
                { title: "حالة الموارد (سكن)", items: resData, type: "pie" },
                {
                  title: "توزيع الوحدات",
                  items: statsData.byUnit,
                  type: "bar",
                },
                {
                  title: "المحافظات (أعلى 10)",
                  items: statsData.byGov.slice(0, 10),
                  type: "bar",
                },
                { title: "الأسلحة", items: statsData.byWeapon, type: "bar" },
                {
                  title: "التخصصات (أعلى 10)",
                  items: statsData.bySpec.slice(0, 10),
                  type: "bar",
                },
                {
                  title: "الديانة",
                  items: statsData.byReligion,
                  type: "donut",
                },
                {
                  title: "الحالة الاجتماعية",
                  items: statsData.byMarital,
                  type: "donut",
                },
                {
                  title: "الحالة الاقتصادية",
                  items: statsData.byEconomic,
                  type: "donut",
                },
              ];

              return (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                  {charts.map((chart, idx) => (
                    <div
                      key={idx}
                      className="bg-card border border-border rounded-xl overflow-hidden"
                    >
                      <div className="px-3 py-2 border-b border-border bg-muted/30">
                        <h3 className="font-heading text-xs font-bold text-foreground">
                          {chart.title}
                        </h3>
                      </div>
                      <div className="p-2 h-[200px]">
                        <ResponsiveContainer width="100%" height="100%">
                          {chart.type === "pie" || chart.type === "donut" ? (
                            <RPieChart>
                              <Pie
                                data={chart.items}
                                dataKey="value"
                                nameKey="name"
                                cx="50%"
                                cy="50%"
                                outerRadius={70}
                                innerRadius={chart.type === "donut" ? 38 : 0}
                                label={({ percent }) =>
                                  `${(percent * 100).toFixed(0)}%`
                                }
                                labelLine={false}
                              >
                                {chart.items.map((_, i) => (
                                  <Cell
                                    key={i}
                                    fill={COLORS[i % COLORS.length]}
                                  />
                                ))}
                              </Pie>
                              <Tooltip
                                contentStyle={{
                                  fontSize: 11,
                                  direction: "rtl",
                                }}
                              />
                              <Legend
                                wrapperStyle={{ fontSize: 10 }}
                                iconSize={8}
                              />
                            </RPieChart>
                          ) : chart.type === "line" ? (
                            <LineChart
                              data={chart.items}
                              margin={{ left: 0, right: 8, top: 8, bottom: 0 }}
                            >
                              <CartesianGrid
                                strokeDasharray="3 3"
                                stroke="hsl(var(--border))"
                              />
                              <XAxis dataKey="name" tick={{ fontSize: 9 }} />
                              <YAxis tick={{ fontSize: 9 }} width={28} />
                              <Tooltip
                                contentStyle={{
                                  fontSize: 11,
                                  direction: "rtl",
                                }}
                              />
                              <Line
                                type="monotone"
                                dataKey="value"
                                stroke="hsl(var(--primary))"
                                strokeWidth={2}
                                dot={{ r: 2 }}
                              />
                            </LineChart>
                          ) : (
                            <BarChart
                              data={chart.items}
                              layout="vertical"
                              margin={{ left: 0, right: 8, top: 4, bottom: 4 }}
                            >
                              <CartesianGrid
                                strokeDasharray="3 3"
                                stroke="hsl(var(--border))"
                              />
                              <XAxis type="number" tick={{ fontSize: 9 }} />
                              <YAxis
                                type="category"
                                dataKey="name"
                                width={75}
                                tick={{ fontSize: 10 }}
                              />
                              <Tooltip
                                contentStyle={{
                                  fontSize: 11,
                                  direction: "rtl",
                                }}
                              />
                              <Bar
                                dataKey="value"
                                fill="hsl(var(--primary))"
                                radius={[0, 4, 4, 0]}
                              />
                            </BarChart>
                          )}
                        </ResponsiveContainer>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}

          {/* ═══════ REPORTS ═══════ */}
          {tab === "reports" && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[
                {
                  title: "تقرير الجنود الشامل",
                  desc: "كل بيانات الجنود المفلترة في ملف واحد",
                  icon: Users,
                  color: "text-primary bg-primary/10",
                  build: () =>
                    filtered.map((s, i) => ({
                      م: String(i + 1),
                      الاسم: s.name,
                      "الرقم العسكري": s.militaryNumber,
                      "رقم السجل": s.registryNumber,
                      الوحدة: getUnitName(s.unitId),
                      الجناح: getSubUnitName(s.unitId, s.subUnitId),
                      العنبر: getBarracksName(s.barracksId),
                      السلاح: s.weapon,
                      التخصص: s.specialization,
                      الديانة: s.religion,
                      المحافظة: s.governorate,
                      "الحالة الاجتماعية": s.maritalStatus,
                      "الحالة الاقتصادية": s.economicStatus || "",
                      "التمام الرئيسي": s.attendance || "",
                      "التمام الفرعي": s.secondaryAttendance || "",
                      الدفعة: getPhaseName(s.phaseId),
                    })),
                  filename: "تقرير_الجنود_الشامل",
                },
                {
                  title: "تقرير الزيارات الطبية",
                  desc: "جميع الزيارات الطبية المسجلة",
                  icon: Heart,
                  color: "text-red-500 bg-red-500/10",
                  build: () => {
                    const ids = new Set(filtered.map((s) => s.id));
                    return visits
                      .filter((v) => ids.has(v.soldierId))
                      .map((v, i) => {
                        const s = filtered.find((s) => s.id === v.soldierId);
                        return {
                          م: String(i + 1),
                          الاسم: s?.name || "",
                          "الرقم العسكري": s?.militaryNumber || "",
                          العيادة: v.clinic,
                          التاريخ: v.date,
                          التشخيص: v.diagnosis,
                          العلاج: v.treatment,
                          ملاحظات: v.notes || "",
                        };
                      });
                  },
                  filename: "تقرير_الزيارات_الطبية",
                },
                {
                  title: "تقرير اللياقة",
                  desc: "نتائج اختبارات اللياقة البدنية",
                  icon: Dumbbell,
                  color: "text-emerald-600 bg-emerald-500/10",
                  build: () => {
                    const ids = new Set(filtered.map((s) => s.id));
                    return fitnessTests
                      .filter((t) => ids.has(t.soldierId))
                      .map((t, i) => {
                        const s = filtered.find((s) => s.id === t.soldierId);
                        return {
                          م: String(i + 1),
                          الاسم: s?.name || "",
                          "الرقم العسكري": s?.militaryNumber || "",
                          التاريخ: t.date,
                          الضغط: String(t.pushUps),
                          البطن: String(t.sitUps),
                          العقلة: String(t.pullUps),
                          "الجري (ثانية)": String(t.runTimeSeconds),
                          "النسبة %": String(t.overallPercent ?? ""),
                        };
                      });
                  },
                  filename: "تقرير_اللياقة",
                },
                {
                  title: "تقرير الرماية",
                  desc: "نتائج اختبارات الرماية والتقديرات",
                  icon: Crosshair,
                  color: "text-sky-600 bg-sky-500/10",
                  build: () => {
                    const ids = new Set(filtered.map((s) => s.id));
                    return shootingTests
                      .filter((t) => ids.has(t.soldierId))
                      .map((t, i) => {
                        const s = filtered.find((s) => s.id === t.soldierId);
                        const type = shootingTypes.find(
                          (st) => st.id === t.shootingTypeId,
                        );
                        return {
                          م: String(i + 1),
                          الاسم: s?.name || "",
                          "الرقم العسكري": s?.militaryNumber || "",
                          النوع: type?.name || "",
                          التاريخ: t.date,
                          الدرجة: String(t.score),
                          التقييم: type ? getGrade(t.score, type) : "",
                        };
                      });
                  },
                  filename: "تقرير_الرماية",
                },
                {
                  title: "تقرير الأمن",
                  desc: "حالة المتابعة الأمنية لكل جندي",
                  icon: Shield,
                  color: "text-amber-600 bg-amber-500/10",
                  build: () =>
                    filtered.map((s, i) => {
                      const rec = securityRecords.find(
                        (r) => r.soldierId === s.id,
                      );
                      return {
                        م: String(i + 1),
                        الاسم: s.name,
                        "الرقم العسكري": s.militaryNumber,
                        الوحدة: getUnitName(s.unitId),
                        "الحالة الأمنية": rec?.status || "غير متابع",
                        ملاحظات: rec?.notes || "",
                      };
                    }),
                  filename: "تقرير_الأمن",
                },
                {
                  title: "تقرير الجزاءات",
                  desc: "سجل الجزاءات التأديبية",
                  icon: AlertTriangle,
                  color: "text-destructive bg-destructive/10",
                  build: () => {
                    const ids = new Set(filtered.map((s) => s.id));
                    return punishmentRecords
                      .filter((p) => ids.has(p.soldierId))
                      .map((p, i) => {
                        const s = filtered.find((s) => s.id === p.soldierId);
                        return {
                          م: String(i + 1),
                          الاسم: s?.name || "",
                          "الرقم العسكري": s?.militaryNumber || "",
                          النوع: p.punishmentType,
                          السبب: p.reason,
                          التاريخ: p.date,
                          ملاحظات: p.notes || "",
                        };
                      });
                  },
                  filename: "تقرير_الجزاءات",
                },
              ].map((r, i) => (
                <div
                  key={i}
                  className="bg-card border border-border rounded-2xl p-6 hover:border-primary/40 hover:shadow-lg transition-all group"
                >
                  <div
                    className={`w-12 h-12 rounded-xl ${r.color} flex items-center justify-center mb-4`}
                  >
                    <r.icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-heading font-bold text-foreground mb-1">
                    {r.title}
                  </h3>
                  <p className="text-xs text-muted-foreground mb-4">{r.desc}</p>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1.5 flex-1"
                      onClick={() => exportExcel(r.build(), r.filename)}
                    >
                      <Download className="w-3.5 h-3.5" />
                      Excel
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1.5 flex-1"
                      onClick={() => exportWord(r.build(), r.filename, r.title)}
                    >
                      <Download className="w-3.5 h-3.5" />
                      Word
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ═══════ LITERACY ═══════ */}
          {tab === "literacy" &&
            (() => {
              const enrolledIds = new Set(
                litEnrollments.map((e) => e.soldierId),
              );
              const litSoldiers = filtered.filter((s) => {
                if (!enrolledIds.has(s.id)) return false;
                if (litFilterUnit && s.unitId !== litFilterUnit) return false;
                if (litFilterCourse) {
                  const hasEnrollment = litEnrollments.some(
                    (e) =>
                      e.soldierId === s.id && e.courseId === litFilterCourse,
                  );
                  if (!hasEnrollment) return false;
                }
                if (litFilterLevel) {
                  const sEnrollments = litEnrollments.filter(
                    (e) => e.soldierId === s.id,
                  );
                  const matchLevel = sEnrollments.some(
                    (e) =>
                      e.readingLevel === litFilterLevel ||
                      e.writingLevel === litFilterLevel ||
                      e.readingWritingLevel === litFilterLevel,
                  );
                  if (!matchLevel) return false;
                }
                if (litSearchQuery) {
                  const q = litSearchQuery.trim().toLowerCase();
                  if (
                    !s.name.toLowerCase().includes(q) &&
                    !s.militaryNumber.includes(q)
                  )
                    return false;
                }
                return true;
              });
              const litTotalPages =
                Math.ceil(litSoldiers.length / litPageSize) || 1;
              const litPaged = litSoldiers.slice(
                (litPage - 1) * litPageSize,
                litPage * litPageSize,
              );

              const totalEnrolled = enrolledIds.size;
              const litRate =
                filtered.length > 0
                  ? Math.round((totalEnrolled / filtered.length) * 100)
                  : 0;

              const getLevel = (soldierId: string): string => {
                const sEnrollments = litEnrollments.filter(
                  (e) => e.soldierId === soldierId,
                );
                if (!sEnrollments.length) return "—";
                const e = sEnrollments[0];
                if (e.readingWritingLevel) return e.readingWritingLevel;
                if (e.readingLevel) return e.readingLevel;
                if (e.writingLevel) return e.writingLevel;
                return "—";
              };

              const getStepsCount = (soldierId: string) => {
                const sEnrollments = litEnrollments.filter(
                  (e) => e.soldierId === soldierId,
                );
                const eIds = new Set(sEnrollments.map((e) => e.id));
                return litProgress.filter((p) => eIds.has(p.enrollmentId))
                  .length;
              };

              const allLevels = [
                "يجيد القراءة",
                "لا يجيد القراءة",
                "يجيد الكتابة",
                "لا يجيد الكتابة",
                "يجيد القراءة والكتابة",
                "لا يجيد القراءة والكتابة",
              ];

              const getProgressChartData = (soldierId: string) => {
                const sEnrollments = litEnrollments.filter(
                  (e) => e.soldierId === soldierId,
                );
                const eIds = new Set(sEnrollments.map((e) => e.id));
                const sProgress = litProgress
                  .filter((p) => eIds.has(p.enrollmentId))
                  .sort((a, b) => a.date.localeCompare(b.date));
                const stepIndexMap: Record<string, number> = {};
                [
                  "تعلم كتابة الأحرف العربية",
                  "تعلم التهجئة",
                  "تعلم القراءة",
                  "تعلم الكتابة",
                  "تعلم قراءة الجمل",
                  "تعلم كتابة الجمل",
                  "تعلم القراءة والكتابة معاً",
                ].forEach((s, i) => {
                  stepIndexMap[s] = i + 1;
                });
                return sProgress.map((p) => {
                  const enrollment = sEnrollments.find(
                    (e) => e.id === p.enrollmentId,
                  );
                  const course = litCourses.find(
                    (c) => c.id === enrollment?.courseId,
                  );
                  return {
                    date: p.date,
                    step: p.step,
                    course: course?.name || "",
                    index: stepIndexMap[p.step] || 0,
                  };
                });
              };

              return (
                <div className="space-y-4">
                  {/* Summary */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {[
                      {
                        label: "ملتحقين بدورات",
                        value: totalEnrolled,
                        icon: GraduationCap,
                        color: "text-primary",
                      },
                      {
                        label: "إجمالي الجنود",
                        value: filtered.length,
                        icon: Users,
                        color: "text-foreground",
                      },
                      {
                        label: "نسبة الالتحاق",
                        value: `${litRate}%`,
                        icon: TrendingUp,
                        color: "text-amber-500",
                      },
                      {
                        label: "عدد الدورات",
                        value: litCourses.length,
                        icon: GraduationCap,
                        color: "text-emerald-500",
                      },
                    ].map((card, i) => (
                      <div
                        key={i}
                        className="relative overflow-hidden bg-card border border-border rounded-2xl p-5 hover:border-primary/30 transition-all group"
                        style={litPageCustom.getCardStyle()}
                      >
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <p
                              className="text-3xl font-bold font-heading text-foreground"
                              style={litPageCustom.getCardValueStyle()}
                            >
                              {card.value}
                            </p>
                            <p
                              className="text-sm font-medium text-muted-foreground"
                              style={litPageCustom.getCardLabelStyle()}
                            >
                              {card.label}
                            </p>
                          </div>
                          <div
                            className={`p-3 rounded-xl ${card.color} bg-opacity-15`}
                          >
                            <card.icon className="w-6 h-6" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Filters */}
                  <div
                    className="bg-card border border-border rounded-2xl p-3"
                    style={litPageCustom.getFilterStyle()}
                  >
                    <div className="flex gap-3 flex-wrap items-center">
                      <div className="relative max-w-[220px]">
                        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          value={litSearchQuery}
                          onChange={(e) => {
                            setLitSearchQuery(e.target.value);
                            setLitPage(1);
                          }}
                          placeholder="بحث بالاسم أو الرقم..."
                          className="pr-10"
                        />
                      </div>
                      <select
                        className={selectClass + " max-w-[180px]"}
                        value={litFilterUnit}
                        onChange={(e) => {
                          setLitFilterUnit(e.target.value);
                          setLitPage(1);
                        }}
                      >
                        <option value="">كل الوحدات</option>
                        {units.map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.name}
                          </option>
                        ))}
                      </select>
                      <select
                        className={selectClass + " max-w-[180px]"}
                        value={litFilterCourse}
                        onChange={(e) => {
                          setLitFilterCourse(e.target.value);
                          setLitPage(1);
                        }}
                      >
                        <option value="">كل الدورات</option>
                        {litCourses.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                      <select
                        className={selectClass + " max-w-[200px]"}
                        value={litFilterLevel}
                        onChange={(e) => {
                          setLitFilterLevel(e.target.value);
                          setLitPage(1);
                        }}
                      >
                        <option value="">كل المستويات</option>
                        {allLevels.map((l) => (
                          <option key={l} value={l}>
                            {l}
                          </option>
                        ))}
                      </select>
                      {(litFilterUnit ||
                        litFilterCourse ||
                        litFilterLevel ||
                        litSearchQuery) && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setLitFilterUnit("");
                            setLitFilterCourse("");
                            setLitFilterLevel("");
                            setLitSearchQuery("");
                            setLitPage(1);
                          }}
                          className="text-xs gap-1 h-8"
                        >
                          <X className="w-3 h-3" />
                          مسح الفلاتر
                        </Button>
                      )}
                      <div className="mr-auto flex items-center gap-2"></div>
                    </div>
                  </div>
                  {/* Table */}
                  <div className="bg-card border border-border rounded-2xl overflow-hidden">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border bg-muted/40">
                          {[
                            { k: "num", l: "#" },
                            { k: "name", l: "الاسم" },
                            { k: "milNum", l: "الرقم العسكري" },
                            { k: "unit", l: "الوحدة" },
                            { k: "courses", l: "الدورات" },
                            { k: "level", l: "المستوى" },
                            { k: "steps", l: "خطوات التقدم" },
                          ].map((col) => (
                            <th
                              key={col.k}
                              className="text-right px-4 py-3 font-semibold text-xs text-muted-foreground"
                              style={litCustom.getColumnStyle(col.k, true)}
                            >
                              {litCustom.getHeaderLabel(col.k, col.l)}
                            </th>
                          ))}
                          <th className="text-right px-4 py-3 font-semibold text-xs text-muted-foreground w-12">
                            عرض
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {litPaged.length === 0 ? (
                          <tr>
                            <td
                              colSpan={8}
                              className="text-center py-8 text-muted-foreground"
                            >
                              لا توجد بيانات
                            </td>
                          </tr>
                        ) : (
                          litPaged.map((s, idx) => {
                            const sEnrollments = litEnrollments.filter(
                              (e) => e.soldierId === s.id,
                            );
                            const level = getLevel(s.id);
                            const stepsCount = getStepsCount(s.id);
                            return (
                              <tr
                                key={s.id}
                                className={`border-b transition-colors ${litCustom.getHoverClass()}`}
                                style={litCustom.getRowStyle()}
                                onMouseEnter={(e) => {
                                  if (litCustom.config.hoverColor)
                                    (
                                      e.currentTarget as HTMLElement
                                    ).style.backgroundColor =
                                      litCustom.config.hoverColor;
                                }}
                                onMouseLeave={(e) => {
                                  if (litCustom.config.hoverColor)
                                    (
                                      e.currentTarget as HTMLElement
                                    ).style.backgroundColor = "";
                                }}
                              >
                                <td
                                  className="px-4 py-3 text-xs text-muted-foreground font-mono text-right"
                                  style={litCustom.getColumnStyle("num", false)}
                                >
                                  {(litPage - 1) * litPageSize + idx + 1}
                                </td>
                                <td
                                  className="px-4 py-3 font-medium text-right cursor-pointer"
                                  style={litCustom.getColumnStyle(
                                    "name",
                                    false,
                                  )}
                                  onClick={() => setProfileSoldier(s)}
                                >
                                  {s.name}
                                </td>
                                <td
                                  className="px-4 py-3 font-mono text-xs text-right"
                                  style={litCustom.getColumnStyle(
                                    "milNum",
                                    false,
                                  )}
                                >
                                  {s.militaryNumber}
                                </td>
                                <td
                                  className="px-4 py-3 text-right"
                                  style={litCustom.getColumnStyle(
                                    "unit",
                                    false,
                                  )}
                                >
                                  {getUnitName(s.unitId)}
                                </td>
                                <td
                                  className="px-4 py-3 text-right"
                                  style={litCustom.getColumnStyle(
                                    "courses",
                                    false,
                                  )}
                                >
                                  {sEnrollments.length === 0 ? (
                                    <span className="text-muted-foreground text-xs">
                                      —
                                    </span>
                                  ) : (
                                    <div className="flex flex-wrap gap-1">
                                      {sEnrollments.map((e) => {
                                        const course = litCourses.find(
                                          (c) => c.id === e.courseId,
                                        );
                                        return (
                                          <Badge
                                            key={e.id}
                                            variant="secondary"
                                            className="text-xs"
                                          >
                                            {course?.name || "—"}
                                          </Badge>
                                        );
                                      })}
                                    </div>
                                  )}
                                </td>
                                <td
                                  className="px-4 py-3 text-right"
                                  style={litCustom.getColumnStyle(
                                    "level",
                                    false,
                                  )}
                                >
                                  {(() => {
                                    const hl = litCustom.shouldHighlight(
                                      "level",
                                      level,
                                    );
                                    const content = (
                                      <span
                                        className={`text-xs ${level.includes("لا يجيد") ? "text-destructive" : level === "—" ? "text-muted-foreground" : "text-emerald-600"}`}
                                      >
                                        {level}
                                      </span>
                                    );
                                    return hl ? (
                                      <span
                                        className={`inline-flex items-center justify-center px-2 py-0.5 border-2 ${hl.style === "circle" ? "rounded-full" : "rounded-md"}`}
                                        style={{
                                          borderColor: hl.color,
                                          backgroundColor: `${hl.color}20`,
                                        }}
                                      >
                                        {content}
                                      </span>
                                    ) : (
                                      content
                                    );
                                  })()}
                                </td>
                                <td
                                  className="px-4 py-3 text-right"
                                  style={litCustom.getColumnStyle(
                                    "steps",
                                    false,
                                  )}
                                >
                                  <span className="text-xs font-mono">
                                    {stepsCount} خطوة
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-right">
                                  <Button
                                    size="icon"
                                    variant="ghost"
                                    className="h-7 w-7"
                                    onClick={() => setLitDetailSoldierId(s.id)}
                                    title="عرض التقدم"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                  </Button>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                  <TablePagination
                    currentPage={litPage}
                    pageSize={litPageSize}
                    onPageChange={setLitPage}
                    onPageSizeChange={(s) => {
                      setLitPageSize(s);
                      setLitPage(1);
                    }}
                    totalItems={litSoldiers.length}
                  />

                  {/* Literacy Detail Dialog */}
                  <Dialog
                    open={!!litDetailSoldierId}
                    onOpenChange={() => setLitDetailSoldierId(null)}
                  >
                    <DialogContent
                      className="max-w-2xl max-h-[85vh] overflow-y-auto"
                      dir="rtl"
                    >
                      {litDetailSoldierId &&
                        (() => {
                          const s = soldiers.find(
                            (s) => s.id === litDetailSoldierId,
                          );
                          if (!s) return null;
                          const sEnrollments = litEnrollments.filter(
                            (e) => e.soldierId === s.id,
                          );
                          const chartData = getProgressChartData(s.id);
                          return (
                            <>
                              <DialogHeader>
                                <DialogTitle className="flex items-center gap-2">
                                  <GraduationCap className="w-5 h-5 text-primary" />
                                  {s.name} — {s.militaryNumber}
                                </DialogTitle>
                              </DialogHeader>
                              <div className="space-y-4">
                                <div className="flex flex-wrap gap-2">
                                  <Badge variant="outline">
                                    {getUnitName(s.unitId)}
                                  </Badge>
                                  {sEnrollments.map((e) => {
                                    const course = litCourses.find(
                                      (c) => c.id === e.courseId,
                                    );
                                    return (
                                      <Badge key={e.id} variant="secondary">
                                        {course?.name}
                                      </Badge>
                                    );
                                  })}
                                </div>

                                {/* Chart - full width at top */}
                                {chartData.length > 0 && (
                                  <div className="bg-muted/30 rounded-xl p-4 w-full">
                                    <h4 className="text-sm font-bold mb-3 text-right">
                                      مسار التقدم
                                    </h4>
                                    <div className="h-[300px]">
                                      <ResponsiveContainer
                                        width="100%"
                                        height="100%"
                                      >
                                        <LineChart
                                          data={chartData}
                                          margin={{
                                            left: 10,
                                            right: 10,
                                            top: 10,
                                            bottom: 10,
                                          }}
                                        >
                                          <CartesianGrid
                                            strokeDasharray="3 3"
                                            stroke="hsl(var(--border))"
                                          />
                                          <XAxis
                                            dataKey="date"
                                            tick={{ fontSize: 10 }}
                                            label={{
                                              value: "التاريخ",
                                              position: "insideBottom",
                                              offset: -5,
                                              fontSize: 11,
                                            }}
                                          />
                                          <YAxis
                                            dataKey="index"
                                            domain={[0, 8]}
                                            ticks={[1, 2, 3, 4, 5, 6, 7]}
                                            tickFormatter={(v: number) => {
                                              const steps = [
                                                "",
                                                "الأحرف",
                                                "التهجئة",
                                                "القراءة",
                                                "الكتابة",
                                                "قراءة الجمل",
                                                "كتابة الجمل",
                                                "الكل",
                                              ];
                                              return steps[v] || "";
                                            }}
                                            tick={{ fontSize: 9 }}
                                            width={70}
                                          />
                                          <Tooltip
                                            content={({ active, payload }) => {
                                              if (active && payload?.length) {
                                                const d = payload[0].payload;
                                                return (
                                                  <div
                                                    className="bg-popover border border-border rounded-lg p-2 text-xs shadow-lg"
                                                    dir="rtl"
                                                  >
                                                    <p className="font-bold">
                                                      {d.step}
                                                    </p>
                                                    <p className="text-muted-foreground">
                                                      {d.date} — {d.course}
                                                    </p>
                                                  </div>
                                                );
                                              }
                                              return null;
                                            }}
                                          />
                                          <Line
                                            type="monotone"
                                            dataKey="index"
                                            stroke="hsl(var(--primary))"
                                            strokeWidth={2}
                                            dot={{
                                              fill: "hsl(var(--primary))",
                                              r: 4,
                                            }}
                                            name="خطوة"
                                          />
                                        </LineChart>
                                      </ResponsiveContainer>
                                    </div>
                                  </div>
                                )}

                                {/* Levels display */}
                                {sEnrollments.map((e) => (
                                  <div
                                    key={e.id}
                                    className="border border-border rounded-xl p-4 space-y-3"
                                  >
                                    <span className="font-bold text-sm">
                                      {
                                        litCourses.find(
                                          (c) => c.id === e.courseId,
                                        )?.name
                                      }{" "}
                                      - المستوى
                                    </span>
                                    <div className="grid grid-cols-3 gap-3 text-xs">
                                      <div className="bg-muted/50 rounded-lg p-2 text-center">
                                        <p className="text-muted-foreground">
                                          القراءة
                                        </p>
                                        <p
                                          className={`font-medium ${e.readingLevel?.includes("لا يجيد") ? "text-destructive" : e.readingLevel ? "text-emerald-600" : "text-muted-foreground"}`}
                                        >
                                          {e.readingLevel || "—"}
                                        </p>
                                      </div>
                                      <div className="bg-muted/50 rounded-lg p-2 text-center">
                                        <p className="text-muted-foreground">
                                          الكتابة
                                        </p>
                                        <p
                                          className={`font-medium ${e.writingLevel?.includes("لا يجيد") ? "text-destructive" : e.writingLevel ? "text-emerald-600" : "text-muted-foreground"}`}
                                        >
                                          {e.writingLevel || "—"}
                                        </p>
                                      </div>
                                      <div className="bg-muted/50 rounded-lg p-2 text-center">
                                        <p className="text-muted-foreground">
                                          القراءة والكتابة
                                        </p>
                                        <p
                                          className={`font-medium ${e.readingWritingLevel?.includes("لا يجيد") ? "text-destructive" : e.readingWritingLevel ? "text-emerald-600" : "text-muted-foreground"}`}
                                        >
                                          {e.readingWritingLevel || "—"}
                                        </p>
                                      </div>
                                    </div>

                                    {/* Progress steps - newest first */}
                                    {(() => {
                                      const eProgress = litProgress
                                        .filter((p) => p.enrollmentId === e.id)
                                        .sort((a, b) =>
                                          b.date.localeCompare(a.date),
                                        );
                                      return eProgress.length > 0 ? (
                                        <Table>
                                          <TableHeader>
                                            <TableRow>
                                              <TableHead className="text-right">
                                                التاريخ
                                              </TableHead>
                                              <TableHead className="text-right">
                                                خطوة التعلم
                                              </TableHead>
                                              <TableHead className="text-right">
                                                ملاحظات
                                              </TableHead>
                                            </TableRow>
                                          </TableHeader>
                                          <TableBody>
                                            {eProgress.map((p) => (
                                              <TableRow key={p.id}>
                                                <TableCell className="text-xs text-right">
                                                  {p.date}
                                                </TableCell>
                                                <TableCell className="text-xs text-right">
                                                  {p.step}
                                                </TableCell>
                                                <TableCell className="text-xs text-right">
                                                  {p.notes}
                                                </TableCell>
                                              </TableRow>
                                            ))}
                                          </TableBody>
                                        </Table>
                                      ) : (
                                        <p className="text-xs text-muted-foreground">
                                          لا يوجد سجل تقدم بعد
                                        </p>
                                      );
                                    })()}
                                  </div>
                                ))}
                              </div>
                            </>
                          );
                        })()}
                    </DialogContent>
                  </Dialog>
                </div>
              );
            })()}

          {tab === "social" &&
            (() => {
              const typeName = (id: string) =>
                socialTypes.find((t) => t.id === id)?.name || "—";
              let filteredSocial = socialRecords
                .filter((r) => filtered.some((s) => s.id === r.soldierId))
                .map((r) => ({
                  rec: r,
                  soldier: soldiers.find((s) => s.id === r.soldierId)!,
                }))
                .filter((x) => x.soldier);
              if (socialFilterUnit)
                filteredSocial = filteredSocial.filter(
                  (x) => x.soldier.unitId === socialFilterUnit,
                );
              if (socialFilterStatus)
                filteredSocial = filteredSocial.filter(
                  (x) => x.rec.statusTypeId === socialFilterStatus,
                );
              if (socialSearchQuery) {
                const q = socialSearchQuery.trim().toLowerCase();
                filteredSocial = filteredSocial.filter(
                  (x) =>
                    x.soldier.name.toLowerCase().includes(q) ||
                    x.soldier.militaryNumber.includes(q),
                );
              }
              filteredSocial.sort((a, b) =>
                b.rec.date.localeCompare(a.rec.date),
              );
              const pagedSocial = filteredSocial.slice(
                (socialPage - 1) * socialPageSize,
                socialPage * socialPageSize,
              );
              return (
                <div className="space-y-5">
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      {
                        label: "سجل اجتماعي",
                        value: filteredSocial.length,
                        icon: HandHeart,
                        color: "text-rose-500",
                      },
                      {
                        label: "جندي مسجل",
                        value: new Set(
                          filteredSocial.map((x) => x.rec.soldierId),
                        ).size,
                        icon: Users,
                        color: "text-foreground",
                      },
                    ].map((card, i) => (
                      <div
                        key={i}
                        className="relative overflow-hidden bg-card border border-border rounded-2xl p-5 hover:border-primary/30 transition-all group"
                      >
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <p className="text-3xl font-bold font-heading text-foreground">
                              {card.value}
                            </p>
                            <p className="text-sm font-medium text-muted-foreground">
                              {card.label}
                            </p>
                          </div>
                          <div
                            className={`p-3 rounded-xl ${card.color} bg-opacity-15`}
                          >
                            <card.icon className="w-6 h-6" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="bg-card border border-border rounded-2xl p-4">
                    <div className="flex flex-wrap gap-3 items-center">
                      <div className="relative max-w-[220px]">
                        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          value={socialSearchQuery}
                          onChange={(e) => {
                            setSocialSearchQuery(e.target.value);
                            setSocialPage(1);
                          }}
                          placeholder="بحث بالاسم أو الرقم..."
                          className="pr-10"
                        />
                      </div>
                      <select
                        value={socialFilterUnit}
                        onChange={(e) => {
                          setSocialFilterUnit(e.target.value);
                          setSocialPage(1);
                        }}
                        className="h-9 rounded-lg border border-input bg-background px-3 text-sm"
                      >
                        <option value="">كل الوحدات</option>
                        {units.map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.name}
                          </option>
                        ))}
                      </select>
                      <select
                        value={socialFilterStatus}
                        onChange={(e) => {
                          setSocialFilterStatus(e.target.value);
                          setSocialPage(1);
                        }}
                        className="h-9 rounded-lg border border-input bg-background px-3 text-sm"
                      >
                        <option value="">كل الحالات</option>
                        {socialTypes.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name}
                          </option>
                        ))}
                      </select>
                      {(socialSearchQuery ||
                        socialFilterUnit ||
                        socialFilterStatus) && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSocialSearchQuery("");
                            setSocialFilterUnit("");
                            setSocialFilterStatus("");
                            setSocialPage(1);
                          }}
                          className="text-xs gap-1 h-8"
                        >
                          <X className="w-3 h-3" />
                          مسح
                        </Button>
                      )}
                      <div className="mr-auto flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const data = filteredSocial.map((x, i) => ({
                              م: String(i + 1),
                              الاسم: x.soldier.name,
                              "الرقم العسكري": x.soldier.militaryNumber,
                              الوحدة:
                                units.find((u) => u.id === x.soldier.unitId)
                                  ?.name || "",
                              الديانة: x.soldier.religion,
                              المحافظة: x.soldier.governorate,
                              الحالة: typeName(x.rec.statusTypeId),
                              ملاحظات: x.rec.notes || "",
                              التاريخ: x.rec.date,
                            }));
                            exportExcel(data, "تقرير_الحالة_الاجتماعية");
                          }}
                          className="gap-1.5 h-8"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Excel
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const data = filteredSocial.map((x, i) => ({
                              م: String(i + 1),
                              الاسم: x.soldier.name,
                              "الرقم العسكري": x.soldier.militaryNumber,
                              الوحدة:
                                units.find((u) => u.id === x.soldier.unitId)
                                  ?.name || "",
                              الديانة: x.soldier.religion,
                              المحافظة: x.soldier.governorate,
                              الحالة: typeName(x.rec.statusTypeId),
                              ملاحظات: x.rec.notes || "",
                              التاريخ: x.rec.date,
                            }));
                            exportWord(
                              data,
                              "تقرير_الحالة_الاجتماعية",
                              "تقرير الحالة الاجتماعية",
                            );
                          }}
                          className="gap-1.5 h-8"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Word
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div className="bg-card border border-border rounded-2xl overflow-hidden">
                    <div className="px-5 py-3 border-b border-border flex items-center justify-between">
                      <h3 className="font-heading text-sm font-bold text-foreground flex items-center gap-2">
                        <HandHeart className="w-4 h-4 text-primary" />
                        سجل الحالة الاجتماعية
                      </h3>
                      <span className="text-xs text-muted-foreground">
                        {filteredSocial.length} سجل
                      </span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-border bg-muted/40">
                            {[
                              "#",
                              "الجندي",
                              "الرقم العسكري",
                              "الوحدة",
                              "الحالة",
                              "ملاحظات",
                              "التاريخ",
                              "",
                            ].map((l) => (
                              <th
                                key={l}
                                className="text-right px-4 py-3 font-semibold text-xs text-muted-foreground"
                              >
                                {l}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {pagedSocial.map((x, idx) => (
                            <tr
                              key={x.rec.id}
                              className="border-b hover:bg-muted/30 transition-colors"
                            >
                              <td className="px-4 py-3 text-xs text-muted-foreground font-mono">
                                {(socialPage - 1) * socialPageSize + idx + 1}
                              </td>
                              <td className="px-4 py-3 font-bold text-foreground whitespace-nowrap">
                                {x.soldier.name}
                              </td>
                              <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                                {x.soldier.militaryNumber}
                              </td>
                              <td className="px-4 py-3 text-xs">
                                {units.find((u) => u.id === x.soldier.unitId)
                                  ?.name || "—"}
                              </td>
                              <td className="px-4 py-3">
                                <Badge
                                  variant="secondary"
                                  className="text-[11px]"
                                >
                                  {typeName(x.rec.statusTypeId)}
                                </Badge>
                              </td>
                              <td
                                className="px-4 py-3 text-xs text-muted-foreground max-w-[220px] truncate"
                                title={x.rec.notes}
                              >
                                {x.rec.notes || "—"}
                              </td>
                              <td className="px-4 py-3 text-xs text-muted-foreground">
                                {x.rec.date}
                              </td>
                              <td className="px-4 py-3">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setSocialDetailRec(x)}
                                  className="h-8 w-8 p-0 hover:bg-primary/10 rounded-lg"
                                  title="تفاصيل الموقف"
                                >
                                  <Eye className="w-4 h-4 text-primary" />
                                </Button>
                              </td>
                            </tr>
                          ))}
                          {filteredSocial.length === 0 && (
                            <tr>
                              <td
                                colSpan={8}
                                className="p-12 text-center text-muted-foreground"
                              >
                                لا توجد سجلات
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                    <TablePagination
                      currentPage={socialPage}
                      totalItems={filteredSocial.length}
                      pageSize={socialPageSize}
                      onPageChange={setSocialPage}
                      onPageSizeChange={(s) => {
                        setSocialPageSize(s);
                        setSocialPage(1);
                      }}
                    />
                  </div>
                </div>
              );
            })()}

          <Dialog
            open={!!socialDetailRec}
            onOpenChange={(o) => !o && setSocialDetailRec(null)}
          >
            <DialogContent className="max-w-lg" dir="rtl">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <HandHeart className="w-5 h-5 text-rose-500" />
                  تفاصيل الموقف الاجتماعي
                </DialogTitle>
              </DialogHeader>
              {socialDetailRec && (
                <div className="space-y-3 text-sm">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-muted/50 border border-border rounded-lg p-3">
                      <p className="text-xs text-muted-foreground mb-1">
                        الجندي
                      </p>
                      <p className="font-bold">
                        {socialDetailRec.soldier.name}
                      </p>
                    </div>
                    <div className="bg-muted/50 border border-border rounded-lg p-3">
                      <p className="text-xs text-muted-foreground mb-1">
                        الرقم العسكري
                      </p>
                      <p className="font-mono">
                        {socialDetailRec.soldier.militaryNumber}
                      </p>
                    </div>
                    <div className="bg-muted/50 border border-border rounded-lg p-3">
                      <p className="text-xs text-muted-foreground mb-1">
                        الوحدة
                      </p>
                      <p>
                        {units.find(
                          (u) => u.id === socialDetailRec.soldier.unitId,
                        )?.name || "—"}
                      </p>
                    </div>
                    <div className="bg-muted/50 border border-border rounded-lg p-3">
                      <p className="text-xs text-muted-foreground mb-1">
                        التاريخ
                      </p>
                      <p>{socialDetailRec.rec.date}</p>
                    </div>
                    <div className="bg-muted/50 border border-border rounded-lg p-3 col-span-2">
                      <p className="text-xs text-muted-foreground mb-1">
                        الحالة
                      </p>
                      <Badge variant="secondary">
                        {socialTypes.find(
                          (t) => t.id === socialDetailRec.rec.statusTypeId,
                        )?.name || "—"}
                      </Badge>
                    </div>
                  </div>
                  <div className="bg-muted/50 border border-border rounded-lg p-3">
                    <p className="text-xs text-muted-foreground mb-1">
                      ملاحظات
                    </p>
                    <p className="whitespace-pre-wrap leading-relaxed">
                      {socialDetailRec.rec.notes || "—"}
                    </p>
                  </div>
                  <div className="flex justify-end pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const s = socialDetailRec.soldier;
                        setSocialDetailRec(null);
                        setProfileSoldier(s);
                      }}
                      className="gap-1.5"
                    >
                      <User className="w-4 h-4" />
                      ملف الجندي
                    </Button>
                  </div>
                </div>
              )}
            </DialogContent>
          </Dialog>

          {tab === "resources" &&
            (() => {
              const aggBath = (bs: any[]) => ({
                tT: bs.reduce((a, b) => a + b.toilets.total, 0),
                tB: bs.reduce((a, b) => a + b.toilets.broken, 0),
                uT: bs.reduce((a, b) => a + b.urinals.total, 0),
                uB: bs.reduce((a, b) => a + b.urinals.broken, 0),
                sT: bs.reduce((a, b) => a + b.sinks.total, 0),
                sB: bs.reduce((a, b) => a + b.sinks.broken, 0),
              });
              const aggCustom = (cs: any[]) => ({
                cT: cs.reduce((a, c) => a + c.total, 0),
                cB: cs.reduce((a, c) => a + c.broken, 0),
              });

              const resourceTree = units.map((unit) => {
                const subs = unit.subUnits.map((sub) => {
                  const subBarracks = barracks.filter(
                    (b) => b.subUnitId === sub.id,
                  );
                  const subBathrooms = bathrooms.filter(
                    (b) => b.subUnitId === sub.id,
                  );
                  const subCustom = customItems.filter(
                    (c) => c.subUnitId === sub.id,
                  );
                  const totalBeds = subBarracks.reduce(
                    (a, b) => a + b.capacity,
                    0,
                  );
                  const brokenBeds = subBarracks.reduce(
                    (a, b) => a + b.brokenBeds,
                    0,
                  );
                  const brokenLockers = subBarracks.reduce(
                    (a, b) => a + b.brokenLockers,
                    0,
                  );
                  const bath = aggBath(subBathrooms);
                  const cust = aggCustom(subCustom);
                  return {
                    ...sub,
                    barracks: subBarracks,
                    bathrooms: subBathrooms,
                    customItems: subCustom,
                    totalBeds,
                    brokenBeds,
                    workingBeds: totalBeds - brokenBeds,
                    brokenLockers,
                    workingLockers: totalBeds - brokenLockers,
                    ...bath,
                    ...cust,
                  };
                });
                const totalBeds = subs.reduce((a, s) => a + s.totalBeds, 0);
                const brokenBeds = subs.reduce((a, s) => a + s.brokenBeds, 0);
                const brokenLockers = subs.reduce(
                  (a, s) => a + s.brokenLockers,
                  0,
                );
                const sum = (k: string) =>
                  subs.reduce((a: number, s: any) => a + (s[k] || 0), 0);
                return {
                  ...unit,
                  subs,
                  totalBeds,
                  brokenBeds,
                  workingBeds: totalBeds - brokenBeds,
                  brokenLockers,
                  workingLockers: totalBeds - brokenLockers,
                  hangarCount: subs.reduce((a, s) => a + s.barracks.length, 0),
                  tT: sum("tT"),
                  tB: sum("tB"),
                  uT: sum("uT"),
                  uB: sum("uB"),
                  sT: sum("sT"),
                  sB: sum("sB"),
                  cT: sum("cT"),
                  cB: sum("cB"),
                };
              });
              const sumU = (k: string) =>
                resourceTree.reduce((a: number, u: any) => a + (u[k] || 0), 0);
              const grandTotal = {
                totalBeds: sumU("totalBeds"),
                brokenBeds: sumU("brokenBeds"),
                brokenLockers: sumU("brokenLockers"),
                hangarCount: sumU("hangarCount"),
                tT: sumU("tT"),
                tB: sumU("tB"),
                uT: sumU("uT"),
                uB: sumU("uB"),
                sT: sumU("sT"),
                sB: sumU("sB"),
                cT: sumU("cT"),
                cB: sumU("cB"),
              };

              const MiniStat = ({
                icon: Icon,
                label,
                total,
                broken,
              }: {
                icon: any;
                label: string;
                total: number;
                broken: number;
              }) => (
                <div className="bg-card border border-border rounded-xl p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <Icon className="w-4 h-4 text-primary" />
                    <span className="text-sm font-bold text-foreground">
                      {label} ({total})
                    </span>
                  </div>
                  <div className="flex gap-4 text-sm">
                    <span className="flex items-center gap-1 text-emerald-500">
                      <CheckCircle className="w-3.5 h-3.5" /> صالح:{" "}
                      {total - broken}
                    </span>
                    <span className="flex items-center gap-1 text-destructive">
                      <XCircle className="w-3.5 h-3.5" /> تالف: {broken}
                    </span>
                  </div>
                </div>
              );

              const ResStats = ({
                wb,
                db,
                wl,
                dl,
                compact,
                extra,
              }: {
                wb: number;
                db: number;
                wl: number;
                dl: number;
                compact?: boolean;
                extra?: {
                  tT: number;
                  tB: number;
                  uT: number;
                  uB: number;
                  sT: number;
                  sB: number;
                  cT: number;
                  cB: number;
                };
              }) =>
                compact ? (
                  <div className="flex gap-5 text-sm flex-wrap">
                    <span className="flex items-center gap-1.5">
                      <Bed className="w-4 h-4 text-primary" />
                      <span className="text-emerald-500">{wb}</span>
                      {db > 0 && (
                        <span className="text-destructive">/ {db}</span>
                      )}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <DoorOpen className="w-4 h-4 text-primary" />
                      <span className="text-emerald-500">{wl}</span>
                      {dl > 0 && (
                        <span className="text-destructive">/ {dl}</span>
                      )}
                    </span>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-2">
                    <MiniStat
                      icon={Bed}
                      label="السراير"
                      total={wb + db}
                      broken={db}
                    />
                    <MiniStat
                      icon={DoorOpen}
                      label="الدواليب"
                      total={wl + dl}
                      broken={dl}
                    />
                    {extra && (extra.tT > 0 || extra.tB > 0) && (
                      <MiniStat
                        icon={ShowerHead}
                        label="مراحيض"
                        total={extra.tT}
                        broken={extra.tB}
                      />
                    )}
                    {extra && (extra.uT > 0 || extra.uB > 0) && (
                      <MiniStat
                        icon={ShowerHead}
                        label="مباول"
                        total={extra.uT}
                        broken={extra.uB}
                      />
                    )}
                    {extra && (extra.sT > 0 || extra.sB > 0) && (
                      <MiniStat
                        icon={ShowerHead}
                        label="أحواض"
                        total={extra.sT}
                        broken={extra.sB}
                      />
                    )}
                    {extra && (extra.cT > 0 || extra.cB > 0) && (
                      <MiniStat
                        icon={AlertTriangle}
                        label="أعطال أخرى"
                        total={extra.cT}
                        broken={extra.cB}
                      />
                    )}
                  </div>
                );

              return (
                <div className="space-y-6" dir="rtl">
                  <Card className="border-primary/20">
                    <CardContent className="p-6 text-center">
                      <div className="flex items-center justify-center gap-4 mb-4">
                        <Warehouse className="w-10 h-10 text-primary" />
                        <h2 className="text-2xl font-extrabold text-foreground">
                          مخطط موارد الوحدات
                        </h2>
                        <Warehouse className="w-10 h-10 text-primary" />
                      </div>
                      <p className="text-muted-foreground text-sm mb-4">
                        إجمالي حالة الموارد عبر جميع الوحدات
                      </p>
                      <div className="max-w-4xl mx-auto">
                        <p className="text-sm text-muted-foreground mb-2">
                          {resourceTree.length} وحدات • {grandTotal.hangarCount}{" "}
                          عنبر
                        </p>
                        <ResStats
                          wb={grandTotal.totalBeds - grandTotal.brokenBeds}
                          db={grandTotal.brokenBeds}
                          wl={grandTotal.totalBeds - grandTotal.brokenLockers}
                          dl={grandTotal.brokenLockers}
                          extra={grandTotal}
                        />
                      </div>
                    </CardContent>
                  </Card>
                  <div className="flex flex-col gap-4">
                    {resourceTree.map((unit) => (
                      <ResourceUnitNode
                        key={unit.id}
                        unit={unit}
                        ResStats={ResStats}
                      />
                    ))}
                  </div>
                </div>
              );
            })()}

          {tab === "settings" && <SettingsPanel />}
        </div>
      </main>

      {/* ═══════ SOLDIER PROFILE DIALOG ═══════ */}
      {/* ═══════ EYE VIEW DIALOG - DETAILED SOLDIER INFO ═══════ */}
      {/* ═══════ EYE DETAIL - CARD GRID ═══════ */}
      {profileSoldier &&
        (() => {
          const profile = getSoldierProfile(profileSoldier);
          const secRec = profile.sec;
          const lastFit = profile.fit[0];
          const medClinics = {
            "لجنة عليا": visits.filter(
              (v) =>
                v.soldierId === profileSoldier.id && v.clinic === "لجنة عليا",
            ).length,
            خارجية: visits.filter(
              (v) => v.soldierId === profileSoldier.id && v.clinic === "خارجية",
            ).length,
            داخلية: visits.filter(
              (v) => v.soldierId === profileSoldier.id && v.clinic === "داخلية",
            ).length,
            طوارئ: visits.filter(
              (v) => v.soldierId === profileSoldier.id && v.clinic === "طوارئ",
            ).length,
          };
          const detailFieldsMap: Record<
            string,
            {
              label: string;
              value: string;
              bold?: boolean;
              mono?: boolean;
              badge?: boolean;
              secStatus?: boolean;
              fitPct?: number | null;
            }
          > = {
            name: { label: "الأسم", value: profileSoldier.name, bold: true },
            militaryNumber: {
              label: "الرقم العسكري",
              value: profileSoldier.militaryNumber,
              mono: true,
            },
            registryNumber: {
              label: "رقم السجل",
              value: profileSoldier.registryNumber || "—",
              mono: true,
            },
            qualification: {
              label: "المؤهل",
              value: profileSoldier.specialization || "—",
            },
            weapon: { label: "السلاح", value: profileSoldier.weapon || "—" },
            unit: {
              label: "الوحدة",
              value: getUnitName(profileSoldier.unitId),
            },
            subUnit: {
              label: "الجناح/الكتيبة",
              value: getSubUnitName(
                profileSoldier.unitId,
                profileSoldier.subUnitId,
              ),
            },
            barracks: {
              label: "العنبر",
              value: getBarracksName(profileSoldier.barracksId),
            },
            religion: { label: "الديانة", value: profileSoldier.religion },
            maritalStatus: {
              label: "الحالة الاجتماعية",
              value: profileSoldier.maritalStatus,
            },
            governorate: {
              label: "الاتجاه",
              value: profileSoldier.governorate || "—",
            },
            specialization: {
              label: "التخصص",
              value: profileSoldier.specialization || "—",
            },
            job: { label: "وظيفة الجندي", value: profileSoldier.job || "—" },
            fatherJob: {
              label: "وظيفة الأب",
              value: profileSoldier.fatherJob || "—",
            },
            soldierPhone: {
              label: "رقم تليفون الجندي",
              value: profileSoldier.soldierPhone || "—",
              mono: true,
            },
            fatherPhone: {
              label: "رقم تليفون الأب",
              value: profileSoldier.fatherPhone || "—",
              mono: true,
            },
            relativePhone: {
              label: "رقم تليفون أقرب الأقارب",
              value: profileSoldier.relativePhone || "—",
              mono: true,
            },
            transferUnit: {
              label: "وحدة الترحيل",
              value: profileSoldier.transferUnit || "—",
            },
            attendance: {
              label: "نوع التمام",
              value: profileSoldier.attendance || "—",
              badge: true,
            },
            securityStatus: {
              label: "الحالة الامنية",
              value: secRec?.status || "—",
              secStatus: true,
            },
            fitnessLevel: {
              label: "مستوى اللياقة",
              value:
                lastFit?.overallPercent != null
                  ? `${lastFit.overallPercent}%`
                  : "—",
              fitPct: lastFit?.overallPercent,
            },
            higherCommittee: {
              label: "اللجنة العليا",
              value: String(medClinics["لجنة عليا"] || "—"),
            },
            externalClinic: {
              label: "العيادة الخارجية",
              value: String(medClinics["خارجية"] || "—"),
            },
            internalClinic: {
              label: "العيادة الداخلية",
              value: String(medClinics["داخلية"] || "—"),
            },
            emergency: {
              label: "الطوارئ",
              value: String(medClinics["طوارئ"] || "—"),
            },
            phase: {
              label: "الدفعة",
              value: getPhaseName(profileSoldier.phaseId),
            },
            economicStatus: {
              label: "الحالة الاقتصادية",
              value: profileSoldier.economicStatus || "—",
            },
            secondaryAttendance: {
              label: "التمام الفرعي",
              value: profileSoldier.secondaryAttendance || "—",
              badge: true,
            },
            arrivalDate: {
              label: "تاريخ الوصول",
              value:
                profileSoldier.arrivalDate ||
                profileSoldier.createdAt?.split("T")[0] ||
                "—",
              mono: true,
            },
            transferDate: {
              label: "تاريخ الترحيل",
              value: profileSoldier.transferDate || "—",
              mono: true,
            },
            shootingTests: {
              label: "اختبارات الرماية",
              value: String(profile.shoot.length || "—"),
            },
            punishments: {
              label: "الجزاءات",
              value: String(profile.punish.length || "—"),
            },
            dismissals: {
              label: "اللجان (مجدول)",
              value: String(profile.dis.length || "—"),
            },
            literacy: {
              label: "محو الأمية",
              value: (() => {
                const e = litEnrollments.find(
                  (x) => x.soldierId === profileSoldier.id,
                );
                return e ? e.status : "—";
              })(),
            },
            social: {
              label: "حالات اجتماعية",
              value: String(
                socialRecords.filter((r) => r.soldierId === profileSoldier.id)
                  .length || "—",
              ),
            },
            supplyReceived: {
              label: "مهمات مستلمة",
              value:
                supplyItems.length > 0
                  ? `${supplyDistributions.filter((d) => d.soldierId === profileSoldier.id && d.distributed).length}/${supplyItems.length}`
                  : "—",
            },
            serums: {
              label: "أمصال",
              value: String(
                serumRecords.filter((r) =>
                  r.soldierIds.includes(profileSoldier.id),
                ).length || "—",
              ),
            },
            bloodDonations: {
              label: "تبرع بالدم",
              value: String(
                bloodDonations.filter((r) =>
                  r.soldierIds.includes(profileSoldier.id),
                ).length || "—",
              ),
            },
            fitnessTests: {
              label: "اختبارات اللياقة",
              value: String(profile.fit.length || "—"),
            },
            medicalVisits: {
              label: "زيارات طبية",
              value: String(profile.med.length || "—"),
            },
          };
          const detailFields = detailCardsCustom
            .getFieldOrder()
            .map((key) => {
              const field = detailFieldsMap[key];
              return field ? { ...field, _key: key } : null;
            })
            .filter(Boolean) as ((typeof detailFieldsMap)[string] & {
            _key: string;
          })[];
          return (
            <div
              className="fixed inset-0 z-[90] flex items-center justify-center"
              dir="rtl"
            >
              <div
                className="fixed inset-0 bg-black/30"
                onClick={() => setProfileSoldier(null)}
              />
              <div className="relative z-10 w-[95vw] max-w-4xl bg-background border border-border rounded-2xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="bg-gradient-to-l from-primary/15 via-primary/5 to-transparent px-5 py-3 flex items-center justify-between border-b border-border sticky top-0 z-10 bg-card">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl gradient-gold-static flex items-center justify-center shrink-0">
                      <User className="w-5 h-5 text-primary-foreground" />
                    </div>
                    <div>
                      <h2 className="font-heading text-base font-bold text-foreground">
                        {profileSoldier.name}
                      </h2>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span className="font-mono">
                          {profileSoldier.militaryNumber}
                        </span>
                        <span>•</span>
                        <span>{getUnitName(profileSoldier.unitId)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <DetailCardsCustomizationPanel
                      config={detailCardsCustom.config}
                      update={detailCardsCustom.update}
                      resetAll={detailCardsCustom.resetAll}
                      moveField={detailCardsCustom.moveField}
                      toggleHighlight={detailCardsCustom.toggleHighlight}
                      isHighlighted={detailCardsCustom.isHighlighted}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setProfileSoldier(null);
                        setPersonalFileSoldier(profileSoldier);
                      }}
                      className="gap-1.5 text-xs h-8"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      الملف الشخصي
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setProfileSoldier(null)}
                      className="h-8 w-8 p-0"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                {/* Card grid - customizable */}
                {(() => {
                  const dc = detailCardsCustom.config;
                  const gridStyle: React.CSSProperties = {
                    gridTemplateColumns: `repeat(${dc.columns}, minmax(0, 1fr))`,
                    gap: `${dc.gap}px`,
                  };
                  return (
                    <div className="p-6 grid" style={gridStyle}>
                      {detailFields.map((f, i) => (
                        <div
                          key={i}
                          className={`text-center shadow-sm hover:shadow-md transition-shadow ${!dc.cardBgColor ? "bg-card border-border" : ""}`}
                          style={{
                            padding: `${dc.cardPadding}px`,
                            borderRadius: `${dc.borderRadius}px`,
                            backgroundColor: dc.cardBgColor || undefined,
                            borderColor: dc.cardBorderColor || undefined,
                            borderWidth: "1px",
                            borderStyle: "solid",
                          }}
                        >
                          <p
                            className={`font-medium mb-3 ${!dc.labelColor ? "text-primary" : ""}`}
                            style={{
                              fontSize: `${dc.labelFontSize}px`,
                              color: dc.labelColor || undefined,
                            }}
                          >
                            {f.label}
                          </p>
                          {(() => {
                            const highlighted = detailCardsCustom.isHighlighted(
                              f._key,
                            );
                            const hlColor = dc.highlightColor || "#fbbf24";
                            if (highlighted && f.value !== "—") {
                              return (
                                <span
                                  className="inline-flex px-4 py-1.5 font-semibold rounded-full"
                                  style={{
                                    fontSize: `${dc.valueFontSize}px`,
                                    backgroundColor: hlColor,
                                    color: "#000",
                                  }}
                                >
                                  {f.value}
                                </span>
                              );
                            }
                            if (f.secStatus && f.value !== "—") {
                              return (
                                <span
                                  className={`inline-flex px-4 py-1.5 font-semibold border rounded-full ${statusConfig[f.value as SecurityStatus]?.color || ""}`}
                                  style={{
                                    fontSize: `${dc.valueFontSize}px`,
                                    color: dc.valueColor || undefined,
                                  }}
                                >
                                  {f.value}
                                </span>
                              );
                            }
                            if (f.fitPct != null) {
                              return (
                                <Badge
                                  variant={
                                    f.fitPct >= 50 ? "default" : "destructive"
                                  }
                                  className="px-4 py-1.5"
                                  style={{ fontSize: `${dc.valueFontSize}px` }}
                                >
                                  {f.value}
                                </Badge>
                              );
                            }
                            if (f.badge && f.value !== "—") {
                              return (
                                <Badge
                                  variant="outline"
                                  className="px-4 py-1.5"
                                  style={{ fontSize: `${dc.valueFontSize}px` }}
                                >
                                  {f.value}
                                </Badge>
                              );
                            }
                            return (
                              <p
                                className={`${f.bold ? "font-bold" : ""} ${f.mono ? "font-mono" : ""} ${!dc.valueColor ? "text-foreground" : ""} font-semibold`}
                                style={{
                                  fontSize: `${f.bold ? dc.valueFontSize + 2 : dc.valueFontSize}px`,
                                  color: dc.valueColor || undefined,
                                }}
                              >
                                {f.value}
                              </p>
                            );
                          })()}
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>
            </div>
          );
        })()}

      {/* ═══════ PERSONAL FILE - FULL WINDOW WITH CHARTS ═══════ */}
      {personalFileSoldier &&
        (() => {
          const s = personalFileSoldier;
          const profile = getSoldierProfile(s);
          const secRec = profile.sec;
          const litEnroll = litEnrollments.filter((e) => e.soldierId === s.id);

          // Chart data
          const fitChartData = profile.fit
            .slice()
            .reverse()
            .map((t: any) => ({
              date: t.date,
              "النسبة العامة": t.overallPercent || 0,
              ضغط: t.pushUpsPercent || 0,
              بطن: t.sitUpsPercent || 0,
              عقلة: t.pullUpsPercent || 0,
              جري: t.runPercent || 0,
            }));

          const shootChartData = profile.shoot
            .slice()
            .reverse()
            .map((t: any) => {
              const type = shootingTypes.find(
                (st) => st.id === t.shootingTypeId,
              );
              return {
                date: t.date,
                name: type?.name || "—",
                score: t.score,
                max: type?.maxScore || 100,
              };
            });

          const shootProgressData = shootChartData.map((d: any) => ({
            date: d.date,
            percent: d.max ? Math.round((d.score / d.max) * 100) : 0,
          }));

          const medClinicData = [
            {
              name: "لجنة عليا",
              value: visits.filter(
                (v) => v.soldierId === s.id && v.clinic === "لجنة عليا",
              ).length,
            },
            {
              name: "خارجية",
              value: visits.filter(
                (v) => v.soldierId === s.id && v.clinic === "خارجية",
              ).length,
            },
            {
              name: "داخلية",
              value: visits.filter(
                (v) => v.soldierId === s.id && v.clinic === "داخلية",
              ).length,
            },
            {
              name: "طوارئ",
              value: visits.filter(
                (v) => v.soldierId === s.id && v.clinic === "طوارئ",
              ).length,
            },
          ].filter((d) => d.value > 0);

          const medMonthlyData = (() => {
            const months: Record<string, number> = {};
            profile.med.forEach((v: any) => {
              const m = v.date?.substring(0, 7);
              if (m) months[m] = (months[m] || 0) + 1;
            });
            return Object.entries(months)
              .sort()
              .map(([m, c]) => ({ month: m, count: c }));
          })();

          return (
            <div
              className="fixed inset-0 z-[100] bg-background overflow-y-auto print-profile"
              dir="rtl"
            >
              {/* Sticky header */}
              <div className="sticky top-0 z-10 bg-gradient-to-l from-primary/15 via-primary/5 to-background border-b border-border px-6 py-4 no-print">
                <div className="flex items-center gap-4 max-w-7xl mx-auto">
                  <div className="relative w-16 h-16 rounded-2xl gradient-gold-static flex items-center justify-center shrink-0 shadow-lg">
                    <User className="w-8 h-8 text-primary-foreground" />
                    <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 text-[8px] font-bold bg-primary text-primary-foreground px-1.5 py-0.5 rounded-full whitespace-nowrap">
                      ملف شخصي
                    </span>
                  </div>
                  <div className="flex-1">
                    <h2 className="font-heading text-xl font-bold text-foreground">
                      {s.name}
                    </h2>
                    <div className="flex items-center gap-3 mt-0.5 text-sm text-muted-foreground">
                      <span className="font-mono">{s.militaryNumber}</span>
                      {s.registryNumber && (
                        <>
                          <span>•</span>
                          <span>سجل: {s.registryNumber}</span>
                        </>
                      )}
                    </div>
                    {s.arrivalDate && (
                      <p className="text-xs text-muted-foreground mt-0.5">
                        تاريخ الوصول: {s.arrivalDate}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    {[
                      {
                        icon: Shield,
                        count: secRec && secRec.status !== "غير متابع" ? 1 : 0,
                        color: "text-orange-500 bg-orange-500/10",
                        label: "أمن",
                      },
                      {
                        icon: Stethoscope,
                        count: profile.med.length,
                        color: "text-red-500 bg-red-500/10",
                        label: "طبي",
                      },
                      {
                        icon: Dumbbell,
                        count: profile.fit.length,
                        color: "text-emerald-500 bg-emerald-500/10",
                        label: "لياقة",
                      },
                      {
                        icon: Crosshair,
                        count: profile.shoot.length,
                        color: "text-sky-500 bg-sky-500/10",
                        label: "رماية",
                      },
                      {
                        icon: AlertTriangle,
                        count: profile.punish.length,
                        color: "text-amber-500 bg-amber-500/10",
                        label: "جزاء",
                      },
                      {
                        icon: GraduationCap,
                        count: litEnroll.length,
                        color: "text-purple-500 bg-purple-500/10",
                        label: "محو أمية",
                      },
                      {
                        icon: HandHeart,
                        count: socialRecords.filter((r) => r.soldierId === s.id)
                          .length,
                        color: "text-rose-500 bg-rose-500/10",
                        label: "اجتماعية",
                      },
                    ].map((q, i) => (
                      <div key={i} className="text-center">
                        <div
                          className={`w-9 h-9 rounded-xl ${q.color} flex items-center justify-center mx-auto mb-0.5`}
                        >
                          <q.icon className="w-4 h-4" />
                        </div>
                        <p className="text-xs font-bold text-foreground">
                          {q.count}
                        </p>
                        <p className="text-[9px] text-muted-foreground">
                          {q.label}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center gap-2 no-print">
                    <ProfileCustomizationPanel
                      config={profileCustom.config}
                      update={profileCustom.update}
                      resetAll={profileCustom.resetAll}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.print()}
                      className="gap-1.5 text-xs h-8"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      طباعة
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPersonalFileSoldier(null)}
                      className="gap-1.5 shrink-0"
                    >
                      <X className="w-4 h-4" />
                      إغلاق
                    </Button>
                  </div>
                </div>
              </div>

              <div
                className="max-w-7xl mx-auto p-6 print-content"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: `${profileCustom.config.sectionGap}px`,
                }}
              >
                {/* ── Print-only summary header ── */}
                <div className="hidden print-summary">
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      borderBottom: "2px solid #333",
                      paddingBottom: "4px",
                      marginBottom: "4px",
                    }}
                  >
                    <div>
                      <h1
                        style={{ fontSize: "14px", fontWeight: 900, margin: 0 }}
                      >
                        {s.name}
                      </h1>
                      <p style={{ fontSize: "9px", margin: 0, color: "#555" }}>
                        رقم عسكري: {s.militaryNumber}{" "}
                        {s.registryNumber ? `| سجل: ${s.registryNumber}` : ""}{" "}
                        {s.arrivalDate ? `| وصول: ${s.arrivalDate}` : ""}
                      </p>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        gap: "8px",
                        fontSize: "8px",
                        fontWeight: 700,
                      }}
                    >
                      {[
                        { label: "طبي", count: profile.med.length },
                        { label: "لياقة", count: profile.fit.length },
                        { label: "رماية", count: profile.shoot.length },
                        { label: "جزاء", count: profile.punish.length },
                        { label: "لجنة", count: profile.dis.length },
                      ]
                        .filter((x) => x.count > 0)
                        .map((x, i) => (
                          <span
                            key={i}
                            style={{
                              border: "1px solid #999",
                              borderRadius: "3px",
                              padding: "1px 4px",
                            }}
                          >
                            {x.label}: {x.count}
                          </span>
                        ))}
                      <span
                        style={{
                          border: "1px solid #999",
                          borderRadius: "3px",
                          padding: "1px 4px",
                        }}
                      >
                        أمن: {secRec?.status || "غير متابع"}
                      </span>
                    </div>
                  </div>
                </div>
                {/* ── Personal data grid ── */}
                <div
                  className={`bg-card border border-border/80 shadow-lg ${!profileCustom.config.sectionBgColor ? "" : ""}`}
                  style={profileCustom.getSectionStyle()}
                >
                  <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                    <User className="w-4 h-4 text-primary" />
                    البيانات الشخصية
                  </h3>
                  <div
                    className="grid gap-2 print-personal-grid"
                    style={{
                      gridTemplateColumns: `repeat(${profileCustom.config.dataColumns}, minmax(0, 1fr))`,
                    }}
                  >
                    {[
                      { label: "الوحدة", value: getUnitName(s.unitId) },
                      {
                        label: "الجناح/الكتيبة",
                        value: getSubUnitName(s.unitId, s.subUnitId),
                      },
                      { label: "العنبر", value: getBarracksName(s.barracksId) },
                      { label: "السلاح", value: s.weapon || "—" },
                      { label: "التخصص", value: s.specialization || "—" },
                      { label: "الديانة", value: s.religion },
                      { label: "المحافظة", value: s.governorate || "—" },
                      { label: "الحالة الاجتماعية", value: s.maritalStatus },
                      {
                        label: "الحالة الاقتصادية",
                        value: s.economicStatus || "—",
                      },
                      { label: "التمام", value: s.attendance || "—" },
                      {
                        label: "التمام الفرعي",
                        value: s.secondaryAttendance || "—",
                      },
                      { label: "الدفعة", value: getPhaseName(s.phaseId) },
                      { label: "وحدة الترحيل", value: s.transferUnit || "—" },
                      { label: "تاريخ الترحيل", value: s.transferDate || "—" },
                      {
                        label: "تاريخ الوصول",
                        value:
                          s.arrivalDate || s.createdAt?.split("T")[0] || "—",
                      },
                    ].map((f, i) => (
                      <div
                        key={i}
                        className={`bg-muted/50 border border-border ${!profileCustom.config.itemBgColor ? "" : ""}`}
                        style={profileCustom.getItemStyle()}
                      >
                        <p
                          className="text-muted-foreground mb-0.5"
                          style={profileCustom.getLabelStyle()}
                        >
                          {f.label}
                        </p>
                        <p
                          className="font-medium text-foreground truncate"
                          style={profileCustom.getValueStyle()}
                        >
                          {f.value}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* ── Security + Punishments side-by-side ── */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 print-pair">
                  <div
                    className="bg-card border border-border/80 shadow-lg print-section"
                    style={profileCustom.getSectionStyle()}
                  >
                    <h3 className="text-sm font-bold text-foreground mb-2 flex items-center gap-2">
                      <Shield className="w-4 h-4 text-primary" />
                      الحالة الأمنية
                    </h3>
                    <div
                      className="flex items-center gap-3 bg-muted/50 border border-border"
                      style={profileCustom.getItemStyle()}
                    >
                      <Badge
                        variant={
                          secRec?.status === "متابع"
                            ? "destructive"
                            : "secondary"
                        }
                        className="text-xs"
                      >
                        {secRec?.status || "غير متابع"}
                      </Badge>
                      {secRec?.notes && (
                        <span className="text-sm text-muted-foreground">
                          {secRec.notes}
                        </span>
                      )}
                    </div>
                  </div>

                  <div
                    className="bg-card border border-border/80 shadow-lg print-section"
                    style={profileCustom.getSectionStyle()}
                  >
                    <h3 className="text-sm font-bold text-foreground mb-2 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-600" />
                      الجزاءات{" "}
                      <Badge variant="secondary" className="text-[10px]">
                        {profile.punish.length}
                      </Badge>
                    </h3>
                    {profile.punish.length > 0 ? (
                      <div className="grid grid-cols-1 gap-2">
                        {profile.punish.map((p: any) => (
                          <div
                            key={p.id}
                            className="bg-muted/50 border border-border print-item"
                            style={profileCustom.getItemStyle()}
                          >
                            <div className="flex items-center justify-between mb-1">
                              <Badge
                                variant="destructive"
                                className="text-[10px]"
                              >
                                {p.punishmentType}
                              </Badge>
                              <span className="text-[11px] text-muted-foreground font-mono">
                                {p.date}
                              </span>
                            </div>
                            <p className="text-xs text-foreground">
                              {p.reason}
                            </p>
                            {p.notes && (
                              <p className="text-[11px] text-muted-foreground mt-0.5">
                                {p.notes}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        لا توجد جزاءات
                      </p>
                    )}
                  </div>
                </div>

                {/* ── Medical with chart ── */}
                <div
                  className="bg-card border border-border/80 shadow-lg print-section"
                  style={profileCustom.getSectionStyle()}
                >
                  <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                    <Stethoscope className="w-4 h-4 text-destructive" />
                    السجل الطبي{" "}
                    <Badge variant="secondary" className="text-[10px]">
                      {profile.med.length}
                    </Badge>
                  </h3>
                  {profile.med.length > 0 ? (
                    <>
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
                        {medMonthlyData.length > 1 && (
                          <div className="bg-muted/20 rounded-xl border border-border/50 p-3 no-print">
                            <p className="text-xs font-bold text-muted-foreground mb-2 text-center">
                              الزيارات الشهرية
                            </p>
                            <ResponsiveContainer width="100%" height={180}>
                              <BarChart data={medMonthlyData}>
                                <CartesianGrid
                                  strokeDasharray="3 3"
                                  stroke="hsl(var(--border))"
                                />
                                <XAxis
                                  dataKey="month"
                                  tick={{ fontSize: 10 }}
                                />
                                <YAxis
                                  tick={{ fontSize: 10 }}
                                  allowDecimals={false}
                                />
                                <Tooltip />
                                <Bar
                                  dataKey="count"
                                  fill="hsl(var(--primary))"
                                  radius={[4, 4, 0, 0]}
                                  name="زيارات"
                                />
                              </BarChart>
                            </ResponsiveContainer>
                          </div>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-2 print-med-grid">
                        {profile.med.map((v: any) => (
                          <div
                            key={v.id}
                            className="bg-muted/50 border border-border print-item"
                            style={profileCustom.getItemStyle()}
                          >
                            <div className="flex items-center justify-between mb-1">
                              <Badge variant="outline" className="text-[10px]">
                                {v.clinic}
                              </Badge>
                              <span className="text-[11px] text-muted-foreground font-mono">
                                {v.date}
                              </span>
                            </div>
                            <p className="text-xs text-foreground">
                              {v.diagnosis || "بدون تشخيص"}
                            </p>
                            {v.treatment && (
                              <p className="text-[11px] text-muted-foreground mt-0.5">
                                العلاج: {v.treatment}
                              </p>
                            )}
                            {v.notes && (
                              <p className="text-[11px] text-muted-foreground">
                                ملاحظات: {v.notes}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      لا توجد زيارات
                    </p>
                  )}
                </div>

                {/* ── Dismissals ── */}
                {profile.dis.length > 0 && (
                  <div
                    className="bg-card border border-border/80 shadow-lg print-section"
                    style={profileCustom.getSectionStyle()}
                  >
                    <h3 className="text-sm font-bold text-foreground mb-2 flex items-center gap-2">
                      <FileText className="w-4 h-4 text-primary" />
                      اللجنة العليا{" "}
                      <Badge variant="secondary" className="text-[10px]">
                        {profile.dis.length}
                      </Badge>
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {profile.dis.map((d: any) => (
                        <div
                          key={d.id}
                          className="bg-muted/50 border border-border print-item"
                          style={profileCustom.getItemStyle()}
                        >
                          <div className="flex items-center justify-between mb-1">
                            {d.result ? (
                              <Badge variant="default" className="text-[10px]">
                                {d.result}
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="text-[10px]">
                                منتظر
                              </Badge>
                            )}
                            <span className="text-[11px] text-muted-foreground font-mono">
                              {d.scheduledDate}
                            </span>
                          </div>
                          <p className="text-xs text-foreground">{d.reason}</p>
                          {d.notes && (
                            <p className="text-[11px] text-muted-foreground mt-0.5">
                              {d.notes}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ── Fitness with chart ── */}
                <div
                  className="bg-card border border-border/80 shadow-lg print-section"
                  style={profileCustom.getSectionStyle()}
                >
                  <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                    <Dumbbell className="w-4 h-4 text-emerald-600" />
                    اختبارات اللياقة{" "}
                    <Badge variant="secondary" className="text-[10px]">
                      {profile.fit.length}
                    </Badge>
                  </h3>
                  {profile.fit.length > 0 ? (
                    <>
                      {fitChartData.length > 0 && (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
                          <div className="bg-muted/20 rounded-xl border border-border/50 p-3 no-print">
                            <p className="text-xs font-bold text-muted-foreground mb-2 text-center">
                              تطور النسبة العامة
                            </p>
                            <ResponsiveContainer width="100%" height={200}>
                              <LineChart data={fitChartData}>
                                <CartesianGrid
                                  strokeDasharray="3 3"
                                  stroke="hsl(var(--border))"
                                />
                                <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                                <YAxis
                                  domain={[0, 100]}
                                  tick={{ fontSize: 10 }}
                                />
                                <Tooltip />
                                <Line
                                  type="monotone"
                                  dataKey="النسبة العامة"
                                  stroke="hsl(var(--primary))"
                                  strokeWidth={2}
                                  dot={{ r: 4 }}
                                />
                              </LineChart>
                            </ResponsiveContainer>
                          </div>
                          <div className="bg-muted/20 rounded-xl border border-border/50 p-3 no-print">
                            <p className="text-xs font-bold text-muted-foreground mb-2 text-center">
                              تفاصيل التمارين
                            </p>
                            <ResponsiveContainer width="100%" height={200}>
                              <LineChart data={fitChartData}>
                                <CartesianGrid
                                  strokeDasharray="3 3"
                                  stroke="hsl(var(--border))"
                                />
                                <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                                <YAxis
                                  domain={[0, 100]}
                                  tick={{ fontSize: 10 }}
                                />
                                <Tooltip />
                                <Legend wrapperStyle={{ fontSize: 10 }} />
                                <Line
                                  type="monotone"
                                  dataKey="ضغط"
                                  stroke="#22c55e"
                                  strokeWidth={1.5}
                                  dot={{ r: 3 }}
                                />
                                <Line
                                  type="monotone"
                                  dataKey="بطن"
                                  stroke="#3b82f6"
                                  strokeWidth={1.5}
                                  dot={{ r: 3 }}
                                />
                                <Line
                                  type="monotone"
                                  dataKey="عقلة"
                                  stroke="#f59e0b"
                                  strokeWidth={1.5}
                                  dot={{ r: 3 }}
                                />
                                <Line
                                  type="monotone"
                                  dataKey="جري"
                                  stroke="#ef4444"
                                  strokeWidth={1.5}
                                  dot={{ r: 3 }}
                                />
                              </LineChart>
                            </ResponsiveContainer>
                          </div>
                        </div>
                      )}
                      <div className="grid grid-cols-2 gap-1.5 print-fit-grid">
                        {profile.fit.map((t: any) => (
                          <div
                            key={t.id}
                            className="flex items-center gap-3 bg-muted/50 border border-border px-3 py-1.5 print-item"
                            style={profileCustom.getItemStyle()}
                          >
                            <span className="text-[11px] text-muted-foreground font-mono shrink-0">
                              {t.date}
                            </span>
                            {t.overallPercent != null && (
                              <Badge
                                variant={
                                  t.overallPercent >= 50
                                    ? "default"
                                    : "destructive"
                                }
                                className="text-[10px] shrink-0"
                              >
                                {t.overallPercent}%
                              </Badge>
                            )}
                            <div className="flex items-center gap-4 flex-1 justify-center text-xs">
                              <span>
                                <span className="text-muted-foreground">
                                  ضغط
                                </span>{" "}
                                <strong className="text-foreground">
                                  {t.pushUps}
                                </strong>
                              </span>
                              <span>
                                <span className="text-muted-foreground">
                                  بطن
                                </span>{" "}
                                <strong className="text-foreground">
                                  {t.sitUps}
                                </strong>
                              </span>
                              <span>
                                <span className="text-muted-foreground">
                                  عقلة
                                </span>{" "}
                                <strong className="text-foreground">
                                  {t.pullUps}
                                </strong>
                              </span>
                              <span>
                                <span className="text-muted-foreground">
                                  جري
                                </span>{" "}
                                <strong className="text-foreground">
                                  {Math.floor(t.runTimeSeconds / 60)}:
                                  {String(t.runTimeSeconds % 60).padStart(
                                    2,
                                    "0",
                                  )}
                                </strong>
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      لا توجد اختبارات
                    </p>
                  )}
                </div>

                {/* ── Shooting with chart ── */}
                <div
                  className="bg-card border border-border/80 shadow-lg print-section"
                  style={profileCustom.getSectionStyle()}
                >
                  <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                    <Crosshair className="w-4 h-4 text-sky-600" />
                    اختبارات الرماية{" "}
                    <Badge variant="secondary" className="text-[10px]">
                      {profile.shoot.length}
                    </Badge>
                  </h3>
                  {profile.shoot.length > 0 ? (
                    <>
                      {shootChartData.length > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4 no-print">
                          <div className="bg-muted/20 rounded-xl border border-border/50 p-3">
                            <p className="text-xs font-bold text-muted-foreground mb-2 text-center">
                              تطور درجات الرماية
                            </p>
                            <ResponsiveContainer width="100%" height={200}>
                              <BarChart data={shootChartData}>
                                <CartesianGrid
                                  strokeDasharray="3 3"
                                  stroke="hsl(var(--border))"
                                />
                                <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                                <YAxis tick={{ fontSize: 10 }} />
                                <Tooltip
                                  formatter={(val: any, name: string) => [
                                    val,
                                    name === "score" ? "الدرجة" : name,
                                  ]}
                                />
                                <Bar
                                  dataKey="score"
                                  fill="#3b82f6"
                                  radius={[4, 4, 0, 0]}
                                  name="الدرجة"
                                />
                              </BarChart>
                            </ResponsiveContainer>
                          </div>
                          <div className="bg-muted/20 rounded-xl border border-border/50 p-3">
                            <p className="text-xs font-bold text-muted-foreground mb-2 text-center">
                              هل تحسن؟ (نسبة الدرجة %)
                            </p>
                            <ResponsiveContainer width="100%" height={200}>
                              <LineChart data={shootProgressData}>
                                <CartesianGrid
                                  strokeDasharray="3 3"
                                  stroke="hsl(var(--border))"
                                />
                                <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                                <YAxis
                                  domain={[0, 100]}
                                  tick={{ fontSize: 10 }}
                                />
                                <Tooltip
                                  formatter={(val: any) => [
                                    `${val}%`,
                                    "النسبة",
                                  ]}
                                />
                                <Line
                                  type="monotone"
                                  dataKey="percent"
                                  stroke="#22c55e"
                                  strokeWidth={2.5}
                                  dot={{ r: 4, fill: "#22c55e" }}
                                  activeDot={{ r: 6 }}
                                  name="النسبة"
                                />
                              </LineChart>
                            </ResponsiveContainer>
                          </div>
                        </div>
                      )}
                      <div className="grid grid-cols-2 gap-1.5 print-shoot-grid">
                        {profile.shoot.map((t: any) => {
                          const type = shootingTypes.find(
                            (st) => st.id === t.shootingTypeId,
                          );
                          return (
                            <div
                              key={t.id}
                              className="flex items-center gap-3 bg-muted/50 border border-border px-3 py-1.5 print-item"
                            >
                              <span className="text-[11px] text-muted-foreground font-mono shrink-0">
                                {t.date}
                              </span>
                              <div className="flex items-center gap-4 flex-1 justify-center text-xs">
                                <span className="text-xs font-medium text-foreground">
                                  {type?.name || "—"}
                                </span>
                                <Badge
                                  variant="outline"
                                  className="text-[10px] font-mono"
                                >
                                  {t.score}/{type?.maxScore || "?"}
                                </Badge>
                                <span className="text-[11px] text-muted-foreground">
                                  {type ? getGrade(t.score, type) : ""}
                                </span>
                              </div>
                              {t.notes && (
                                <span className="text-[11px] text-muted-foreground shrink-0">
                                  ملاحظات: {t.notes}
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      لا توجد اختبارات
                    </p>
                  )}
                </div>

                {/* ── Literacy + Social side-by-side ── */}
                {(() => {
                  const soldierSocial = socialRecords.filter(
                    (r) => r.soldierId === s.id,
                  );
                  if (litEnroll.length === 0 && soldierSocial.length === 0)
                    return null;
                  return (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 print-pair">
                      {litEnroll.length > 0 && (
                        <div
                          className="bg-card border border-border/80 shadow-lg print-section"
                          style={profileCustom.getSectionStyle()}
                        >
                          <h3 className="text-sm font-bold text-foreground mb-2 flex items-center gap-2">
                            <GraduationCap className="w-4 h-4 text-purple-600" />
                            محو الأمية{" "}
                            <Badge variant="secondary" className="text-[10px]">
                              {litEnroll.length}
                            </Badge>
                          </h3>
                          <div className="grid grid-cols-1 gap-2">
                            {litEnroll.map((e: any) => {
                              const course = litCourses.find(
                                (c) => c.id === e.courseId,
                              );
                              return (
                                <div
                                  key={e.id}
                                  className="bg-muted/50 border border-border print-item"
                                  style={profileCustom.getItemStyle()}
                                >
                                  <div className="flex items-center justify-between mb-1">
                                    <span className="text-xs font-medium text-foreground">
                                      {course?.name || "—"}
                                    </span>
                                    <Badge
                                      variant="outline"
                                      className="text-[10px]"
                                    >
                                      {e.status}
                                    </Badge>
                                  </div>
                                  <div className="flex gap-3 text-[11px] text-muted-foreground">
                                    {e.readingLevel && (
                                      <span>قراءة: {e.readingLevel}</span>
                                    )}
                                    {e.writingLevel && (
                                      <span>كتابة: {e.writingLevel}</span>
                                    )}
                                    {e.readingWritingLevel && (
                                      <span>
                                        قراءة وكتابة: {e.readingWritingLevel}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {soldierSocial.length > 0 && (
                        <div
                          className="bg-card border border-border/80 shadow-lg print-section"
                          style={profileCustom.getSectionStyle()}
                        >
                          <h3 className="text-sm font-bold text-foreground mb-2 flex items-center gap-2">
                            <HandHeart className="w-4 h-4 text-rose-500" />
                            الحالات الاجتماعية{" "}
                            <Badge variant="secondary" className="text-[10px]">
                              {soldierSocial.length}
                            </Badge>
                          </h3>
                          <div className="grid grid-cols-1 gap-2">
                            {soldierSocial
                              .slice()
                              .sort((a, b) =>
                                (b.date || "").localeCompare(a.date || ""),
                              )
                              .map((r: any) => {
                                const type = socialTypes.find(
                                  (t) => t.id === r.statusTypeId,
                                );
                                return (
                                  <div
                                    key={r.id}
                                    className="bg-muted/50 border border-border print-item"
                                    style={profileCustom.getItemStyle()}
                                  >
                                    <div className="flex items-center justify-between mb-1">
                                      <Badge
                                        variant="outline"
                                        className="text-[10px] border-rose-500/30 text-rose-600"
                                      >
                                        {type?.name || "—"}
                                      </Badge>
                                      <span className="text-[11px] text-muted-foreground font-mono">
                                        {r.date}
                                      </span>
                                    </div>
                                    {r.notes && (
                                      <p className="text-xs text-foreground">
                                        {r.notes}
                                      </p>
                                    )}
                                  </div>
                                );
                              })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* ── Supply distributions ── */}
                {(() => {
                  const soldierDists = supplyDistributions.filter(
                    (d) => d.soldierId === s.id,
                  );
                  if (supplyItems.length === 0) return null;
                  const receivedCount = soldierDists.filter(
                    (d) => d.distributed,
                  ).length;
                  return (
                    <div
                      className="bg-card border border-border/80 shadow-lg print-section"
                      style={profileCustom.getSectionStyle()}
                    >
                      <h3 className="text-sm font-bold text-foreground mb-2 flex items-center gap-2">
                        <Warehouse className="w-4 h-4 text-cyan-600" />
                        المهمات والتجهيزات
                        <Badge variant="secondary" className="text-[10px]">
                          {receivedCount}/{supplyItems.length}
                        </Badge>
                      </h3>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                        {supplyItems.map((item) => {
                          const dist = soldierDists.find(
                            (d) => d.supplyItemId === item.id,
                          );
                          const got = !!dist?.distributed;
                          return (
                            <div
                              key={item.id}
                              className="bg-muted/50 border border-border flex items-center justify-between print-item"
                              style={profileCustom.getItemStyle()}
                            >
                              <span className="text-xs text-foreground">
                                {item.name}
                              </span>
                              {got ? (
                                <Badge
                                  variant="default"
                                  className="text-[10px] gap-1"
                                >
                                  <CheckCircle className="w-3 h-3" />
                                  مستلم
                                </Badge>
                              ) : (
                                <Badge
                                  variant="outline"
                                  className="text-[10px] gap-1"
                                >
                                  <XCircle className="w-3 h-3" />
                                  لم يستلم
                                </Badge>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}

                {/* ── Serums ── */}
                {(() => {
                  const soldierSerums = serumRecords.filter((r) =>
                    r.soldierIds.includes(s.id),
                  );
                  if (soldierSerums.length === 0) return null;
                  return (
                    <div
                      className="bg-card border border-border/80 shadow-lg print-section"
                      style={profileCustom.getSectionStyle()}
                    >
                      <h3 className="text-sm font-bold text-foreground mb-2 flex items-center gap-2">
                        <Heart className="w-4 h-4 text-pink-600" />
                        الأمصال والتطعيمات{" "}
                        <Badge variant="secondary" className="text-[10px]">
                          {soldierSerums.length}
                        </Badge>
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {soldierSerums
                          .slice()
                          .sort((a, b) =>
                            (b.date || "").localeCompare(a.date || ""),
                          )
                          .map((r) => (
                            <div
                              key={r.id}
                              className="bg-muted/50 border border-border print-item"
                              style={profileCustom.getItemStyle()}
                            >
                              <div className="flex items-center justify-between mb-1">
                                <Badge
                                  variant="outline"
                                  className="text-[10px] border-pink-500/30 text-pink-600"
                                >
                                  {r.serumType}
                                </Badge>
                                <span className="text-[11px] text-muted-foreground font-mono">
                                  {r.date}
                                </span>
                              </div>
                              {r.notes && (
                                <p className="text-[11px] text-muted-foreground">
                                  {r.notes}
                                </p>
                              )}
                            </div>
                          ))}
                      </div>
                    </div>
                  );
                })()}

                {/* ── Blood donations ── */}
                {(() => {
                  const soldierBlood = bloodDonations.filter((r) =>
                    r.soldierIds.includes(s.id),
                  );
                  if (soldierBlood.length === 0) return null;
                  return (
                    <div
                      className="bg-card border border-border/80 shadow-lg print-section"
                      style={profileCustom.getSectionStyle()}
                    >
                      <h3 className="text-sm font-bold text-foreground mb-2 flex items-center gap-2">
                        <Heart className="w-4 h-4 text-red-600" />
                        التبرع بالدم{" "}
                        <Badge variant="secondary" className="text-[10px]">
                          {soldierBlood.length}
                        </Badge>
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {soldierBlood
                          .slice()
                          .sort((a, b) =>
                            (b.date || "").localeCompare(a.date || ""),
                          )
                          .map((r) => (
                            <div
                              key={r.id}
                              className="bg-muted/50 border border-border print-item"
                              style={profileCustom.getItemStyle()}
                            >
                              <div className="flex items-center justify-between mb-1">
                                <Badge
                                  variant="destructive"
                                  className="text-[10px]"
                                >
                                  تبرع
                                </Badge>
                                <span className="text-[11px] text-muted-foreground font-mono">
                                  {r.date}
                                </span>
                              </div>
                              {r.notes && (
                                <p className="text-[11px] text-muted-foreground">
                                  {r.notes}
                                </p>
                              )}
                            </div>
                          ))}
                      </div>
                    </div>
                  );
                })()}

                {/* ── Literacy progress detail ── */}
                {(() => {
                  const enrollIds = litEnroll.map((e) => e.id);
                  const progressRecs = litProgress.filter((p) =>
                    enrollIds.includes(p.enrollmentId),
                  );
                  if (progressRecs.length === 0) return null;
                  return (
                    <div
                      className="bg-card border border-border/80 shadow-lg print-section"
                      style={profileCustom.getSectionStyle()}
                    >
                      <h3 className="text-sm font-bold text-foreground mb-2 flex items-center gap-2">
                        <GraduationCap className="w-4 h-4 text-purple-600" />
                        تقدم محو الأمية{" "}
                        <Badge variant="secondary" className="text-[10px]">
                          {progressRecs.length}
                        </Badge>
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {progressRecs
                          .slice()
                          .sort((a, b) =>
                            (b.date || "").localeCompare(a.date || ""),
                          )
                          .map((p) => (
                            <div
                              key={p.id}
                              className="bg-muted/50 border border-border print-item"
                              style={profileCustom.getItemStyle()}
                            >
                              <div className="flex items-center justify-between mb-1">
                                <Badge
                                  variant="outline"
                                  className="text-[10px] border-purple-500/30 text-purple-600"
                                >
                                  {p.step}
                                </Badge>
                                <span className="text-[11px] text-muted-foreground font-mono">
                                  {p.date}
                                </span>
                              </div>
                              <p className="text-xs text-foreground">
                                الدرجة:{" "}
                                <strong>
                                  {p.score}/{p.maxScore}
                                </strong>
                              </p>
                              {p.notes && (
                                <p className="text-[11px] text-muted-foreground">
                                  {p.notes}
                                </p>
                              )}
                            </div>
                          ))}
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          );
        })()}

      {/* ═══════ FITNESS DETAIL DIALOG ═══════ */}
      <Dialog
        open={!!fitDetailSoldier}
        onOpenChange={() => setFitDetailSoldier(null)}
      >
        <DialogContent
          className="max-w-3xl max-h-[90vh] overflow-y-auto p-0"
          dir="rtl"
        >
          {fitDetailSoldier &&
            (() => {
              const allTests = fitnessTests
                .filter((t) => t.soldierId === fitDetailSoldier.id)
                .sort((a, b) => a.date.localeCompare(b.date));

              const chartData = allTests
                .filter((t) => t.overallPercent != null)
                .map((t) => ({
                  date: t.date,
                  percent: t.overallPercent,
                  pushUps: t.pushUps,
                  sitUps: t.sitUps,
                  pullUps: t.pullUps,
                }));

              const latestTest =
                allTests.length > 0 ? allTests[allTests.length - 1] : null;
              const currentLevel =
                latestTest?.overallPercent != null
                  ? latestTest.overallPercent >= 70
                    ? "أ"
                    : latestTest.overallPercent >= 50
                      ? "ب"
                      : "ج"
                  : null;
              const currentLevelColor =
                currentLevel === "أ"
                  ? "bg-emerald-500/15 text-emerald-600"
                  : currentLevel === "ب"
                    ? "bg-yellow-500/15 text-yellow-600"
                    : currentLevel === "ج"
                      ? "bg-destructive/15 text-destructive"
                      : "";

              return (
                <>
                  <DialogHeader className="p-6 pb-3 border-b border-border">
                    <DialogTitle className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                        <Dumbbell className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="font-heading text-lg font-bold text-foreground">
                            {fitDetailSoldier.name}
                          </h2>
                          {currentLevel && (
                            <span
                              className={`text-xs font-bold px-2 py-0.5 rounded-lg ${currentLevelColor}`}
                            >
                              مستوى {currentLevel}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground font-mono">
                          {fitDetailSoldier.militaryNumber} •{" "}
                          {getUnitName(fitDetailSoldier.unitId)}
                        </p>
                      </div>
                    </DialogTitle>
                  </DialogHeader>
                  <div className="p-6 space-y-6">
                    {/* Charts side by side */}
                    {chartData.length >= 2 && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                            <TrendingUp className="w-4 h-4 text-primary" />
                            مسار النسبة العامة
                          </h3>
                          <div className="bg-muted/20 rounded-xl border border-border/50 p-4">
                            <ResponsiveContainer width="100%" height={200}>
                              <LineChart data={chartData}>
                                <CartesianGrid
                                  strokeDasharray="3 3"
                                  stroke="hsl(var(--border))"
                                />
                                <XAxis
                                  dataKey="date"
                                  tick={{ fontSize: 10 }}
                                  stroke="hsl(var(--muted-foreground))"
                                />
                                <YAxis
                                  domain={[0, 100]}
                                  tick={{ fontSize: 10 }}
                                  stroke="hsl(var(--muted-foreground))"
                                />
                                <Tooltip
                                  contentStyle={{
                                    background: "hsl(var(--card))",
                                    border: "1px solid hsl(var(--border))",
                                    borderRadius: 8,
                                    fontSize: 12,
                                  }}
                                  formatter={(value: any) => [
                                    `${value}%`,
                                    "النسبة",
                                  ]}
                                  labelFormatter={(label) =>
                                    `التاريخ: ${label}`
                                  }
                                />
                                <Line
                                  type="monotone"
                                  dataKey="percent"
                                  stroke="hsl(var(--primary))"
                                  strokeWidth={2.5}
                                  dot={{ fill: "hsl(var(--primary))", r: 4 }}
                                  activeDot={{ r: 6 }}
                                  name="النسبة %"
                                />
                              </LineChart>
                            </ResponsiveContainer>
                          </div>
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                            <BarChart3 className="w-4 h-4 text-primary" />
                            تفاصيل التمارين
                          </h3>
                          <div className="bg-muted/20 rounded-xl border border-border/50 p-4">
                            <ResponsiveContainer width="100%" height={200}>
                              <LineChart data={chartData}>
                                <CartesianGrid
                                  strokeDasharray="3 3"
                                  stroke="hsl(var(--border))"
                                />
                                <XAxis
                                  dataKey="date"
                                  tick={{ fontSize: 10 }}
                                  stroke="hsl(var(--muted-foreground))"
                                />
                                <YAxis
                                  tick={{ fontSize: 10 }}
                                  stroke="hsl(var(--muted-foreground))"
                                />
                                <Tooltip
                                  contentStyle={{
                                    background: "hsl(var(--card))",
                                    border: "1px solid hsl(var(--border))",
                                    borderRadius: 8,
                                    fontSize: 12,
                                  }}
                                />
                                <Line
                                  type="monotone"
                                  dataKey="pushUps"
                                  stroke="#22c55e"
                                  strokeWidth={2}
                                  dot={{ r: 3 }}
                                  name="ضغط"
                                />
                                <Line
                                  type="monotone"
                                  dataKey="sitUps"
                                  stroke="#3b82f6"
                                  strokeWidth={2}
                                  dot={{ r: 3 }}
                                  name="بطن"
                                />
                                <Line
                                  type="monotone"
                                  dataKey="pullUps"
                                  stroke="#f59e0b"
                                  strokeWidth={2}
                                  dot={{ r: 3 }}
                                  name="عقلة"
                                />
                                <Legend />
                              </LineChart>
                            </ResponsiveContainer>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* All records - card style */}
                    <div>
                      <h3 className="text-sm font-bold text-foreground mb-2 flex items-center gap-2">
                        <Award className="w-4 h-4 text-primary" />
                        جميع الاختبارات
                        <Badge
                          variant="outline"
                          className="text-[10px] font-mono mr-2"
                        >
                          {allTests.length} اختبار
                        </Badge>
                      </h3>
                      <div className="space-y-3">
                        {[...allTests].reverse().map((t, idx, sortedArr) => {
                          const testNumber = sortedArr.length - idx;
                          const prev =
                            idx < sortedArr.length - 1
                              ? sortedArr[idx + 1]
                              : null;
                          return (
                            <div
                              key={t.id}
                              className="bg-card border border-border rounded-xl p-4 space-y-3"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-bold text-foreground">
                                  اختبار #{testNumber} —{" "}
                                  {new Date(t.date).toLocaleDateString("ar-EG")}
                                </span>
                                {t.overallPercent != null &&
                                  (() => {
                                    const lvl =
                                      t.overallPercent >= 70
                                        ? "أ"
                                        : t.overallPercent >= 50
                                          ? "ب"
                                          : "ج";
                                    const lvlColor =
                                      lvl === "أ"
                                        ? "text-emerald-600"
                                        : lvl === "ب"
                                          ? "text-yellow-600"
                                          : "text-destructive";
                                    return (
                                      <div className="flex items-center gap-2">
                                        <span
                                          className={`text-xs font-bold ${lvlColor}`}
                                        >
                                          مستوى {lvl}
                                        </span>
                                        <span
                                          className={`text-sm font-bold px-2.5 py-1 rounded-lg ${
                                            t.overallPercent >= 70
                                              ? "bg-emerald-500/15 text-emerald-500"
                                              : t.overallPercent >= 50
                                                ? "bg-yellow-500/15 text-yellow-500"
                                                : "bg-destructive/15 text-destructive"
                                          }`}
                                        >
                                          النسبة الإجمالية: {t.overallPercent}%
                                        </span>
                                      </div>
                                    );
                                  })()}
                              </div>

                              <div className="grid grid-cols-5 gap-2 text-center text-sm">
                                {[
                                  {
                                    label: "ضغط",
                                    value: t.pushUps,
                                    percent: t.pushUpsPercent,
                                    prevVal: prev?.pushUps,
                                  },
                                  {
                                    label: "بطن",
                                    value: t.sitUps,
                                    percent: t.sitUpsPercent,
                                    prevVal: prev?.sitUps,
                                  },
                                  {
                                    label: "عقلة",
                                    value: t.pullUps,
                                    percent: t.pullUpsPercent,
                                    prevVal: prev?.pullUps,
                                  },
                                  {
                                    label: "جري معدل",
                                    value: t.modifiedPushUps,
                                    percent: t.modifiedPushUpsPercent,
                                    prevVal: prev?.modifiedPushUps,
                                  },
                                  {
                                    label: "ضاحية",
                                    value: t.runTimeSeconds,
                                    percent: t.runPercent,
                                    prevVal: prev?.runTimeSeconds,
                                    isTime: true,
                                    lowerBetter: true,
                                  },
                                ].map((item, i) => {
                                  const diff =
                                    prev != null && item.prevVal != null
                                      ? item.value - item.prevVal
                                      : null;
                                  const improved =
                                    diff != null
                                      ? item.lowerBetter
                                        ? diff < 0
                                        : diff > 0
                                      : null;
                                  return (
                                    <div
                                      key={i}
                                      className="bg-muted/30 rounded-lg p-2"
                                    >
                                      <p className="text-xs text-muted-foreground">
                                        {item.label}
                                      </p>
                                      <p className="font-bold text-foreground text-lg">
                                        {item.isTime
                                          ? `${Math.floor(item.value / 60)}:${String(item.value % 60).padStart(2, "0")}`
                                          : item.value}
                                      </p>
                                      {item.percent != null && (
                                        <p
                                          className={`text-xs font-semibold ${
                                            item.percent >= 70
                                              ? "text-emerald-500"
                                              : item.percent >= 50
                                                ? "text-yellow-500"
                                                : "text-destructive"
                                          }`}
                                        >
                                          {item.percent}%
                                        </p>
                                      )}
                                      {diff != null && diff !== 0 && (
                                        <p
                                          className={`text-[10px] flex items-center justify-center gap-0.5 ${improved ? "text-emerald-500" : "text-destructive"}`}
                                        >
                                          {improved ? (
                                            <TrendingUp className="w-3 h-3" />
                                          ) : (
                                            <span className="text-destructive">
                                              ↓
                                            </span>
                                          )}
                                          <span>
                                            تحسن{" "}
                                            {item.isTime
                                              ? `${Math.floor(Math.abs(diff) / 60)}:${String(Math.abs(diff) % 60).padStart(2, "0")}`
                                              : `${diff > 0 ? "+" : ""}${diff}`}
                                          </span>
                                        </p>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>

                              {t.notes && (
                                <p className="text-xs text-muted-foreground bg-muted/20 rounded-lg p-2">
                                  📝 {t.notes}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {allTests.length === 0 && (
                      <p className="text-center text-muted-foreground py-8">
                        لا توجد اختبارات لياقة لهذا الجندي
                      </p>
                    )}
                  </div>
                </>
              );
            })()}
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!shootDetailSoldier}
        onOpenChange={() => setShootDetailSoldier(null)}
      >
        <DialogContent
          className="max-w-3xl max-h-[90vh] overflow-y-auto p-0"
          dir="rtl"
        >
          {shootDetailSoldier &&
            (() => {
              const allTests = shootingTests
                .filter((t) => t.soldierId === shootDetailSoldier.id)
                .sort((a, b) => a.date.localeCompare(b.date));

              // Group by type
              const byType: Record<string, typeof allTests> = {};
              allTests.forEach((t) => {
                if (!byType[t.shootingTypeId]) byType[t.shootingTypeId] = [];
                byType[t.shootingTypeId].push(t);
              });

              // Chart data - all tests chronologically
              const chartData = allTests.map((t) => {
                const type = shootingTypes.find(
                  (st) => st.id === t.shootingTypeId,
                );
                return { date: t.date, score: t.score, name: type?.name || "" };
              });

              return (
                <>
                  <DialogHeader className="p-6 pb-3 border-b border-border">
                    <DialogTitle className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                        <Crosshair className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <h2 className="font-heading text-lg font-bold text-foreground">
                          {shootDetailSoldier.name}
                        </h2>
                        <p className="text-sm text-muted-foreground font-mono">
                          {shootDetailSoldier.militaryNumber} •{" "}
                          {getUnitName(shootDetailSoldier.unitId)}
                        </p>
                      </div>
                    </DialogTitle>
                  </DialogHeader>
                  <div className="p-6 space-y-6">
                    {/* Chart */}
                    {chartData.length >= 2 && (
                      <div>
                        <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                          <TrendingUp className="w-4 h-4 text-primary" />
                          مسار الأداء
                        </h3>
                        <div className="bg-muted/20 rounded-xl border border-border/50 p-4">
                          <ResponsiveContainer width="100%" height={220}>
                            <LineChart data={chartData}>
                              <CartesianGrid
                                strokeDasharray="3 3"
                                stroke="hsl(var(--border))"
                              />
                              <XAxis
                                dataKey="date"
                                tick={{ fontSize: 11 }}
                                stroke="hsl(var(--muted-foreground))"
                              />
                              <YAxis
                                tick={{ fontSize: 11 }}
                                stroke="hsl(var(--muted-foreground))"
                              />
                              <Tooltip
                                contentStyle={{
                                  background: "hsl(var(--card))",
                                  border: "1px solid hsl(var(--border))",
                                  borderRadius: 8,
                                  fontSize: 12,
                                }}
                                formatter={(value: any, name: any) => [
                                  value,
                                  "الدرجة",
                                ]}
                                labelFormatter={(label) => `التاريخ: ${label}`}
                              />
                              <Line
                                type="monotone"
                                dataKey="score"
                                stroke="hsl(var(--primary))"
                                strokeWidth={2.5}
                                dot={{ fill: "hsl(var(--primary))", r: 4 }}
                                activeDot={{ r: 6 }}
                              />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    )}

                    {/* Records by type */}
                    {(() => {
                      const typeGroups = shootingTypes.filter(
                        (st) => byType[st.id]?.length > 0,
                      );
                      return (
                        <div
                          className={
                            typeGroups.length > 1
                              ? "grid grid-cols-1 md:grid-cols-2 gap-4"
                              : ""
                          }
                        >
                          {typeGroups.map((st) => {
                            const tests = byType[st.id];
                            return (
                              <div key={st.id}>
                                <h3 className="text-sm font-bold text-foreground mb-2 flex items-center gap-2">
                                  <Award className="w-4 h-4 text-primary" />
                                  {st.name}
                                  <Badge
                                    variant="outline"
                                    className="text-[10px] font-mono mr-2"
                                  >
                                    {tests.length} اختبار
                                  </Badge>
                                </h3>
                                <div className="space-y-1.5">
                                  {[...tests].reverse().map((t) => {
                                    const g = getGrade(t.score, st);
                                    const gColor =
                                      g === "ممتاز"
                                        ? "text-emerald-600"
                                        : g === "جيد جداً"
                                          ? "text-emerald-500"
                                          : g === "جيد"
                                            ? "text-sky-500"
                                            : g === "مقبول"
                                              ? "text-amber-500"
                                              : g === "ضعيف"
                                                ? "text-destructive"
                                                : "";
                                    return (
                                      <div
                                        key={t.id}
                                        className="p-2.5 rounded-xl bg-muted/30 border border-border/50 flex items-center justify-between"
                                      >
                                        <div className="flex items-center gap-3">
                                          <Badge
                                            variant="outline"
                                            className="text-[10px] font-mono"
                                          >
                                            {t.score}/{st.maxScore}
                                          </Badge>
                                          <span
                                            className={`text-xs font-medium ${gColor}`}
                                          >
                                            {g}
                                          </span>
                                          {t.notes && (
                                            <span className="text-[11px] text-muted-foreground">
                                              • {t.notes}
                                            </span>
                                          )}
                                        </div>
                                        <span className="text-[11px] text-muted-foreground font-mono">
                                          {t.date}
                                        </span>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })()}

                    {allTests.length === 0 && (
                      <p className="text-center text-muted-foreground py-8">
                        لا توجد اختبارات رماية لهذا الجندي
                      </p>
                    )}
                  </div>
                </>
              );
            })()}
        </DialogContent>
      </Dialog>

      {/* ═══════ MEDICAL HISTORY DIALOG ═══════ */}
      <Dialog
        open={!!medHistorySoldier}
        onOpenChange={() => setMedHistorySoldier(null)}
      >
        <DialogContent
          dir="rtl"
          className="max-w-3xl max-h-[85vh] overflow-y-auto"
        >
          <DialogHeader>
            <div className="flex items-start justify-between gap-2">
              <div>
                <DialogTitle className="flex items-center gap-2">
                  <Stethoscope className="w-5 h-5 text-primary" />
                  السجل الطبي -{" "}
                  {medHistorySoldier
                    ? soldiers.find((s) => s.id === medHistorySoldier)?.name ||
                      ""
                    : ""}
                </DialogTitle>
                {medHistorySoldier &&
                  (() => {
                    const s = soldiers.find((s) => s.id === medHistorySoldier);
                    return s ? (
                      <p className="text-xs text-muted-foreground mt-1">
                        {s.militaryNumber} • {getUnitName(s.unitId)}
                      </p>
                    ) : null;
                  })()}
              </div>
              <MedDialogCustomizationPanel
                config={medDialogCustom.config}
                update={medDialogCustom.update}
                reset={medDialogCustom.reset}
              />
            </div>
          </DialogHeader>
          {medHistorySoldier &&
            (() => {
              const soldierVisits = visits
                .filter((v) => v.soldierId === medHistorySoldier)
                .sort(
                  (a, b) =>
                    new Date(b.date).getTime() - new Date(a.date).getTime(),
                );
              const soldierDismissals = dismissals
                .filter((d) => d.soldierId === medHistorySoldier)
                .sort(
                  (a, b) =>
                    new Date(b.scheduledDate).getTime() -
                    new Date(a.scheduledDate).getTime(),
                );
              if (
                soldierVisits.length === 0 &&
                soldierDismissals.length === 0
              ) {
                return (
                  <p className="text-center text-muted-foreground py-8">
                    لا يوجد سجل طبي لهذا الجندي
                  </p>
                );
              }
              return (
                <div className="space-y-5">
                  {soldierVisits.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="text-sm font-bold text-foreground flex items-center gap-2">
                        <Stethoscope className="w-4 h-4 text-primary" />
                        الكشوفات ({soldierVisits.length})
                      </h4>
                      <div
                        className="grid gap-2.5"
                        style={medDialogCustom.getGridStyle()}
                      >
                        {soldierVisits.map((v) => {
                          const clinicColor =
                            v.clinic === "داخلية"
                              ? "bg-blue-500/10 text-blue-500 border-blue-500/20"
                              : v.clinic === "خارجية"
                                ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                                : v.clinic === "طوارئ"
                                  ? "bg-red-500/10 text-red-500 border-red-500/20"
                                  : "bg-amber-500/10 text-amber-500 border-amber-500/20";
                          return (
                            <div
                              key={v.id}
                              className="bg-muted/30 border border-border/50 rounded-xl p-3 space-y-1.5"
                            >
                              <div className="flex items-center justify-between">
                                <span
                                  className={`font-bold px-2 py-0.5 rounded-full border ${clinicColor}`}
                                  style={medDialogCustom.getClinicStyle()}
                                >
                                  {v.clinic}
                                </span>
                                <span className="text-[11px] text-muted-foreground">
                                  {v.date}
                                </span>
                              </div>
                              <div className="space-y-0.5">
                                <p>
                                  <span
                                    className="text-muted-foreground font-medium"
                                    style={medDialogCustom.getLabelStyle()}
                                  >
                                    التشخيص:{" "}
                                  </span>
                                  <span
                                    className="text-foreground"
                                    style={medDialogCustom.getValueStyle()}
                                  >
                                    {v.diagnosis}
                                  </span>
                                </p>
                                {v.treatment && (
                                  <p>
                                    <span
                                      className="text-muted-foreground font-medium"
                                      style={medDialogCustom.getLabelStyle()}
                                    >
                                      العلاج:{" "}
                                    </span>
                                    <span
                                      className="text-foreground"
                                      style={medDialogCustom.getValueStyle()}
                                    >
                                      {v.treatment}
                                    </span>
                                  </p>
                                )}
                                {!v.treatment && v.clinic === "خارجية" && (
                                  <p className="text-[11px] text-amber-500 font-medium">
                                    ⏳ معلق - بدون نتيجة
                                  </p>
                                )}
                              </div>
                              {v.notes && (
                                <p className="text-[11px] text-muted-foreground border-t border-border/30 pt-1">
                                  📝 {v.notes}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  {soldierDismissals.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="text-sm font-bold text-foreground flex items-center gap-2">
                        <ShieldAlert className="w-4 h-4 text-primary" />
                        لجان الرفت ({soldierDismissals.length})
                      </h4>
                      <div
                        className="grid gap-2.5"
                        style={medDialogCustom.getGridStyle()}
                      >
                        {soldierDismissals.map((d) => (
                          <div
                            key={d.id}
                            className="bg-muted/30 border border-border/50 rounded-xl p-3 space-y-1.5"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] text-muted-foreground">
                                موعد: {d.scheduledDate}
                              </span>
                              {(!d.result || d.result === "pending") && (
                                <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20 font-medium">
                                  معلق
                                </span>
                              )}
                              {d.result === "غير لائق" && (
                                <span className="text-[11px] px-2 py-0.5 rounded-full bg-destructive/10 text-destructive border border-destructive/20 font-medium">
                                  غير لائق
                                </span>
                              )}
                              {d.result === "لائق" && (
                                <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 font-medium">
                                  لائق
                                </span>
                              )}
                              {d.result &&
                                d.result !== "pending" &&
                                d.result !== "غير لائق" &&
                                d.result !== "لائق" && (
                                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-muted text-foreground border border-border font-medium">
                                    {d.result}
                                  </span>
                                )}
                            </div>
                            <div className="space-y-0.5">
                              <p>
                                <span
                                  className="text-muted-foreground font-medium"
                                  style={medDialogCustom.getLabelStyle()}
                                >
                                  السبب:{" "}
                                </span>
                                <span
                                  className="text-foreground"
                                  style={medDialogCustom.getValueStyle()}
                                >
                                  {d.reason}
                                </span>
                              </p>
                            </div>
                            {d.notes && (
                              <p className="text-[11px] text-muted-foreground border-t border-border/30 pt-1">
                                📝 {d.notes}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Leader;
