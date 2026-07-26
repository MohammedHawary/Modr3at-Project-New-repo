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
  dashboardMedicalService,
  type DashboardMedicalSummaryRow,
  type DashboardMedicalSummaryResponse,
} from "@/services/Leader/DashboardMedicalService";
import { useMedicalSettings } from "@/contexts/MedicalSettingsContext";
import { useToast } from "@/hooks/use-toast";

const MEDICAL_EXPORT_PAGE_SIZE = 100;

interface LeaderTabProps {
  ctx: any;
}
const LeaderMedicalTab = ({ ctx }: LeaderTabProps) => {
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

  const [medicalSummary, setMedicalSummary] = React.useState<DashboardMedicalSummaryResponse | null>(null);
  const [medicalSummaryLoading, setMedicalSummaryLoading] = React.useState(false);
  const [medicalSummaryError, setMedicalSummaryError] = React.useState<string | null>(null);
  const [medFilterSpecialty, setMedFilterSpecialty] = React.useState("");
  const [medFilterHospital, setMedFilterHospital] = React.useState("");
  const [medPendingClinic, setMedPendingClinic] = React.useState<"" | "committee" | "external">("");
  const medicalSummaryRef = React.useRef<DashboardMedicalSummaryResponse | null>(null);
  const { settings: medicalSettings } = useMedicalSettings();
  const { toast } = useToast();

  React.useEffect(() => {
    if (tab !== "medical") return;

    let cancelled = false;
    const isInitialFetch = medicalSummaryRef.current === null && medicalSummary === null;

    const fetchMedicalSummary = (silent: boolean) => {
      if (!silent && !cancelled) {
        setMedicalSummaryLoading(true);
        setMedicalSummaryError(null);
      }

      dashboardMedicalService
        .getSummary({
          page: medPage,
          limit: medPageSize,
          phaseId: selectedPhaseId,
          unitId: medFilterUnit || undefined,
          clinic: medFilterClinic || undefined,
          specialty: medFilterSpecialty || undefined,
          hospital: medFilterHospital || undefined,
          resultStatus: medResultFilter || undefined,
          pendingClinic: medPendingClinic || undefined,
          search: medSearchQuery || undefined,
          sortBy: "totalVisits",
          sortOrder: "desc",
        })
        .then((response) => {
          if (cancelled) return;
          const newJson = JSON.stringify(response);
          const oldJson = JSON.stringify(medicalSummaryRef.current);
          if (newJson !== oldJson) {
            medicalSummaryRef.current = response;
            setMedicalSummary(response);
          }
        })
        .catch((error) => {
          if (cancelled) return;
          if (!silent) {
            setMedicalSummary(null);
            medicalSummaryRef.current = null;
            setMedicalSummaryError(error instanceof Error ? error.message : "فشل تحميل البيانات الطبية");
          }
        })
        .finally(() => {
          if (!cancelled && !silent) setMedicalSummaryLoading(false);
        });
    };

    // Initial fetch shows loading, subsequent ones are silent
    fetchMedicalSummary(!isInitialFetch);

    // Refetch every 5 seconds silently
    const intervalId = setInterval(() => fetchMedicalSummary(true), 5000);

    return () => {
      cancelled = true;
      clearInterval(intervalId);
    };
  }, [medFilterClinic, medFilterHospital, medFilterSpecialty, medFilterUnit, medPage, medPageSize, medPendingClinic, medResultFilter, medSearchQuery, selectedPhaseId, tab]);

  return (
    <>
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

              const summaryStats = medicalSummary?.stats || {
                soldiersWithRecords: 0,
                totalVisits: 0,
                totalDismissals: 0,
                pendingCount: 0,
                pendingExternalCount: 0,
                clinics: { internal: 0, external: 0, emergency: 0, committee: 0 },
              };
              const medSoldierRows = (medicalSummary?.data || []).map((row) => ({
                soldierId: String(row.soldierId),
                soldier: {
                  id: String(row.soldierId),
                  name: row.soldierName,
                  militaryNumber: row.militaryNumber,
                  unitId: row.unit ? String(row.unit.id) : "",
                },
                داخلية: row.clinics.internal,
                خارجية: row.clinics.external,
                طوارئ: row.clinics.emergency,
                "لجنة عليا": row.clinics.committee,
                totalVisits: row.totalVisits,
              }));
              const medSafePage = medicalSummary?.meta.page || medPage;
              const pagedMed = medSoldierRows;

              const buildMedRows = (rows: DashboardMedicalSummaryRow[]) =>
                rows.map((row, i) => ({
                  م: String(i + 1),
                  الجندي: row.soldierName,
                  "الرقم العسكري": row.militaryNumber,
                  الوحدة: row.unit?.name ?? "—",
                  داخلية: String(row.clinics.internal),
                  خارجية: String(row.clinics.external),
                  طوارئ: String(row.clinics.emergency),
                  "لجنة عليا": String(row.clinics.committee),
                  الإجمالي: String(row.totalVisits),
                }));
              const fetchAllMedicalRowsForExport = async () => {
                const firstPage = await dashboardMedicalService.getSummary({
                  page: 1,
                  limit: MEDICAL_EXPORT_PAGE_SIZE,
                  phaseId: selectedPhaseId,
                  unitId: medFilterUnit || undefined,
                  clinic: medFilterClinic || undefined,
                  specialty: medFilterSpecialty || undefined,
                  hospital: medFilterHospital || undefined,
                  resultStatus: medResultFilter || undefined,
                  pendingClinic: medPendingClinic || undefined,
                  search: medSearchQuery || undefined,
                  sortBy: "totalVisits",
                  sortOrder: "desc",
                });
                const allRows = [...firstPage.data];

                for (let pageNumber = 2; pageNumber <= firstPage.meta.totalPages; pageNumber++) {
                  const nextPage = await dashboardMedicalService.getSummary({
                    page: pageNumber,
                    limit: MEDICAL_EXPORT_PAGE_SIZE,
                    phaseId: selectedPhaseId,
                    unitId: medFilterUnit || undefined,
                    clinic: medFilterClinic || undefined,
                    specialty: medFilterSpecialty || undefined,
                    hospital: medFilterHospital || undefined,
                    resultStatus: medResultFilter || undefined,
                    pendingClinic: medPendingClinic || undefined,
                    search: medSearchQuery || undefined,
                    sortBy: "totalVisits",
                    sortOrder: "desc",
                  });
                  allRows.push(...nextPage.data);
                }

                return allRows;
              };
              const exportMedExcel = async () => {
                try {
                  const rows = buildMedRows(await fetchAllMedicalRowsForExport());
                  if (!rows.length) {
                    toast({ title: "لا يوجد بيانات للتصدير" });
                    return;
                  }
                  await exportExcel(rows, "البيانات_الطبية");
                } catch {
                  toast({ title: "تعذر تصدير Excel", variant: "destructive" });
                }
              };
              const exportMedWord = async () => {
                try {
                  const rows = buildMedRows(await fetchAllMedicalRowsForExport());
                  if (!rows.length) {
                    toast({ title: "لا يوجد بيانات للتصدير" });
                    return;
                  }
                  await exportWord(
                    rows,
                    "البيانات_الطبية",
                    "تقرير البيانات الطبية",
                  );
                } catch {
                  toast({ title: "تعذر تصدير Word", variant: "destructive" });
                }
              };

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
                        value: summaryStats.soldiersWithRecords,
                        icon: Users,
                        color: "text-primary",
                      },
                      {
                        label: "إجمالي طوارئ",
                        value: summaryStats.clinics?.emergency || 0,
                        icon: Heart,
                        color: "text-red-500",
                        clinicKey: "طوارئ" as const,
                      },
                      {
                        label: "منتظر لجنة عليا",
                        value: summaryStats.pendingCount,
                        icon: Clock,
                        color: "text-primary",
                        subtitle: "بدون نتيجة",
                        filterKey: "committee" as const,
                      },
                      {
                        label: "منتظر عيادة خارجية",
                        value: summaryStats.pendingExternalCount,
                        icon: Building2,
                        color: "text-emerald-500",
                        subtitle: "بدون نتيجة",
                        filterKey: "external" as const,
                      },
                    ].map((card, i) => {
                      const isFilterCard = "filterKey" in card;
                      const isActiveFilter = isFilterCard && medPendingClinic === card.filterKey;
                      const isClinicCard = "clinicKey" in card;
                      const isActiveClinic = isClinicCard && medFilterClinic === card.clinicKey;

                      return (
                        <div
                          key={i}
                          role={isFilterCard || isClinicCard ? "button" : undefined}
                          tabIndex={isFilterCard || isClinicCard ? 0 : undefined}
                          className={`relative overflow-hidden bg-card border rounded-2xl p-5 hover:border-primary/30 transition-all group ${isActiveFilter || isActiveClinic ? "border-primary ring-2 ring-primary/20" : "border-border"} ${isFilterCard || isClinicCard ? "cursor-pointer" : ""}`}
                          style={medPageCustom.getCardStyle()}
                          onClick={() => {
                            if (isFilterCard) {
                              setMedPendingClinic(isActiveFilter ? "" : card.filterKey);
                              if (!isActiveFilter) setMedFilterClinic("");
                            }
                            if (isClinicCard) {
                              setMedFilterClinic(isActiveClinic ? "" : card.clinicKey);
                              if (!isActiveClinic) setMedPendingClinic("");
                            }
                            setMedPage(1);
                          }}
                          onKeyDown={(event) => {
                            if ((!isFilterCard && !isClinicCard) || (event.key !== "Enter" && event.key !== " ")) return;
                            event.preventDefault();
                            if (isFilterCard) {
                              setMedPendingClinic(isActiveFilter ? "" : card.filterKey);
                              if (!isActiveFilter) setMedFilterClinic("");
                            }
                            if (isClinicCard) {
                              setMedFilterClinic(isActiveClinic ? "" : card.clinicKey);
                              if (!isActiveClinic) setMedPendingClinic("");
                            }
                            setMedPage(1);
                          }}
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
                      );
                    })}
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
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-6 gap-3">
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
                        <option value="">الوحدات</option>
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
                        <option value="">العيادات</option>
                        <option value="داخلية">داخلية</option>
                        <option value="خارجية">خارجية</option>
                        <option value="طوارئ">طوارئ</option>
                        <option value="لجنة عليا">لجنة عليا</option>
                      </select>
                      <select
                        value={medFilterSpecialty}
                        onChange={(e) => {
                          setMedFilterSpecialty(e.target.value);
                          setMedPage(1);
                        }}
                        className={selectClass}
                      >
                        <option value="">العيادات التخصصية</option>
                        {medicalSettings.specialties.map((specialty) => (
                          <option key={specialty} value={specialty}>
                            {specialty}
                          </option>
                        ))}
                      </select>
                      <select
                        value={medFilterHospital}
                        onChange={(e) => {
                          setMedFilterHospital(e.target.value);
                          setMedPage(1);
                        }}
                        className={selectClass}
                      >
                        <option value="">المستشفيات</option>
                        {medicalSettings.hospitals.map((hospital) => (
                          <option key={hospital} value={hospital}>
                            {hospital}
                          </option>
                        ))}
                      </select>
                      <select
                        value={medPendingClinic}
                        onChange={(e) => {
                          setMedPendingClinic(e.target.value as "" | "committee" | "external");
                          setMedPage(1);
                        }}
                        className={selectClass}
                      >
                        <option value="">الحالات المنتظرة</option>
                        <option value="committee">منتظر لجنة عليا</option>
                        <option value="external">منتظر عيادة خارجية</option>
                      </select>
                      {/* <select
                        value={medResultFilter}
                        onChange={(e) => {
                          setMedResultFilter(e.target.value as any);
                          setMedPage(1);
                        }}
                        className={selectClass}
                      >
                        <option value="">النتائج</option>
                        <option value="done">له نتيجة</option>
                        <option value="pending">منتظر نتيجة</option>
                      </select> */}
                    </div>
                    {(medFilterUnit ||
                      medFilterClinic ||
                      medFilterSpecialty ||
                      medFilterHospital ||
                      medPendingClinic ||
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
                            setMedFilterSpecialty("");
                            setMedFilterHospital("");
                            setMedPendingClinic("");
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
                        {medicalSummary?.meta.total || 0} جندي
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
                          {medicalSummaryError && (
                            <tr>
                              <td colSpan={9} className="p-6 text-center text-destructive">
                                {medicalSummaryError}
                              </td>
                            </tr>
                          )}
                          {medicalSummaryLoading && !medicalSummaryError && (
                            <tr>
                              <td colSpan={9} className="p-6 text-center text-muted-foreground">
                                جاري تحميل البيانات الطبية...
                              </td>
                            </tr>
                          )}
                          {!medicalSummaryLoading && !medicalSummaryError && pagedMed.map((row, idx) => (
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
                          {!medicalSummaryLoading && !medicalSummaryError && medSoldierRows.length === 0 && (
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
                      totalItems={medicalSummary?.meta.total || 0}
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


    </>
  );
};

export default LeaderMedicalTab;
