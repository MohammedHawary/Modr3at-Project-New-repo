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
import { apiToGovernorate } from "@/components/personnel/personnel.utils";

const apiReligionToUi = (value?: string | null) => {
  if (value === "CHRISTIAN" || value === "مسيحى") return "مسيحى";
  if (value === "MUSLIM" || value === "مسلم") return "مسلم";
  return value || "—";
};

interface LeaderTabProps {
  ctx: any;
}
const LeaderSocialTab = ({ ctx }: LeaderTabProps) => {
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
    leaderSocialError,
    leaderSocialLoading,
    leaderSocialMeta,
    leaderSocialRows,
    leaderSocialSummary,
    loadLeaderSocialExportRows,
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
    openLeaderSocialProfile,
    open,
    option,
    p,
    page,
    pageSize,
    personalFileSoldier,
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
          {tab === "social" &&
            (() => {
              const makeDetailRec = (row: any) => ({
                rec: {
                  id: String(row.id),
                  soldierId: String(row.soldierId),
                  statusTypeId: String(row.statusTypeId),
                  statusTypeName: row.statusTypeName,
                  notes: row.notes || "",
                  date: row.date,
                },
                soldier: {
                  id: String(row.soldier?.id || row.soldierId),
                  name: row.soldier?.name || `جندي رقم ${row.soldierId}`,
                  militaryNumber: row.soldier?.militaryNumber || "—",
                  unitId: row.soldier?.unitId ? String(row.soldier.unitId) : "",
                  unit: row.soldier?.unit
                    ? { id: String(row.soldier.unit.id), name: row.soldier.unit.name }
                    : null,
                  religion: apiReligionToUi(row.soldier?.religion),
                  governorate: row.soldier?.governorate
                    ? apiToGovernorate(row.soldier.governorate)
                    : "—",
                },
              });

              const exportRows = (rows: any[]) =>
                rows.map((row, i) => ({
                  م: String(i + 1),
                  الاسم: row.soldier?.name || `جندي رقم ${row.soldierId}`,
                  "الرقم العسكري": row.soldier?.militaryNumber || "",
                  الوحدة: row.soldier?.unit?.name || "",
                  الديانة: apiReligionToUi(row.soldier?.religion),
                  المحافظة: row.soldier?.governorate
                    ? apiToGovernorate(row.soldier.governorate)
                    : "",
                  الحالة: row.statusTypeName || "",
                  ملاحظات: row.notes || "",
                  التاريخ: row.date,
                }));

              return (
                <div className="space-y-5">
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      {
                        label: "سجل اجتماعي",
                        value: leaderSocialSummary?.totalRecords ?? 0,
                        icon: HandHeart,
                        color: "text-rose-500",
                      },
                      {
                        label: "جندي مسجل",
                        value: leaderSocialSummary?.uniqueSoldiers ?? 0,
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
                        <option value="">الوحدات</option>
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
                        <option value="">الحالات</option>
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
                          disabled={leaderSocialLoading}
                          onClick={async () => {
                            const rows = await loadLeaderSocialExportRows();
                            exportExcel(exportRows(rows), "تقرير_الحالة_الاجتماعية");
                          }}
                          className="gap-1.5 h-8"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Excel
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={leaderSocialLoading}
                          onClick={async () => {
                            const rows = await loadLeaderSocialExportRows();
                            exportWord(
                              exportRows(rows),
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

                  {leaderSocialError && (
                    <div className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                      {leaderSocialError}
                    </div>
                  )}

                  <div className="bg-card border border-border rounded-2xl overflow-hidden">
                    <div className="px-5 py-3 border-b border-border flex items-center justify-between">
                      <h3 className="font-heading text-sm font-bold text-foreground flex items-center gap-2">
                        <HandHeart className="w-4 h-4 text-primary" />
                        سجل الحالة الاجتماعية
                      </h3>
                      <span className="text-xs text-muted-foreground">
                        {leaderSocialMeta?.total ?? 0} سجل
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
                          {leaderSocialRows.map((row, idx) => (
                            <tr
                              key={row.id}
                              className="border-b hover:bg-muted/30 transition-colors"
                            >
                              <td className="px-4 py-3 text-xs text-muted-foreground font-mono">
                                {(socialPage - 1) * socialPageSize + idx + 1}
                              </td>
                              <td className="px-4 py-3 font-bold text-foreground whitespace-nowrap">
                                {row.soldier?.name || `جندي رقم ${row.soldierId}`}
                              </td>
                              <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                                {row.soldier?.militaryNumber || "—"}
                              </td>
                              <td className="px-4 py-3 text-xs">
                                {row.soldier?.unit?.name || "—"}
                              </td>
                              <td className="px-4 py-3">
                                <Badge className="bg-primary/15 text-primary hover:bg-primary/15 text-[11px]">
                                  {row.statusTypeName || "—"}
                                </Badge>
                              </td>
                              <td
                                className="px-4 py-3 text-xs text-muted-foreground max-w-[220px] truncate"
                                title={row.notes}
                              >
                                {row.notes || "—"}
                              </td>
                              <td className="px-4 py-3 text-xs text-muted-foreground">
                                {row.date}
                              </td>
                              <td className="px-4 py-3">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setSocialDetailRec(makeDetailRec(row))}
                                  className="h-8 w-8 p-0 hover:bg-primary/10 rounded-lg"
                                  title="تفاصيل الموقف"
                                >
                                  <Eye className="w-4 h-4 text-primary" />
                                </Button>
                              </td>
                            </tr>
                          ))}
                          {leaderSocialLoading && leaderSocialRows.length === 0 && (
                            <tr>
                              <td
                                colSpan={8}
                                className="p-12 text-center text-muted-foreground"
                              >
                                جاري تحميل السجلات...
                              </td>
                            </tr>
                          )}
                          {!leaderSocialLoading && leaderSocialRows.length === 0 && (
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
                      totalItems={leaderSocialMeta?.total ?? 0}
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
                        {socialDetailRec.soldier.unit?.name || "—"}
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
                      <Badge className="bg-primary/15 text-primary hover:bg-primary/15">
                        {socialDetailRec.rec.statusTypeName || "—"}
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
                        const soldierId = socialDetailRec.soldier.id;
                        setSocialDetailRec(null);
                        void openLeaderSocialProfile(soldierId);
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


    </>
  );
};

export default LeaderSocialTab;
