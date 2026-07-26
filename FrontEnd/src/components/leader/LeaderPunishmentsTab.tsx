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
import { unitsPunishmentService } from "@/services/Units/UnitsPunishmentService";

interface LeaderTabProps {
  ctx: any;
}
const LeaderPunishmentsTab = ({ ctx }: LeaderTabProps) => {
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

  const [punishmentRows, setPunishmentRows] = React.useState<any[]>([]);
  const [punishmentTypes, setPunishmentTypes] = React.useState<any[]>([]);
  const [punishmentMeta, setPunishmentMeta] = React.useState<any>(null);
  const [punishmentStats, setPunishmentStats] = React.useState({ uniqueSoldiers: 0 });
  const [punishmentLoading, setPunishmentLoading] = React.useState(false);
  const [punishmentError, setPunishmentError] = React.useState("");
  const [punishmentUnitFilter, setPunishmentUnitFilter] = React.useState("");
  const [punishmentTypeFilter, setPunishmentTypeFilter] = React.useState("");
  const [viewPunishmentGroup, setViewPunishmentGroup] = React.useState<any>(null);

  const groupPunishmentsBySoldier = (records: any[]) => {
    const rowsBySoldier = new Map<string, any>();

    records.forEach((record) => {
      const soldierKey = record.soldierId || record.militaryNumber || record.soldierName || record.id;
      const existingRow = rowsBySoldier.get(soldierKey);

      if (!existingRow) {
        rowsBySoldier.set(soldierKey, {
          ...record,
          punishmentCount: 1,
          punishmentTypes: [record.punishmentType].filter(Boolean),
          reasons: [record.reason].filter(Boolean),
          dates: [record.date].filter(Boolean),
          notesList: [record.notes].filter(Boolean),
          records: [record],
        });
        return;
      }

      existingRow.punishmentCount += 1;
      existingRow.records.push(record);
      if (record.punishmentType) existingRow.punishmentTypes.push(record.punishmentType);
      if (record.reason) existingRow.reasons.push(record.reason);
      if (record.date) existingRow.dates.push(record.date);
      if (record.notes) existingRow.notesList.push(record.notes);
    });

    return Array.from(rowsBySoldier.values());
  };

  React.useEffect(() => {
    if (tab !== "punishments") return;

    let cancelled = false;
    const loadPunishmentData = async () => {
      setPunishmentLoading(true);
      setPunishmentError("");
      try {
        const [recordsResponse, typesResponse] = await Promise.all([
          unitsPunishmentService.getPunishmentRecords({
            page: punishPage,
            limit: punishPageSize,
            phaseId: selectedPhaseId || undefined,
            unitId: punishmentUnitFilter || undefined,
            punishmentTypeId: punishmentTypeFilter || undefined,
            search: punishSearchQuery.trim() || undefined,
          }),
          punishmentTypes.length === 0
            ? unitsPunishmentService.getPunishmentTypes({ page: 1, limit: 10000 })
            : Promise.resolve(null),
        ]);

        if (cancelled) return;
        setPunishmentRows(recordsResponse.data.map((record) => ({
          id: String(record.id),
          soldierId: String(record.soldierId),
          soldierName: record.soldierName,
          militaryNumber: record.militaryNumber,
          punishmentTypeId: String(record.punishmentTypeId),
          punishmentType: record.punishmentTypeName,
          reason: record.reason,
          notes: record.notes ?? undefined,
          date: record.date.split("T")[0],
          createdAt: record.createdAt,
        })));
        setPunishmentMeta(recordsResponse.meta);
        setPunishmentStats(recordsResponse.stats ?? { uniqueSoldiers: 0 });
        if (typesResponse) setPunishmentTypes(typesResponse.data);
      } catch (error) {
        if (cancelled) return;
        setPunishmentRows([]);
        setPunishmentMeta(null);
        setPunishmentStats({ uniqueSoldiers: 0 });
        setPunishmentError(error instanceof Error ? error.message : "فشل تحميل الجزاءات");
      } finally {
        if (!cancelled) setPunishmentLoading(false);
      }
    };

    const timeoutId = window.setTimeout(() => void loadPunishmentData(), 250);
    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
    };
  }, [tab, punishPage, punishPageSize, punishSearchQuery, punishmentTypeFilter, punishmentUnitFilter, selectedPhaseId]);

  return (
    <>
          {/* ═══════ PUNISHMENTS TAB ═══════ */}
          {tab === "punishments" &&
            (() => {
              const filteredPunish = punishmentRows;
              const groupedPunish = groupPunishmentsBySoldier(filteredPunish);
              const totalPunishments = punishmentMeta?.total ?? 0;
              const totalPunishmentSoldiers = punishmentStats.uniqueSoldiers;
              return (
                <div className="space-y-5">
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      {
                        label: "جزاء",
                        value: totalPunishments,
                        icon: AlertTriangle,
                        color: "text-amber-600",
                      },
                      {
                        label: "جندي",
                        value: totalPunishmentSoldiers,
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
                      <select
                        value={punishmentUnitFilter}
                        onChange={(e) => {
                          setPunishmentUnitFilter(e.target.value);
                          setPunishPage(1);
                        }}
                        className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                      >
                        <option value="">الوحدات</option>
                        {units.map((unit: any) => (
                          <option key={unit.id} value={unit.id}>
                            {unit.name}
                          </option>
                        ))}
                      </select>
                      <select
                        value={punishmentTypeFilter}
                        onChange={(e) => {
                          setPunishmentTypeFilter(e.target.value);
                          setPunishPage(1);
                        }}
                        className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                      >
                        <option value="">أنواع العقوبة</option>
                        {punishmentTypes.map((type: any) => (
                          <option key={type.id} value={type.id}>
                            {type.name}
                          </option>
                        ))}
                      </select>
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
                            const data = groupedPunish.map((p, i) => {
                              return {
                                م: String(i + 1),
                                الاسم: p.soldierName || "",
                                "الرقم العسكري": p.militaryNumber || "",
                                "عدد الجزاءات": p.punishmentCount,
                                النوع: p.punishmentTypes.join("، "),
                                السبب: p.reasons.join("، "),
                                التاريخ: p.dates.join("، "),
                                ملاحظات: p.notesList.join("، "),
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
                            const data = groupedPunish.map((p, i) => {
                              return {
                                م: String(i + 1),
                                الاسم: p.soldierName || "",
                                "الرقم العسكري": p.militaryNumber || "",
                                "عدد الجزاءات": p.punishmentCount,
                                النوع: p.punishmentTypes.join("، "),
                                السبب: p.reasons.join("، "),
                                التاريخ: p.dates.join("، "),
                                ملاحظات: p.notesList.join("، "),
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
                         {totalPunishments} سجل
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
                              { k: "count", l: "عدد الجزاءات" },
                              { k: "actions", l: "عرض" },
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
                          {groupedPunish.map((p, idx) => {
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
                                  {p.soldierName || "—"}
                                </td>
                                <td
                                  className="px-4 py-3 font-mono text-xs text-muted-foreground"
                                  style={punishCustom.getColumnStyle(
                                    "milNum",
                                    false,
                                  )}
                                >
                                  {p.militaryNumber || "—"}
                                </td>
                                <td
                                  className="px-4 py-3"
                                  style={punishCustom.getColumnStyle(
                                    "type",
                                    false,
                                  )}
                                >
                                  {(() => {
                                    const val = p.punishmentTypes.join("، ");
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
                                  {p.reasons.join("، ") || "—"}
                                </td>
                                <td
                                  className="px-4 py-3 text-xs text-muted-foreground"
                                  style={punishCustom.getColumnStyle(
                                    "date",
                                    false,
                                  )}
                                >
                                  {p.dates.join("، ") || "—"}
                                </td>
                                <td
                                  className="px-4 py-3 text-xs text-muted-foreground max-w-[180px] truncate"
                                  style={punishCustom.getColumnStyle(
                                    "notes",
                                    false,
                                  )}
                                >
                                  {p.notesList.join("، ") || "—"}
                                </td>
                                <td
                                  className="px-4 py-3 text-xs font-bold text-foreground"
                                  style={punishCustom.getColumnStyle(
                                    "count",
                                    false,
                                  )}
                                >
                                  {p.punishmentCount}
                                </td>
                                <td
                                  className="px-4 py-3"
                                  style={punishCustom.getColumnStyle(
                                    "actions",
                                    false,
                                  )}
                                >
                                  <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => setViewPunishmentGroup(p)}>
                                    <Eye className="w-3.5 h-3.5" />
                                  </Button>
                                </td>
                              </tr>
                            );
                          })}
                          {punishmentLoading && (
                            <tr>
                              <td colSpan={9} className="p-8 text-center text-muted-foreground">
                                جاري تحميل الجزاءات...
                              </td>
                            </tr>
                          )}
                          {!punishmentLoading && punishmentError && (
                            <tr>
                              <td colSpan={9} className="p-8 text-center text-destructive">
                                {punishmentError}
                              </td>
                            </tr>
                          )}
                          {!punishmentLoading && !punishmentError && groupedPunish.length === 0 && (
                            <tr>
                              <td
                                colSpan={9}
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
                       totalItems={totalPunishments}
                      pageSize={punishPageSize}
                      onPageChange={setPunishPage}
                      onPageSizeChange={(s) => {
                        setPunishPageSize(s);
                        setPunishPage(1);
                      }}
                    />
                  </div>
                  <Dialog open={!!viewPunishmentGroup} onOpenChange={() => setViewPunishmentGroup(null)}>
                    <DialogContent dir="rtl" className="max-w-3xl max-h-[85vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>سجل جزاءات {viewPunishmentGroup?.soldierName || "الجندي"}</DialogTitle>
                      </DialogHeader>
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b border-border bg-muted/30">
                              <th className="text-right p-3 font-medium text-muted-foreground">#</th>
                              <th className="text-right p-3 font-medium text-muted-foreground">النوع</th>
                              <th className="text-right p-3 font-medium text-muted-foreground">السبب</th>
                              <th className="text-right p-3 font-medium text-muted-foreground">التاريخ</th>
                              <th className="text-right p-3 font-medium text-muted-foreground">ملاحظات</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(viewPunishmentGroup?.records || []).map((record: any, index: number) => (
                              <tr key={record.id} className="border-b border-border/50">
                                <td className="p-3 text-xs text-muted-foreground">{index + 1}</td>
                                <td className="p-3"><Badge variant="destructive" className="text-[11px]">{record.punishmentType}</Badge></td>
                                <td className="p-3 text-xs">{record.reason || "—"}</td>
                                <td className="p-3 text-xs text-muted-foreground">{record.date || "—"}</td>
                                <td className="p-3 text-xs text-muted-foreground">{record.notes || "—"}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              );
            })()}


    </>
  );
};

export default LeaderPunishmentsTab;
