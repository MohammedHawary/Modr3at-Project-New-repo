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
import StatsComponent from "@/components/fitness/StatsComponent";
import { fitnessSoldersService, type FitnessSoldierSummaryStats } from "@/services/Fitness/FitnessSoldersService";
import PageCustomizationPanel from "@/components/leader/PageCustomizationPanel";
import TableCustomizationPanel from "@/components/leader/TableCustomizationPanel";
import MedDialogCustomizationPanel from "@/components/leader/MedDialogCustomizationPanel";
import DetailCardsCustomizationPanel from "@/components/leader/DetailCardsCustomizationPanel";
import ProfileCustomizationPanel from "@/components/leader/ProfileCustomizationPanel";

interface LeaderTabProps {
  ctx: any;
}
const LeaderFitnessTab = ({ ctx }: LeaderTabProps) => {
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
    fitFilterTestedStatus,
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
    leaderFitnessError,
    leaderFitnessLoading,
    leaderFitnessSummary,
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
    openLeaderFitnessDetail,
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

  const [showFitnessStatsDialog, setShowFitnessStatsDialog] = React.useState(false);
  const [fitnessStatsPopupData, setFitnessStatsPopupData] = React.useState<FitnessSoldierSummaryStats | null>(null);
  const [fitnessStatsPopupLoading, setFitnessStatsPopupLoading] = React.useState(false);
  const [fitnessStatsPopupError, setFitnessStatsPopupError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!showFitnessStatsDialog) return;

    let cancelled = false;

    const loadFitnessStats = async () => {
      setFitnessStatsPopupLoading(true);
      setFitnessStatsPopupError(null);

      try {
        const stats = await fitnessSoldersService.getStats({
          phaseId: selectedPhaseId || undefined,
          unitId: fitFilterUnit || undefined,
        });
        if (!cancelled) setFitnessStatsPopupData(stats);
      } catch (error) {
        if (!cancelled) {
          setFitnessStatsPopupData(null);
          setFitnessStatsPopupError(error instanceof Error ? error.message : "فشل تحميل إحصائيات اللياقة");
        }
      } finally {
        if (!cancelled) setFitnessStatsPopupLoading(false);
      }
    };

    void loadFitnessStats();

    return () => {
      cancelled = true;
    };
  }, [fitFilterUnit, selectedPhaseId, showFitnessStatsDialog]);

  return (
    <>
      {/* ═══════ FITNESS TAB ═══════ */}
      {tab === "fitness" &&
        (() => {
          const summaryRows = leaderFitnessSummary?.data ?? [];
          const summaryStats = leaderFitnessSummary?.stats ?? {
            totalSoldiers: 0,
            testedSoldiers: 0,
            untestedSoldiers: 0,
          };
          const filteredSoldiers = summaryRows.map((row) => ({
            soldier: {
              id: String(row.id),
              name: row.name,
              militaryNumber: row.militaryNumber,
              unitId: row.unit?.id ? String(row.unit.id) : "",
            },
            tests: [],
            lastTest: row.latestTestId
              ? {
                  pushUps: row.lastPushUps,
                  sitUps: row.lastSitUps,
                  pullUps: row.lastPullUps,
                  runTimeSeconds: row.lastRunTimeSeconds ?? 0,
                  runTimeFormatted: row.lastRunTimeFormatted,
                  overallPercent: row.overallPercent,
                }
              : null,
            level: row.level,
            totalTests: row.testsCount,
          }));

          const pagedSoldiers = filteredSoldiers;
          const strengthCount = summaryStats.totalSoldiers;
          const testedCount = summaryStats.testedSoldiers;
          const untestedCount = summaryStats.untestedSoldiers;
          const testedPercent =
            strengthCount > 0
              ? testedCount === strengthCount
                ? "100"
                : ((testedCount / strengthCount) * 100).toFixed(2).replace(/\.00$/, "")
              : "0";
          const exportRows = summaryRows.map((row, index) => ({
            م: String((fitPage - 1) * fitPageSize + index + 1),
            الاسم: row.name,
            "الرقم العسكري": row.militaryNumber,
            الوحدة: row.unit?.name ?? "",
            "عدد الاختبارات": String(row.testsCount),
            "آخر تاريخ": row.latestTestDateAr || row.latestTestDate || "",
            ضغط: String(row.lastPushUps ?? ""),
            بطن: String(row.lastSitUps ?? ""),
            عقلة: String(row.lastPullUps ?? ""),
            "جري معدل": "",
            "جري (ثانية)": row.lastRunTimeSeconds && row.lastRunTimeSeconds > 0 ? String(row.lastRunTimeSeconds) : "",
            "النسبة %": String(row.overallPercent ?? ""),
            المستوى: row.level ?? "",
          }));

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
              <div className="grid grid-cols-4 gap-4">
                {[
                  {
                    label: "القوة",
                    value: strengthCount,
                    icon: Users,
                    color: "text-foreground",
                  },
                  {
                    label: "اختبر",
                    value: testedCount,
                    icon: CheckCircle,
                    color: "text-emerald-600",
                    filterKey: "tested" as const,
                  },
                  {
                    label: "لم يختبر",
                    value: untestedCount,
                    icon: XCircle,
                    color: "text-destructive",
                    filterKey: "untested" as const,
                  },
                  {
                    label: "نسبة من اختبر",
                    value: `${testedPercent}%`,
                    icon: TrendingUp,
                    color: "text-primary",
                  },
                ].map((card, i) => {
                  const isFilterCard = "filterKey" in card;
                  const isActiveFilter = isFilterCard && fitFilterTestedStatus === card.filterKey;

                  return (
                    <div
                      key={i}
                      role={isFilterCard ? "button" : undefined}
                      tabIndex={isFilterCard ? 0 : undefined}
                      className={`relative overflow-hidden bg-card border rounded-2xl p-5 hover:border-primary/30 transition-all group ${isActiveFilter ? "border-primary ring-2 ring-primary/20" : "border-border"} ${isFilterCard ? "cursor-pointer" : ""}`}
                      style={fitPageCustom.getCardStyle()}
                      onClick={() => {
                        if (!isFilterCard) return;
                        setFitFilterTestedStatus(isActiveFilter ? "" : card.filterKey);
                        setFitPage(1);
                      }}
                      onKeyDown={(event) => {
                        if (!isFilterCard || (event.key !== "Enter" && event.key !== " ")) return;
                        event.preventDefault();
                        setFitFilterTestedStatus(isActiveFilter ? "" : card.filterKey);
                        setFitPage(1);
                      }}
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
                  );
                })}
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
                    <option value="">الوحدات</option>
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
                    <option value="">المستويات</option>
                    <option value="أ">مستوى أ (≥70%)</option>
                    <option value="ب">مستوى ب (50-69%)</option>
                    <option value="ج">مستوى ج (&lt;50%)</option>
                  </select>
                  <select
                    className={selectClass + " max-w-[150px]"}
                    value={fitFilterTestedStatus}
                    onChange={(e) => {
                      setFitFilterTestedStatus(e.target.value as "" | "tested" | "untested");
                      setFitPage(1);
                    }}
                  >
                    <option value="">حالة الاختبار</option>
                    <option value="tested">اختبر</option>
                    <option value="untested">لم يختبر</option>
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
                    <span className="text-xs text-muted-foreground">إلى</span>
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
                    fitFilterTestedStatus ||
                    fitFilterMinPct ||
                    fitFilterMaxPct ||
                    fitSearchQuery) && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setFitFilterUnit("");
                        setFitFilterLevel("");
                        setFitFilterTestedStatus("");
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
                      onClick={() => exportExcel(exportRows, "تقرير_اللياقة")}
                      className="gap-1.5 h-8"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Excel
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => exportWord(exportRows, "تقرير_اللياقة", "تقرير اللياقة")}
                      className="gap-1.5 h-8"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Word
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowFitnessStatsDialog(true)}
                      className="gap-1.5 h-8 px-3"
                      title="عرض إحصائيات اللياقة"
                    >
                      <Eye className="w-5 h-5 text-primary" />
                    </Button>
                  </div>
                </div>
              </div>

              <Dialog open={showFitnessStatsDialog} onOpenChange={setShowFitnessStatsDialog}>
                <DialogContent dir="rtl" className="max-w-[85vw] max-h-[80vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-primary">
                      <Eye className="w-5 h-5" />
                      عرض إحصائيات اللياقة
                    </DialogTitle>
                  </DialogHeader>
                  <StatsComponent
                    stats={fitnessStatsPopupData}
                    loading={fitnessStatsPopupLoading}
                    error={fitnessStatsPopupError}
                  />
                </DialogContent>
              </Dialog>

              {leaderFitnessLoading && (
                <div className="rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm text-primary">
                  جاري تحميل بيانات اللياقة...
                </div>
              )}

              {leaderFitnessError && (
                <div className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
                  {leaderFitnessError}
                </div>
              )}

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
                          { soldier: s, lastTest, level, totalTests, tests },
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
                              style={fitCustom.getColumnStyle("name", false)}
                            >
                              {s.name}
                            </td>
                            <td
                              className="px-4 py-3 font-mono text-xs text-muted-foreground"
                              style={fitCustom.getColumnStyle("milNum", false)}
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
                                    const value = lastTest.pushUps;
                                    const hl = value != null ? fitCustom.shouldHighlight("pushups", String(value)) : null;
                                    return hl ? (
                                      <span
                                        className={`inline-flex items-center justify-center px-2 py-0.5 border-2 ${hl.style === "circle" ? "rounded-full" : "rounded-md"}`}
                                        style={{
                                          borderColor: hl.color,
                                          backgroundColor: `${hl.color}20`,
                                        }}
                                      >
                                        {value}
                                      </span>
                                    ) : (
                                      value ?? "—"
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
                                    const value = lastTest.sitUps;
                                    const hl = value != null ? fitCustom.shouldHighlight("situps", String(value)) : null;
                                    return hl ? (
                                      <span
                                        className={`inline-flex items-center justify-center px-2 py-0.5 border-2 ${hl.style === "circle" ? "rounded-full" : "rounded-md"}`}
                                        style={{
                                          borderColor: hl.color,
                                          backgroundColor: `${hl.color}20`,
                                        }}
                                      >
                                        {value}
                                      </span>
                                    ) : (
                                      value ?? "—"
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
                                    const value = lastTest.pullUps;
                                    const hl = value != null ? fitCustom.shouldHighlight("pullups", String(value)) : null;
                                    return hl ? (
                                      <span
                                        className={`inline-flex items-center justify-center px-2 py-0.5 border-2 ${hl.style === "circle" ? "rounded-full" : "rounded-md"}`}
                                        style={{
                                          borderColor: hl.color,
                                          backgroundColor: `${hl.color}20`,
                                        }}
                                      >
                                        {value}
                                      </span>
                                    ) : (
                                      value ?? "—"
                                    );
                                  })()}
                                </td>
                                <td
                                  className="text-center px-3 py-3 font-medium text-foreground"
                                  style={fitCustom.getColumnStyle("run", false)}
                                >
                                  {lastTest.runTimeFormatted || "—"}
                                </td>
                                <td
                                  className="text-center px-3 py-3"
                                  style={fitCustom.getColumnStyle("pct", false)}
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
                                        const hl = fitCustom.shouldHighlight(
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
                                  style={fitCustom.getColumnStyle("run", false)}
                                >
                                  —
                                </td>
                                <td
                                  className="text-center px-3 py-3 text-xs text-muted-foreground"
                                  style={fitCustom.getColumnStyle("pct", false)}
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
                              style={fitCustom.getColumnStyle("count", false)}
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
                                onClick={() => openLeaderFitnessDetail(s)}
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
                  totalItems={leaderFitnessSummary?.meta.total ?? 0}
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
    </>
  );
};

export default LeaderFitnessTab;
