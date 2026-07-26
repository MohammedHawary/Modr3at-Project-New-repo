import React from "react";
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
  Pencil,
  Check,
} from "lucide-react";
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
import TablePagination from "@/components/TablePagination";
import { getGrade } from "@/contexts/ShootingContext";
import PageCustomizationPanel from "@/components/leader/PageCustomizationPanel";
import TableCustomizationPanel from "@/components/leader/TableCustomizationPanel";
import MedDialogCustomizationPanel from "@/components/leader/MedDialogCustomizationPanel";
import DetailCardsCustomizationPanel from "@/components/leader/DetailCardsCustomizationPanel";
import ProfileCustomizationPanel from "@/components/leader/ProfileCustomizationPanel";

interface LeaderTabProps {
  ctx: any;
}
const LeaderResourcesTab = ({ ctx }: LeaderTabProps) => {
  const {
    activeDot,
    activeFiltersCount,
    align,
    allowDecimals,
    asChild,
    attendanceTypes,
    badge,
    barracks,
    bathrooms,
    bold,
    clearFilters,
    clearSoldiersExtraFilters,
    colSpan,
    config,
    contentStyle,
    currentPage,
    cursor,
    customItems,
    data,
    dataKey,
    detailCardsCustom,
    dir,
    disabled,
    dismissals,
    domain,
    dot,
    draggable,
    exportExcel,
    exportSoldiersWord,
    exportWord,
    fill,
    filterPhase,
    filtered,
    fitCustom,
    fitDetailSoldier,
    fitFilterLevel,
    fitFilterMaxPct,
    fitFilterMinPct,
    fitFilterUnit,
    fitPage,
    fitPageCustom,
    fitPageSize,
    fitPct,
    fitSearchQuery,
    fitnessTests,
    formatter,
    getAttName,
    getBarracksName,
    getPhaseName,
    getSecurityRecord,
    getSoldierProfile,
    getSubUnitName,
    getUnitName,
    h1,
    h2,
    h3,
    h4,
    header,
    headerLabel,
    height,
    isHighlighted,
    key,
    keyof,
    labelFormatter,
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
    lt,
    margin,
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
    mono,
    moveField,
    name,
    onChange,
    onDragOver,
    onDragStart,
    onDrop,
    onMouseEnter,
    onMouseLeave,
    onOpenChange,
    onPageChange,
    onPageSizeChange,
    open,
    option,
    p,
    page,
    pageSize,
    personalFileSoldier,
    placeholder,
    pointer,
    profileCustom,
    punishCustom,
    punishPage,
    punishPageCustom,
    punishPageSize,
    punishSearchQuery,
    punishmentRecords,
    radius,
    ResourceUnitNode,
    reset,
    resetAll,
    scale,
    search,
    secCustom,
    secFilterStatus,
    secFilterUnit,
    secPage,
    secPageCustom,
    secPageSize,
    secSearchQuery,
    secStatus,
    securityRecords,
    select,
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
    shootFilterType,
    shootFilterUnit,
    shootPage,
    shootPageCustom,
    shootPageSize,
    shootSearchQuery,
    shootingTests,
    shootingTypes,
    showSoldiersFilters,
    size,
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
    soldiersFiltersOrder,
    soldiersPageCustom,
    span,
    statusConfig,
    stroke,
    strokeDasharray,
    strokeWidth,
    strong,
    style,
    subUnitsForUnit,
    supplyDistributions,
    supplyItems,
    tab,
    table,
    tbody,
    td,
    th,
    thead,
    tick,
    tickFormatter,
    ticks,
    title,
    toggleHighlight,
    totalItems,
    tr,
    uniqueSpecs,
    uniqueWeapons,
    units,
    update,
    updateColumn,
    updateGlobal,
    variant,
    visits,
    width,
    wrapperStyle,
  } = ctx;

  return (
    <>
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
              const aggBarracksItems = (bs: any[]) => {
                const itemMap: Record<string, { name: string; working: number; broken: number }> = {};
                bs.forEach((barracksItem) => {
                  (barracksItem.items || []).forEach((item: any) => {
                    if (!itemMap[item.name]) itemMap[item.name] = { name: item.name, working: 0, broken: 0 };
                    itemMap[item.name].working += Number(item.workingCount || 0);
                    itemMap[item.name].broken += Number(item.brokenCount || 0);
                  });
                });
                return Object.values(itemMap);
              };
              const aggBathroomItems = (bs: any[]) => {
                const itemMap: Record<string, { name: string; working: number; broken: number }> = {};
                bs.forEach((bathroomItem) => {
                  (bathroomItem.items || []).forEach((item: any) => {
                    if (!itemMap[item.name]) itemMap[item.name] = { name: item.name, working: 0, broken: 0 };
                    itemMap[item.name].working += Number(item.workingCount || 0);
                    itemMap[item.name].broken += Number(item.brokenCount || 0);
                  });
                });
                return Object.values(itemMap);
              };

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
                  const itemTotals = aggBarracksItems(subBarracks);
                  const bathroomItemTotals = aggBathroomItems(subBathrooms);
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
                    itemTotals,
                    bathroomItemTotals,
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
                  itemTotals: aggBarracksItems(subs.flatMap((s: any) => s.barracks)),
                  bathroomItemTotals: aggBathroomItems(subs.flatMap((s: any) => s.bathrooms)),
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
                itemTotals: aggBarracksItems(resourceTree.flatMap((u: any) => u.subs.flatMap((s: any) => s.barracks))),
                bathroomItemTotals: aggBathroomItems(resourceTree.flatMap((u: any) => u.subs.flatMap((s: any) => s.bathrooms))),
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
                  itemTotals?: { name: string; working: number; broken: number }[];
                  bathroomItemTotals?: { name: string; working: number; broken: number }[];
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
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-2">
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
                    {extra?.itemTotals?.map((item) => (
                      <MiniStat
                        key={item.name}
                        icon={Warehouse}
                        label={item.name}
                        total={item.working + item.broken}
                        broken={item.broken}
                      />
                    ))}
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
                    {extra?.bathroomItemTotals?.map((item) => (
                      <MiniStat
                        key={`bathroom-${item.name}`}
                        icon={ShowerHead}
                        label={`حمام - ${item.name}`}
                        total={item.working + item.broken}
                        broken={item.broken}
                      />
                    ))}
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


    </>
  );
};

export default LeaderResourcesTab;
