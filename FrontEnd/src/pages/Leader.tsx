import React, { useState, useMemo, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import LeaderDashboard from "@/components/leader/LeaderDashboard";
import LeaderDialogs from "@/components/leader/LeaderDialogs";
import LeaderFitnessTab from "@/components/leader/LeaderFitnessTab";
import LeaderHeader from "@/components/leader/LeaderHeader";
import LeaderLiteracyTab from "@/components/leader/LeaderLiteracyTab";
import LeaderMedicalTab from "@/components/leader/LeaderMedicalTab";
import LeaderPunishmentsTab from "@/components/leader/LeaderPunishmentsTab";
import LeaderReportsTab from "@/components/leader/LeaderReportsTab";
import LeaderResourcesTab from "@/components/leader/LeaderResourcesTab";
import LeaderSecurityTab from "@/components/leader/LeaderSecurityTab";
import LeaderShootingTab from "@/components/leader/LeaderShootingTab";
import LeaderSidebar from "@/components/leader/LeaderSidebar";
import LeaderSocialTab from "@/components/leader/LeaderSocialTab";
import LeaderStatsChartsTab from "@/components/leader/LeaderStatsChartsTab";
import LeaderStatsNumbersTab from "@/components/leader/LeaderStatsNumbersTab";
import LeaderSoldiersTab from "@/components/leader/LeaderSoldiersTab";
import { LEADER_SIDEBAR_TABS as SIDEBAR_TABS } from "@/components/leader/leader.constants";
import type { LeaderTabId as TabId } from "@/components/leader/leader.types";
import { Pencil, Check } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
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
import { soldiersService } from "@/services/Personnel/SoldiersService";
import {
  socialService,
  type LeaderSocialRecordApi,
  type LeaderSocialRecordsResponse,
} from "@/services/Social/SocialService";
import {
  fitnessSoldersService,
  type FitnessTest as FitnessServiceTest,
  type FitnessSoldiersSummaryResponse,
} from "@/services/Fitness/FitnessSoldersService";
import { governorateToApi } from "@/components/personnel/personnel.utils";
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

const SUPABASE_IN_FILTER_CHUNK_SIZE = 100;

const chunkIds = <T,>(ids: T[]) => {
  const chunks: T[][] = [];
  for (let i = 0; i < ids.length; i += SUPABASE_IN_FILTER_CHUNK_SIZE) {
    chunks.push(ids.slice(i, i + SUPABASE_IN_FILTER_CHUNK_SIZE));
  }
  return chunks;
};

const isUuid = (id: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);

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
            itemTotals: sub.itemTotals,
            bathroomItemTotals: sub.bathroomItemTotals,
          }}
        />
      </button>
      {open && (
        <div className="mt-2 flex flex-col gap-2">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 mr-8">
            {sub.barracks.map((b: any) => {
              const hasItemDamage = (b.items || []).some(
                (item: any) => Number(item.brokenCount || 0) > 0,
              );
              const hasDamage = b.brokenBeds > 0 || b.brokenLockers > 0 || hasItemDamage;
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
                    {b.items?.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 text-sm">
                        {b.items.map((item: any) => {
                          const totalCount = item.totalCount ?? Number(item.workingCount || 0) + Number(item.brokenCount || 0);
                          return (
                            <div
                              key={`${b.id}-${item.name}`}
                              className="rounded-xl border border-border/60 bg-muted/30 px-3 py-2 text-center"
                            >
                              <p className="text-xs text-muted-foreground mb-2">{item.name}</p>
                              <div className="grid grid-cols-3 gap-2 text-xs">
                                <div>
                                  <p className="text-muted-foreground">إجمالي</p>
                                  <p className="font-bold text-foreground">{totalCount}</p>
                                </div>
                                <div>
                                  <p className="text-muted-foreground">صالح</p>
                                  <p className="font-bold text-emerald-500">{item.workingCount}</p>
                                </div>
                                <div>
                                  <p className="text-muted-foreground">عاطل</p>
                                  <p className="font-bold text-destructive">{item.brokenCount}</p>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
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
                    {bath.items?.length > 0 && (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 pt-2 text-sm">
                        {bath.items.map((item: any) => {
                          const totalCount = item.totalCount ?? Number(item.workingCount || 0) + Number(item.brokenCount || 0);
                          return (
                            <div
                              key={`${bath.id}-${item.name}`}
                              className="rounded-xl border border-border/60 bg-muted/30 px-3 py-2 text-center"
                            >
                              <p className="text-xs text-muted-foreground mb-2">{item.name}</p>
                              <div className="grid grid-cols-3 gap-2 text-xs">
                                <div>
                                  <p className="text-muted-foreground">إجمالي</p>
                                  <p className="font-bold text-foreground">{totalCount}</p>
                                </div>
                                <div>
                                  <p className="text-muted-foreground">صالح</p>
                                  <p className="font-bold text-emerald-500">{item.workingCount}</p>
                                </div>
                                <div>
                                  <p className="text-muted-foreground">عاطل</p>
                                  <p className="font-bold text-destructive">{item.brokenCount}</p>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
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
            itemTotals: unit.itemTotals,
            bathroomItemTotals: unit.bathroomItemTotals,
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
  const soldierIdList = useMemo(() => soldiers.map((s) => s.id), [soldiers]);

  useEffect(() => {
    (async () => {
      const itemsPromise = supabase
        .from("supply_items")
        .select("*")
        .order("sort_order");
      const supabaseSoldierIds = soldierIdList.filter(isUuid);
      const distributionsPromise =
        supabaseSoldierIds.length > 0
          ? Promise.all(
              chunkIds(supabaseSoldierIds).map((ids) =>
                supabase
                  .from("supply_distributions")
                  .select("*")
                  .in("soldier_id", ids),
              ),
            ).then((responses) => ({
              data: responses.flatMap((response) => response.data || []),
            }))
          : Promise.resolve({ data: [] });
      const [{ data: items }, { data: dists }] = await Promise.all([
        itemsPromise,
        distributionsPromise,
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
  }, [soldierIdList]);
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
  const [leaderSoldiersPageRows, setLeaderSoldiersPageRows] = useState<Soldier[]>([]);
  const [leaderSoldiersTotal, setLeaderSoldiersTotal] = useState(0);
  const [leaderSoldiersLoading, setLeaderSoldiersLoading] = useState(false);
  const [leaderFitnessSummary, setLeaderFitnessSummary] = useState<FitnessSoldiersSummaryResponse | null>(null);
  const [leaderFitnessLoading, setLeaderFitnessLoading] = useState(false);
  const [leaderFitnessError, setLeaderFitnessError] = useState<string | null>(null);
  const [leaderFitnessDetailTests, setLeaderFitnessDetailTests] = useState<FitnessServiceTest[]>([]);
  const [leaderFitnessDetailLoading, setLeaderFitnessDetailLoading] = useState(false);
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
  const [leaderSocialRows, setLeaderSocialRows] = useState<LeaderSocialRecordApi[]>([]);
  const [leaderSocialMeta, setLeaderSocialMeta] = useState<LeaderSocialRecordsResponse["meta"] | null>(null);
  const [leaderSocialSummary, setLeaderSocialSummary] = useState<LeaderSocialRecordsResponse["summary"] | null>(null);
  const [leaderSocialLoading, setLeaderSocialLoading] = useState(false);
  const [leaderSocialError, setLeaderSocialError] = useState<string | null>(null);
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

  useEffect(() => {
    if (tab !== "social") return;

    let cancelled = false;
    const timeoutId = window.setTimeout(async () => {
      setLeaderSocialLoading(true);
      setLeaderSocialError(null);
      try {
        const response = await socialService.getLeaderRecords({
          page: socialPage,
          limit: socialPageSize,
          phaseId: selectedPhaseId || undefined,
          unitId: socialFilterUnit || undefined,
          socialStatusTypeId: socialFilterStatus || undefined,
          search: socialSearchQuery.trim() || undefined,
        });

        if (!cancelled) {
          setLeaderSocialRows(response.data);
          setLeaderSocialMeta(response.meta);
          setLeaderSocialSummary(response.summary);
        }
      } catch (error) {
        if (!cancelled) {
          setLeaderSocialRows([]);
          setLeaderSocialMeta(null);
          setLeaderSocialSummary(null);
          setLeaderSocialError(
            error instanceof Error ? error.message : "فشل تحميل سجلات الحالة الاجتماعية",
          );
        }
      } finally {
        if (!cancelled) setLeaderSocialLoading(false);
      }
    }, 200);

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
    };
  }, [
    selectedPhaseId,
    socialFilterStatus,
    socialFilterUnit,
    socialPage,
    socialPageSize,
    socialSearchQuery,
    tab,
  ]);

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
  const [fitFilterTestedStatus, setFitFilterTestedStatus] = useState<"" | "tested" | "untested">("");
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
  const getUnitName = (id: string | number) =>
    units.find((u) => String(u.id) === String(id))?.name || "—";
  const getSubUnitName = (unitId: string, subId?: string) => {
    if (!subId) return "—";
    return (
      units.find((u) => String(u.id) === String(unitId))?.subUnits.find((s) => String(s.id) === String(subId))
        ?.name || "—"
    );
  };
  const getBarracksName = (id?: string | number) =>
    id ? barracks.find((b) => String(b.id) === String(id))?.name || "—" : "—";
  const getPhaseName = (id: string) => {
    const p = phases.find((p) => p.id === id);
    return p ? `${p.name} ${p.year}` : "—";
  };
  const getAttName = (id: number | null | undefined) =>
    id != null
      ? attendanceTypes.find((t) => t.id === String(id))?.name || ""
      : "";
  const getAttColor = (id: number | null | undefined) =>
    id != null
      ? attendanceTypes.find((t) => t.id === String(id))?.color || "#6b7280"
      : "#6b7280";
  const namedValue = (value: any) =>
    typeof value === "string" ? value : value?.name || "";

  const uniqueWeapons = useMemo(
    () => [...new Set(soldiers.map((s) => namedValue(s.weapon)).filter(Boolean))],
    [soldiers],
  );
  const uniqueSpecs = useMemo(
    () => [...new Set(soldiers.map((s) => namedValue(s.specialization)).filter(Boolean))],
    [soldiers],
  );

  // Filtered soldiers (shared - used by all tabs)
  const filtered = useMemo(() => {
    return soldiers.filter((s) => {
      if (filterPhase && String(s.phaseId) !== String(filterPhase)) return false;
      if (selectedPhaseId && !filterPhase && String(s.phaseId) !== String(selectedPhaseId))
        return false;
      if (filterUnit && String(s.unitId) !== String(filterUnit)) return false;
      if (filterSubUnit && String(s.subUnitId) !== String(filterSubUnit)) return false;
      if (
        filterAttendance &&
        String(s.attendanceTypeId) !== filterAttendance &&
        s.secondaryAttendance !==
          (attendanceTypes.find((t) => t.id === filterAttendance)?.name || "")
      )
        return false;
      if (filterWeapon && namedValue(s.weapon) !== filterWeapon) return false;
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
      if (filterSpecialization && namedValue(s.specialization) !== filterSpecialization)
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
      if (filterBarracks && String(s.barracksId) !== String(filterBarracks)) return false;
      if (filterQualification && namedValue(s.specialization) !== filterQualification)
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

  useEffect(() => {
    const phaseId = filterPhase || selectedPhaseId;
    if (tab !== "soldiers" || !phaseId) {
      setLeaderSoldiersPageRows([]);
      setLeaderSoldiersTotal(0);
      return;
    }

    let cancelled = false;
    const loadLeaderSoldiersPage = async () => {
      setLeaderSoldiersLoading(true);
      try {
        const result = await soldiersService.getSoldiers({
          page,
          limit: pageSize,
          phaseId: String(phaseId),
          search: search.trim() || undefined,
          unitId: filterUnit || undefined,
          barracksId: filterBarracks || undefined,
          governorate: governorateToApi(filterGov) || undefined,
          religion: filterReligion || undefined,
          maritalStatus: filterMarital || undefined,
          attendanceTypeId: filterAttendance ? Number(filterAttendance) : undefined,
          subAttendanceTypeId: filterSecondaryAtt ? Number(filterSecondaryAtt) : undefined,
          qualification: filterQualification || filterSpecialization || undefined,
          weapon: filterWeapon || undefined,
          sortBy: "createdAt",
          sortOrder: "desc",
        });
        if (!cancelled) {
          setLeaderSoldiersPageRows(result.data as Soldier[]);
          setLeaderSoldiersTotal(result.meta.total);
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Failed to load leader soldiers page:", error);
          setLeaderSoldiersPageRows([]);
          setLeaderSoldiersTotal(0);
        }
      } finally {
        if (!cancelled) setLeaderSoldiersLoading(false);
      }
    };

    loadLeaderSoldiersPage();

    return () => {
      cancelled = true;
    };
  }, [
    tab,
    page,
    pageSize,
    filterPhase,
    selectedPhaseId,
    search,
    filterUnit,
    filterBarracks,
    filterGov,
    filterReligion,
    filterMarital,
    filterAttendance,
    filterSecondaryAtt,
    filterQualification,
    filterSpecialization,
    filterWeapon,
  ]);

  useEffect(() => {
    const phaseId = filterPhase || selectedPhaseId;
    if (tab !== "fitness" || !phaseId) {
      setLeaderFitnessSummary(null);
      setLeaderFitnessError(null);
      setLeaderFitnessLoading(false);
      return;
    }

    if (fitFilterMinPct && fitFilterMaxPct && Number(fitFilterMinPct) > Number(fitFilterMaxPct)) {
      setLeaderFitnessSummary(null);
      setLeaderFitnessError("نسبة البداية لا يمكن أن تكون أكبر من نسبة النهاية");
      setLeaderFitnessLoading(false);
      return;
    }

    let cancelled = false;
    const loadLeaderFitnessSummary = async () => {
      setLeaderFitnessLoading(true);
      setLeaderFitnessError(null);
      try {
        const result = await fitnessSoldersService.getSoldiersSummary({
          phaseId: String(phaseId),
          page: fitPage,
          limit: fitPageSize,
          search: fitSearchQuery.trim() || undefined,
          unitId: fitFilterUnit || undefined,
          level: (fitFilterLevel || undefined) as "أ" | "ب" | "ج" | undefined,
          testedStatus: fitFilterTestedStatus || undefined,
          minPercent: fitFilterMinPct ? Number(fitFilterMinPct) : undefined,
          maxPercent: fitFilterMaxPct ? Number(fitFilterMaxPct) : undefined,
        });
        if (!cancelled) setLeaderFitnessSummary(result);
      } catch (error) {
        if (!cancelled) {
          console.error("Failed to load leader fitness summary:", error);
          setLeaderFitnessSummary(null);
          setLeaderFitnessError(error instanceof Error ? error.message : "فشل تحميل بيانات اللياقة");
        }
      } finally {
        if (!cancelled) setLeaderFitnessLoading(false);
      }
    };

    loadLeaderFitnessSummary();

    return () => {
      cancelled = true;
    };
  }, [
    tab,
    filterPhase,
    selectedPhaseId,
    fitPage,
    fitPageSize,
    fitSearchQuery,
    fitFilterUnit,
    fitFilterLevel,
    fitFilterTestedStatus,
    fitFilterMinPct,
    fitFilterMaxPct,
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
    const present = filtered.filter(
      (s) => getAttName(s.attendanceTypeId) === "حاضر",
    ).length;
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
      (s) => {
        const transferUnitName = typeof s.transferUnit === "string"
          ? s.transferUnit
          : s.transferUnit?.name;
        return Boolean(transferUnitName?.trim());
      },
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
      const att = getAttName(s.attendanceTypeId) || "بدون";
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
    ensureKeys(byReligion, ["مسلم", "مسيحى"]);
    ensureKeys(byMarital, ["أعزب", "متزوج", "أخرى"]);
    ensureKeys(byEconomic, ["مرتفع", "متوسط", "منخفض"]);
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
    if (filterAttendance)
      addCol("التمام الرئيسي", (s) => getAttName(s.attendanceTypeId) || "-");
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

  const openLeaderFitnessDetail = async (soldier: Soldier) => {
    setFitDetailSoldier(soldier);
    setLeaderFitnessDetailLoading(true);
    setLeaderFitnessDetailTests([]);

    try {
      const response = await fitnessSoldersService.getFitnessTests({ soldierId: soldier.id });
      setLeaderFitnessDetailTests(response.data);
    } catch (error) {
      console.error("Failed to load leader fitness detail:", error);
      setLeaderFitnessDetailTests([]);
    } finally {
      setLeaderFitnessDetailLoading(false);
    }
  };

  const loadLeaderSocialExportRows = async () => {
    const response = await socialService.getLeaderRecords({
      page: 1,
      limit: 500,
      phaseId: selectedPhaseId || undefined,
      unitId: socialFilterUnit || undefined,
      socialStatusTypeId: socialFilterStatus || undefined,
      search: socialSearchQuery.trim() || undefined,
    });

    return response.data;
  };

  const openLeaderSocialProfile = async (soldierId: string | number) => {
    const existingSoldier = soldiers.find((s) => String(s.id) === String(soldierId));
    if (existingSoldier) {
      setProfileSoldier(existingSoldier);
      return;
    }

    try {
      const soldier = await soldiersService.getSoldierById(String(soldierId));
      setProfileSoldier(soldier as unknown as Soldier);
    } catch (error) {
      console.error("Failed to load soldier profile:", error);
    }
  };

  // ─── RENDER ───
  const leaderTabContext = {
    HeaderIcon,
    activeFiltersCount,
    attendanceTypes,
    barracks,
    bathrooms,
    bloodDonations,
    clearFilters,
    clearSoldiersExtraFilters,
    customItems,
    detailCardsCustom,
    dismissals,
    exportExcel,
    exportSoldiersWord,
    exportWord,
    filterAttendance,
    filterBarracks,
    filterEconomic,
    filterFitLevel,
    filterGov,
    filterLiteracy,
    filterMarital,
    filterMaxPct,
    filterMedical,
    filterMinPct,
    filterPhase,
    filterQualification,
    filterReligion,
    filterSecondaryAtt,
    filterSecurity,
    filterShootGrade,
    filterSocialStatus,
    filterSpecialization,
    filterSubUnit,
    filterUnit,
    filterWeapon,
    filtered,
    fitCustom,
    fitDetailSoldier,
    fitFilterLevel,
    fitFilterMaxPct,
    fitFilterMinPct,
    fitFilterTestedStatus,
    fitFilterUnit,
    fitPage,
    fitPageCustom,
    fitPageSize,
    fitSearchQuery,
    fitnessTests,
    getAttName,
    getBarracksName,
    getPhaseName,
    getSecurityRecord,
    getSoldierProfile,
    getSubUnitName,
    getUnitName,
    headerLabel,
    litCourses,
    litCustom,
    litDetailSoldierId,
    litEnrollments,
    litFilterCourse,
    litFilterLevel,
    litFilterUnit,
    litPage,
    litPageCustom,
    litPageSize,
    litProgress,
    litSearchQuery,
    leaderSoldiersLoading,
    leaderSoldiersPageRows,
    leaderSoldiersTotal,
    leaderFitnessError,
    leaderFitnessDetailLoading,
    leaderFitnessDetailTests,
    leaderFitnessLoading,
    leaderFitnessSummary,
    leaderSocialError,
    leaderSocialLoading,
    leaderSocialMeta,
    leaderSocialRows,
    leaderSocialSummary,
    loadLeaderSocialExportRows,
    medCustom,
    medDialogCustom,
    medFilterClinic,
    medFilterUnit,
    medHistorySoldier,
    medPage,
    medPageCustom,
    medPageSize,
    medResultFilter,
    medSearchQuery,
    page,
    pageSize,
    personalFileSoldier,
    openLeaderFitnessDetail,
    openLeaderSocialProfile,
    phases,
    profileCustom,
    profileSoldier,
    punishCustom,
    punishPage,
    punishPageCustom,
    punishPageSize,
    punishSearchQuery,
    punishmentRecords,
    ResourceUnitNode,
    search,
    secCustom,
    secFilterStatus,
    secFilterUnit,
    secPage,
    secPageCustom,
    secPageSize,
    secSearchQuery,
    securityRecords,
    serumRecords,
    selectClass,
    selectedPhaseId,
    setFilterAttendance,
    setFilterBarracks,
    setFilterEconomic,
    setFilterFitLevel,
    setFilterGov,
    setFilterLiteracy,
    setFilterMarital,
    setFilterMaxPct,
    setFilterMedical,
    setFilterMinPct,
    setFilterQualification,
    setFilterReligion,
    setFilterSecondaryAtt,
    setFilterSecurity,
    setFilterShootGrade,
    setFilterSocialStatus,
    setFilterSpecialization,
    setFilterSubUnit,
    setFilterUnit,
    setFilterWeapon,
    setFitDetailSoldier,
    setFitFilterLevel,
    setFitFilterMaxPct,
    setFitFilterMinPct,
    setFitFilterTestedStatus,
    setFitFilterUnit,
    setFitPage,
    setFitPageSize,
    setFitSearchQuery,
    setLitDetailSoldierId,
    setLitFilterCourse,
    setLitFilterLevel,
    setLitFilterUnit,
    setLitPage,
    setLitPageSize,
    setLitSearchQuery,
    setMedFilterClinic,
    setMedFilterUnit,
    setMedHistorySoldier,
    setMedPage,
    setMedPageSize,
    setMedResultFilter,
    setMedSearchQuery,
    setPage,
    setPageSize,
    setPersonalFileSoldier,
    setProfileSoldier,
    setPunishPage,
    setPunishPageSize,
    setPunishSearchQuery,
    setSearch,
    setSecFilterStatus,
    setSecFilterUnit,
    setSecPage,
    setSecPageSize,
    setSecSearchQuery,
    setSelectedPhaseId,
    setShootDetailSoldier,
    setShootFilterGrade,
    setShootFilterType,
    setShootFilterUnit,
    setShootPage,
    setShootPageSize,
    setShootSearchQuery,
    setShowSoldiersFilters,
    setSocialDetailRec,
    setSocialFilterStatus,
    setSocialFilterUnit,
    setSocialPage,
    setSocialPageSize,
    setSocialSearchQuery,
    setSoldiersFiltersOrder,
    setStatsEditMode,
    setTab,
    shootCustom,
    shootDetailSoldier,
    shootFilterGrade,
    shootFilterType,
    shootFilterUnit,
    shootPage,
    shootPageCustom,
    shootPageSize,
    shootSearchQuery,
    shootingTests,
    shootingTypes,
    showSoldiersFilters,
    socialDetailRec,
    socialFilterStatus,
    socialFilterUnit,
    socialPage,
    socialPageSize,
    socialRecords,
    socialSearchQuery,
    socialTypes,
    soldiers,
    soldiersCustom,
    soldiersExtraFiltersCount,
    soldiersFiltered,
    soldiersFiltersOrder,
    soldiersPageCustom,
    statsEditMode,
    subUnitsForUnit,
    supplyDistributions,
    supplyItems,
    tab,
    uniqueSpecs,
    uniqueWeapons,
    units,
    visits
  };

  return (
    <div className="h-screen bg-background flex overflow-hidden" dir="rtl">
      <LeaderSidebar
        tab={tab}
        setTab={setTab}
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
        onHome={() => navigate("/")}
        onLogout={handleLogout}
      />

      {/* ═══ MAIN ═══ */}
      <main className="flex-1 h-screen flex flex-col min-w-0 overflow-hidden">
        <LeaderHeader ctx={leaderTabContext} />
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

          {tab === "soldiers" && <LeaderSoldiersTab ctx={leaderTabContext} />}

          {tab === "security" && <LeaderSecurityTab ctx={leaderTabContext} />}

          {tab === "medical" && <LeaderMedicalTab ctx={leaderTabContext} />}

          {tab === "fitness" && <LeaderFitnessTab ctx={leaderTabContext} />}

          {tab === "shooting" && <LeaderShootingTab ctx={leaderTabContext} />}

          {tab === "punishments" && <LeaderPunishmentsTab ctx={leaderTabContext} />}

          {/* ═══════ STATS NUMBERS ═══════ */}
          {tab === "stats-numbers" && (
            <LeaderStatsNumbersTab
              phases={phases}
              filterPhase={filterPhase}
              selectedPhaseId={selectedPhaseId}
              filtered={filtered}
              attendanceTypes={attendanceTypes}
              getAttName={getAttName}
              fitnessTests={fitnessTests}
              securityRecords={securityRecords}
              units={units}
              shootingTests={shootingTests}
              shootingTypes={shootingTypes}
              visits={visits}
              dismissals={dismissals}
              barracks={barracks}
              bathrooms={bathrooms}
              customItems={customItems}
              litEnrollments={litEnrollments}
              punishmentRecords={punishmentRecords}
              socialTypes={socialTypes}
              socialRecords={socialRecords}
              statsEditMode={statsEditMode}
            />
          )}

          {tab === "stats-charts" && (
            <LeaderStatsChartsTab
              filtered={filtered}
              phases={phases}
              filterPhase={filterPhase}
              selectedPhaseId={selectedPhaseId}
              attendanceTypes={attendanceTypes}
              getAttName={getAttName}
              fitnessTests={fitnessTests}
              securityRecords={securityRecords}
              visits={visits}
              punishmentRecords={punishmentRecords}
              litEnrollments={litEnrollments}
              units={units}
              shootingTests={shootingTests}
              barracks={barracks}
              statsData={statsData}
            />
          )}

          {/* ═══════ REPORTS ═══════ */}
          {tab === "reports" && (
            <LeaderReportsTab
              filtered={filtered}
              visits={visits}
              fitnessTests={fitnessTests}
              shootingTests={shootingTests}
              shootingTypes={shootingTypes}
              securityRecords={securityRecords}
              punishmentRecords={punishmentRecords}
              getUnitName={getUnitName}
              getSubUnitName={getSubUnitName}
              getBarracksName={getBarracksName}
              getAttName={getAttName}
              getPhaseName={getPhaseName}
              exportExcel={exportExcel}
              exportWord={exportWord}
            />
          )}
          {tab === "literacy" && <LeaderLiteracyTab ctx={leaderTabContext} />}

          {tab === "social" && <LeaderSocialTab ctx={leaderTabContext} />}

          {tab === "resources" && <LeaderResourcesTab ctx={leaderTabContext} />}

          {tab === "settings" && <SettingsPanel />}
        </div>
      </main>

      <LeaderDialogs ctx={leaderTabContext} />
    </div>
  );
};

export default Leader;
