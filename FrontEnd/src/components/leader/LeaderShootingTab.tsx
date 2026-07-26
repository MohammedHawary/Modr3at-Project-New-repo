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
import {
  shootingService,
  type ShootingMeta,
  type ShootingStatistics,
  type ShootingSummarySoldier,
  type ShootingType,
} from "@/services/Shooting/ShootingService";

interface LeaderTabProps {
  ctx: any;
}
const LeaderShootingTab = ({ ctx }: LeaderTabProps) => {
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
    filtered: leaderFilteredSoldiers,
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
    shootFilterGrade,
    shootFilterType,
    shootFilterUnit,
    shootPage,
    shootPageCustom,
    shootPageSize,
    shootSearchQuery,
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

  const [apiShootingTypes, setApiShootingTypes] = React.useState<ShootingType[]>([]);
  const [apiShootingRows, setApiShootingRows] = React.useState<ShootingSummarySoldier[]>([]);
  const [shootingStats, setShootingStats] = React.useState<ShootingStatistics | null>(null);
  const [shootingMeta, setShootingMeta] = React.useState<ShootingMeta | null>(null);
  const [shootingLoading, setShootingLoading] = React.useState(false);
  const [shootingError, setShootingError] = React.useState("");
  const [shootFilterTestedStatus, setShootFilterTestedStatus] = React.useState<"" | "tested" | "untested">("");

  React.useEffect(() => {
    if (tab !== "shooting") return;

    let cancelled = false;
    const loadShootingTab = async () => {
      setShootingLoading(true);
      setShootingError("");
      try {
        const [summary, statsSummary, types] = await Promise.all([
          shootingService.getShootingSummary({
            phaseId: selectedPhaseId || undefined,
            unitId: shootFilterUnit || undefined,
            shootingTypeId: shootFilterType || undefined,
            grade: shootFilterGrade || undefined,
            testedStatus: shootFilterTestedStatus || "tested",
            search: shootSearchQuery.trim() || undefined,
            page: shootPage,
            limit: shootPageSize,
          }),
          shootingService.getShootingSummary({
            phaseId: selectedPhaseId || undefined,
            unitId: shootFilterUnit || undefined,
            shootingTypeId: shootFilterType || undefined,
            grade: shootFilterGrade || undefined,
            search: shootSearchQuery.trim() || undefined,
            page: 1,
            limit: 1,
          }),
          apiShootingTypes.length > 0
            ? Promise.resolve(apiShootingTypes)
            : shootingService.getShootingTypes(),
        ]);

        if (cancelled) return;
        setApiShootingRows(summary.data);
        setShootingStats(statsSummary.statistics);
        setShootingMeta(summary.meta);
        setApiShootingTypes(types);
      } catch (error) {
        if (cancelled) return;
        setApiShootingRows([]);
        setShootingStats(null);
        setShootingMeta(null);
        setShootingError(error instanceof Error ? error.message : "فشل تحميل نتائج الرماية");
      } finally {
        if (!cancelled) setShootingLoading(false);
      }
    };

    void loadShootingTab();
    return () => {
      cancelled = true;
    };
  }, [selectedPhaseId, shootFilterGrade, shootFilterTestedStatus, shootFilterType, shootFilterUnit, shootPage, shootPageSize, shootSearchQuery, tab]);

  return (
    <>
          {/* ═══════ SHOOTING TAB ═══════ */}
          {tab === "shooting" &&
            (() => {
              const shootingTypes = apiShootingTypes;
              const shootingTests = apiShootingRows.flatMap((row) =>
                row.shootingTests.map((test: any) => ({
                  ...test,
                  soldierId: String(row.soldierId),
                })),
              );
              const strengthCount = shootingStats?.totalSoldiers ?? 0;
              const testedCount = shootingStats?.testedSoldiers ?? 0;
              const untestedCount = Math.max(strengthCount - testedCount, 0);
              const testedPercent =
                strengthCount > 0
                  ? testedCount === strengthCount
                    ? "100"
                    : ((testedCount / strengthCount) * 100).toFixed(2).replace(/\.00$/, "")
                  : "0";

              const soldiersWithShoot = apiShootingRows
                .map((row) => {
                  const localSoldier = leaderFilteredSoldiers.find(
                    (soldier) => String(soldier.id) === String(row.soldierId),
                  );
                  const soldier = localSoldier || {
                    id: String(row.soldierId),
                    name: row.name,
                    militaryNumber: row.militaryNumber,
                    unitId: row.unitId,
                  };
                  const soldierTests = row.shootingTests.map((test: any) => ({
                    ...test,
                    soldierId: String(row.soldierId),
                  }));
                  const byType: Record<string, typeof soldierTests> = {};
                  soldierTests.forEach((t) => {
                    const shootingTypeId = String(t.shootingTypeId);
                    if (!byType[shootingTypeId]) byType[shootingTypeId] = [];
                    byType[shootingTypeId].push(t);
                  });
                  Object.values(byType).forEach((arr) =>
                    arr.sort((a, b) => a.date.localeCompare(b.date)),
                  );
                  return {
                    soldier,
                    testsByType: byType,
                    totalTests: row.totalTests,
                  };
                })
                .filter((x) =>
                  shootFilterTestedStatus === "untested" ? x.totalTests === 0 : x.totalTests > 0,
                );

              const filteredSoldiers = soldiersWithShoot;
              const pagedSoldiers = filteredSoldiers;

              const buildExportRows = () =>
                shootingTests.map((t, i) => {
                  const row = apiShootingRows.find(
                    (r) => String(r.soldierId) === String(t.soldierId),
                  );
                  const type = shootingTypes.find(
                    (st) => String(st.id) === String(t.shootingTypeId),
                  );
                  return {
                    م: String(i + 1),
                    الاسم: row?.name || "",
                    "الرقم العسكري": row?.militaryNumber || "",
                    النوع: type?.name || t.shootingTypeName || "",
                    التاريخ: t.date,
                    الدرجة: String(t.score),
                    التقييم: type ? getGrade(t.score, type) : t.grade || "",
                  };
                });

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
                      (st) => String(st.id) === String(shootFilterType),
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
                      const isActiveFilter = isFilterCard && shootFilterTestedStatus === card.filterKey;

                      return (
                        <div
                          key={i}
                          role={isFilterCard ? "button" : undefined}
                          tabIndex={isFilterCard ? 0 : undefined}
                          className={`relative overflow-hidden bg-card border rounded-2xl p-5 hover:border-primary/30 transition-all group ${isActiveFilter ? "border-primary ring-2 ring-primary/20" : "border-border"} ${isFilterCard ? "cursor-pointer" : ""}`}
                          style={shootPageCustom.getCardStyle()}
                          onClick={() => {
                            if (!isFilterCard) return;
                            setShootFilterTestedStatus(isActiveFilter ? "" : card.filterKey);
                            setShootPage(1);
                          }}
                          onKeyDown={(event) => {
                            if (!isFilterCard || (event.key !== "Enter" && event.key !== " ")) return;
                            event.preventDefault();
                            setShootFilterTestedStatus(isActiveFilter ? "" : card.filterKey);
                            setShootPage(1);
                          }}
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
                      );
                    })}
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
                        <option value="">الوحدات</option>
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
                        <option value="">أنواع الرماية</option>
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
                          <option value="">التقييمات</option>
                          {gradeOptions.map((g) => (
                            <option key={g} value={g}>
                              {g}
                            </option>
                          ))}
                        </select>
                      )}
                      <select
                        className={selectClass + " max-w-[150px]"}
                        value={shootFilterTestedStatus}
                        onChange={(e) => {
                          setShootFilterTestedStatus(e.target.value as "" | "tested" | "untested");
                          setShootPage(1);
                        }}
                      >
                        <option value="">حالة الاختبار</option>
                        <option value="tested">اختبر</option>
                        <option value="untested">لم يختبر</option>
                      </select>
                      {(shootFilterUnit ||
                        shootFilterType ||
                        shootFilterGrade ||
                        shootFilterTestedStatus ||
                        shootSearchQuery) && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setShootFilterUnit("");
                            setShootFilterType("");
                            setShootFilterGrade("");
                            setShootFilterTestedStatus("");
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
                            exportExcel(buildExportRows(), "تقرير_الرماية");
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
                            exportWord(buildExportRows(), "تقرير_الرماية", "تقرير الرماية");
                          }}
                          className="gap-1.5 h-8"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Word
                        </Button>
                      </div>
                   </div>
                 </div>

                  {shootingLoading && (
                    <div className="bg-card border border-border rounded-2xl p-8 text-center text-muted-foreground">
                      جاري تحميل نتائج الرماية...
                    </div>
                  )}
                  {!shootingLoading && shootingError && (
                    <div className="bg-card border border-destructive/30 rounded-2xl p-8 text-center text-destructive">
                      {shootingError}
                    </div>
                  )}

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
                                    const val =
                                      getAttName(s.attendanceTypeId) || "—";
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
                       totalItems={shootingMeta?.total ?? filteredSoldiers.length}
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


    </>
  );
};

export default LeaderShootingTab;
