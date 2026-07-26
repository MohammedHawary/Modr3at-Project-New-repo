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
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import PageCustomizationPanel from "@/components/leader/PageCustomizationPanel";
import TableCustomizationPanel from "@/components/leader/TableCustomizationPanel";
import MedDialogCustomizationPanel from "@/components/leader/MedDialogCustomizationPanel";

interface LeaderTabProps {
  ctx: any;
}
const LeaderHeader = ({ ctx }: LeaderTabProps) => {
  const {
    HeaderIcon,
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
    phases,
    placeholder,
    pointer,
    profileCustom,
    profileSoldier,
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
    soldiersFiltersOrder,
    soldiersPageCustom,
    span,
    statsEditMode,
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


    </>
  );
};

export default LeaderHeader;
