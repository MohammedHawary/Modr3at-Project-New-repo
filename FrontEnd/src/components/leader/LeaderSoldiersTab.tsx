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
import { EGYPTIAN_GOVERNORATES } from "@/contexts/SoldiersContext";
import PageCustomizationPanel from "@/components/leader/PageCustomizationPanel";
import TableCustomizationPanel from "@/components/leader/TableCustomizationPanel";
import MedDialogCustomizationPanel from "@/components/leader/MedDialogCustomizationPanel";
import DetailCardsCustomizationPanel from "@/components/leader/DetailCardsCustomizationPanel";
import ProfileCustomizationPanel from "@/components/leader/ProfileCustomizationPanel";
import { LEADER_SIDEBAR_TABS as SIDEBAR_TABS } from "@/components/leader/leader.constants";
import type { LeaderTabId as TabId } from "@/components/leader/leader.types";

interface LeaderTabProps {
  ctx: any;
}
const LeaderSoldiersTab = ({ ctx }: LeaderTabProps) => {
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
    leaderSoldiersLoading,
    leaderSoldiersPageRows,
    leaderSoldiersTotal,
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
    soldiersFiltered,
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
          const SHOOT_GRADES = ["ممتاز", "جيد جداً", "جيد", "مقبول", "ضعيف"];
          const displayName = (value: any) =>
            typeof value === "string" ? value || "—" : value?.name || "—";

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
                            <option value="">الأسلحة</option>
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
                            <option value="">التمامات</option>
                            {attendanceTypes
                              .filter((t) => !t.parentId)
                              .map((t) => (
                                <option key={t.id} value={t.id}>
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
                                (t) => t.id === filterAttendance && !t.parentId,
                              );
                              const subs = parent
                                ? attendanceTypes.filter(
                                    (t) => t.parentId === parent.id,
                                  )
                                : [];
                              return subs.map((t) => (
                                <option key={t.id} value={t.id}>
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
                            <option value="">الوحدات</option>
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
                            <option value="">الكتائب/الأجنحة</option>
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
                            <option value="">العنابر</option>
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
                            <option value="">التخصصات</option>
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
                            <option value="">المؤهلات</option>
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
                            <option value="enrolled">مسجل في محو أمية</option>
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
                            <option value="">درجات الرماية</option>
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
                            <option value="">الحالات الأمنية</option>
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
                            <option value="">الحالات الاجتماعية</option>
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
                            <option value="">الحالات الاقتصادية</option>
                            <option value="مرتفع">مرتفع</option>
                            <option value="متوسط">متوسط</option>
                            <option value="منخفض">منخفض</option>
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
                            <option value="">الديانة</option>
                            <option value="مسلم">مسلم</option>
                            <option value="مسيحى">مسيحى</option>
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
                            <option value="">المحافظات</option>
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
                            <option value="">مستويات اللياقة</option>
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
                        const sourceId = e.dataTransfer.getData("text/plain");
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
                      ({leaderSoldiersTotal})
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
                        const joinLines = (arr: string[]) => arr.join(" | ");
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
                          if (filterWeapon)
                            row["السلاح"] = displayName(s.weapon);
                          if (filterSpecialization)
                            row["التخصص"] = displayName(s.specialization);
                          if (filterReligion) row["الديانة"] = s.religion || "";
                          if (filterGov) row["المحافظة"] = s.governorate || "";
                          if (filterMarital)
                            row["الحالة الاجتماعية"] = s.maritalStatus || "";
                          if (filterEconomic)
                            row["الحالة الاقتصادية"] = s.economicStatus || "";
                          if (filterAttendance)
                            row["التمام الرئيسي"] =
                              getAttName(s.attendanceTypeId) || "";
                          if (filterSecondaryAtt)
                            row["التمام الفرعي"] = s.secondaryAttendance || "";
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
                                maxFit === 1 ? "النسبة %" : `النسبة ${i + 1} %`;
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
                            style={soldiersCustom.getColumnStyle(col.k, true)}
                          >
                            {soldiersCustom.getHeaderLabel(col.k, col.l)}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {leaderSoldiersLoading ? (
                        <tr>
                          <td
                            colSpan={10}
                            className="px-4 py-10 text-center text-muted-foreground"
                          >
                            جاري تحميل الجنود...
                          </td>
                        </tr>
                      ) : leaderSoldiersPageRows.length === 0 ? (
                        <tr>
                          <td
                            colSpan={10}
                            className="px-4 py-10 text-center text-muted-foreground"
                          >
                            لا توجد بيانات جنود مطابقة
                          </td>
                        </tr>
                      ) : (
                        leaderSoldiersPageRows.map((s, i) => {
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
                                  const val = displayName(s.weapon);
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
                                  {getAttName(s.attendanceTypeId) ? (
                                    (() => {
                                      const attName = getAttName(
                                        s.attendanceTypeId,
                                      );
                                      const hl = soldiersCustom.shouldHighlight(
                                        "att",
                                        attName,
                                      );
                                      const badge = (
                                        <Badge
                                          variant="outline"
                                          className="text-[11px]"
                                        >
                                          {attName}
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
                                        secRec && secRec.status !== "غير متابع"
                                          ? 1
                                          : 0,
                                      color: "text-orange-500 bg-orange-500/10",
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
                                      color: "text-amber-500 bg-amber-500/10",
                                      tab: "punishments" as TabId,
                                      setSearch: setPunishSearchQuery,
                                    },
                                    {
                                      icon: GraduationCap,
                                      count: litCount,
                                      color: "text-purple-500 bg-purple-500/10",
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
                                    onClick={() => setPersonalFileSoldier(s)}
                                    className="h-8 w-8 p-0 hover:bg-accent rounded-lg"
                                    title="الملف الشخصي"
                                  >
                                    <FileText className="w-4 h-4 text-foreground" />
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
                <TablePagination
                  currentPage={page}
                  totalItems={leaderSoldiersTotal}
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
    </>
  );
};

export default LeaderSoldiersTab;
