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
const LeaderLiteracyTab = ({ ctx }: LeaderTabProps) => {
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
                        <option value="">الوحدات</option>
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
                        <option value="">الدورات</option>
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
                        <option value="">المستويات</option>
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


    </>
  );
};

export default LeaderLiteracyTab;
