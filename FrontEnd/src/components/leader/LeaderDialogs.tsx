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
import {
  apiToGovernorate,
  QUALIFICATION_LABELS,
} from "@/components/personnel/personnel.utils";
import PageCustomizationPanel from "@/components/leader/PageCustomizationPanel";
import TableCustomizationPanel from "@/components/leader/TableCustomizationPanel";
import MedDialogCustomizationPanel from "@/components/leader/MedDialogCustomizationPanel";
import DetailCardsCustomizationPanel from "@/components/leader/DetailCardsCustomizationPanel";
import ProfileCustomizationPanel from "@/components/leader/ProfileCustomizationPanel";
import {
  dashboardMedicalService,
  type DashboardMedicalHistoryResponse,
} from "@/services/Leader/DashboardMedicalService";
import { shootingService } from "@/services/Shooting/ShootingService";

interface LeaderTabProps {
  ctx: any;
}

const formatDateOnly = (value?: string | null) => {
  if (!value) return "";
  return String(value).split("T")[0];
};

const LeaderDialogs = ({ ctx }: LeaderTabProps) => {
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
    bloodDonations,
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
    leaderFitnessDetailLoading,
    leaderFitnessDetailTests,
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
    serumRecords,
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

  const [medicalHistory, setMedicalHistory] =
    React.useState<DashboardMedicalHistoryResponse | null>(null);
  const [medicalHistoryLoading, setMedicalHistoryLoading] =
    React.useState(false);
  const [medicalHistoryError, setMedicalHistoryError] = React.useState<
    string | null
  >(null);
  const [shootingHistory, setShootingHistory] = React.useState<any>(null);
  const [shootingHistoryLoading, setShootingHistoryLoading] =
    React.useState(false);

  React.useEffect(() => {
    if (!medHistorySoldier) {
      setMedicalHistory(null);
      setMedicalHistoryError(null);
      return;
    }

    let cancelled = false;
    setMedicalHistoryLoading(true);
    setMedicalHistoryError(null);
    dashboardMedicalService
      .getHistory(medHistorySoldier, selectedPhaseId)
      .then((response) => {
        if (!cancelled) setMedicalHistory(response);
      })
      .catch((error) => {
        if (cancelled) return;
        setMedicalHistory(null);
        setMedicalHistoryError(
          error instanceof Error ? error.message : "فشل تحميل السجل الطبي",
        );
      })
      .finally(() => {
        if (!cancelled) setMedicalHistoryLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [medHistorySoldier, selectedPhaseId]);

  React.useEffect(() => {
    if (!shootDetailSoldier) {
      setShootingHistory(null);
      return;
    }

    let cancelled = false;
    setShootingHistoryLoading(true);
    shootingService
      .getSoldierHistory(String(shootDetailSoldier.id))
      .then((history) => {
        if (!cancelled) setShootingHistory(history);
      })
      .catch(() => {
        if (!cancelled) setShootingHistory(null);
      })
      .finally(() => {
        if (!cancelled) setShootingHistoryLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [shootDetailSoldier]);

  const displayName = (value: unknown) => {
    if (value === null || value === undefined || value === "") return "—";
    if (typeof value === "string" || typeof value === "number")
      return String(value);
    if (typeof value === "object" && "name" in value) {
      return String((value as { name?: unknown }).name || "—");
    }
    return "—";
  };

  const religionLabels: Record<string, string> = {
    MUSLIM: "مسلم",
    CHRISTIAN: "مسيحي",
    JEWISH: "يهودي",
    OTHER: "أخرى",
  };

  const maritalLabels: Record<string, string> = {
    SINGLE: "أعزب",
    MARRIED: "متزوج",
    DIVORCED: "مطلق",
    WIDOWED: "أرمل",
  };

  const economicLabels: Record<string, string> = {
    HIGH: "مرتفع",
    MEDIUM: "متوسط",
    LOW: "منخفض",
  };

  const displayMapped = (value: unknown, labels: Record<string, string>) => {
    const displayValue = displayName(value);
    return labels[displayValue] || displayValue;
  };

  const getMedicalVisitSpecialty = (visit: any) =>
    String(visit.diagnosis || "").split(" | ")[0] || visit.diagnosis;
  const getMedicalVisitHospital = (visit: any) =>
    visit.hospital || String(visit.diagnosis || "").split(" | ")[1] || "";
  const getMedicalVisitResultClinic = (visit: any) =>
    visit.clinic === "داخلية" && visit.referredTo ? visit.referredTo : visit.clinic;
  const hasMedicalVisitResult = (visit: any) =>
    Boolean(String((getMedicalVisitResultClinic(visit) === "داخلية" ? visit.treatment : visit.resultTreatment) || "").trim());
  const shouldShowHistoryVisit = (visit: any) =>
    visit.clinic === "داخلية" || hasMedicalVisitResult(visit);
  const getMedicalVisitRows = (visit: any) => {
    if (visit.clinic === "خارجية") {
      return [
        { label: "العيادة", value: getMedicalVisitSpecialty(visit) },
        { label: "المستشفى", value: getMedicalVisitHospital(visit) },
        { label: "النتيجة", value: visit.resultTreatment },
        {
          label: "الإجراء المتخذ",
          value: visit.resultProcedure || visit.procedure,
        },
      ];
    }

    if (visit.clinic === "طوارئ") {
      return [
        { label: "العيادة", value: getMedicalVisitSpecialty(visit) },
        { label: "النتيجة", value: visit.resultTreatment },
        {
          label: "الإجراء المتخذ",
          value: visit.resultProcedure || visit.procedure,
        },
        { label: "ملاحظات", value: visit.emergencyNotes || visit.resultNotes },
      ];
    }

    if (visit.clinic === "لجنة عليا") {
      return [
        { label: "العيادة", value: getMedicalVisitSpecialty(visit) },
        { label: "النتيجة", value: visit.resultTreatment },
      ];
    }

    return [
      { label: "العيادة", value: getMedicalVisitSpecialty(visit) },
      { label: "النتيجة", value: visit.treatment },
      { label: "المستشفى", value: "—" },
      { label: "الإجراء المتخذ", value: visit.procedure },
      { label: "الموقف الطبي", value: visit.medicalStatus },
      { label: "ملاحظات", value: visit.notes },
    ];
  };

  return (
    <>
      {/* ═══════ SOLDIER PROFILE DIALOG ═══════ */}
      {/* ═══════ EYE VIEW DIALOG - DETAILED SOLDIER INFO ═══════ */}
      {/* ═══════ EYE DETAIL - CARD GRID ═══════ */}
      {profileSoldier &&
        (() => {
          const profile = getSoldierProfile(profileSoldier);
          const secRec = profile.sec;
          const lastFit = profile.fit[0];
          const medClinics = {
            "لجنة عليا": visits.filter(
              (v) =>
                v.soldierId === profileSoldier.id && v.clinic === "لجنة عليا",
            ).length,
            خارجية: visits.filter(
              (v) => v.soldierId === profileSoldier.id && v.clinic === "خارجية",
            ).length,
            داخلية: visits.filter(
              (v) => v.soldierId === profileSoldier.id && v.clinic === "داخلية",
            ).length,
            طوارئ: visits.filter(
              (v) => v.soldierId === profileSoldier.id && v.clinic === "طوارئ",
            ).length,
          };
          const detailFieldsMap: Record<
            string,
            {
              label: string;
              value: string;
              bold?: boolean;
              mono?: boolean;
              badge?: boolean;
              secStatus?: boolean;
              fitPct?: number | null;
            }
          > = {
            name: { label: "الأسم", value: profileSoldier.name, bold: true },
            militaryNumber: {
              label: "الرقم العسكري",
              value: profileSoldier.militaryNumber,
              mono: true,
            },
            registryNumber: {
              label: "رقم السجل",
              value: profileSoldier.registryNumber || "—",
              mono: true,
            },
            qualification: {
              label: "المؤهل",
              value: displayMapped(
                profileSoldier.qualification,
                QUALIFICATION_LABELS,
              ),
            },
            weapon: {
              label: "السلاح",
              value: displayName(profileSoldier.weapon),
            },
            unit: {
              label: "الوحدة",
              value: getUnitName(profileSoldier.unitId),
            },
            subUnit: {
              label: "الجناح/الكتيبة",
              value: getSubUnitName(
                profileSoldier.unitId,
                profileSoldier.subUnitId,
              ),
            },
            barracks: {
              label: "العنبر",
              value: getBarracksName(profileSoldier.barracksId),
            },
            religion: {
              label: "الديانة",
              value: displayMapped(profileSoldier.religion, religionLabels),
            },
            maritalStatus: {
              label: "الحالة الاجتماعية",
              value: displayMapped(profileSoldier.maritalStatus, maritalLabels),
            },
            governorate: {
              label: "الاتجاه",
              value: apiToGovernorate(displayName(profileSoldier.governorate)),
            },
            specialization: {
              label: "التخصص",
              value: displayName(profileSoldier.specialization),
            },
            job: { label: "الوظيفة", value: "—" },
            transferUnit: {
              label: "وحدة الترحيل",
              value: displayName(profileSoldier.transferUnit),
            },
            attendance: {
              label: "نوع التمام",
              value: getAttName(profileSoldier.attendanceTypeId) || "—",
              badge: true,
            },
            securityStatus: {
              label: "الحالة الامنية",
              value: secRec?.status || "—",
              secStatus: true,
            },
            fitnessLevel: {
              label: "مستوى اللياقة",
              value:
                lastFit?.overallPercent != null
                  ? `${lastFit.overallPercent}%`
                  : "—",
              fitPct: lastFit?.overallPercent,
            },
            higherCommittee: {
              label: "اللجنة العليا",
              value: String(medClinics["لجنة عليا"] || "—"),
            },
            externalClinic: {
              label: "العيادة الخارجية",
              value: String(medClinics["خارجية"] || "—"),
            },
            internalClinic: {
              label: "العيادة الداخلية",
              value: String(medClinics["داخلية"] || "—"),
            },
            emergency: {
              label: "الطوارئ",
              value: String(medClinics["طوارئ"] || "—"),
            },
            phase: {
              label: "الدفعة",
              value: getPhaseName(profileSoldier.phaseId),
            },
            economicStatus: {
              label: "الحالة الاقتصادية",
              value: displayMapped(
                profileSoldier.economicStatus,
                economicLabels,
              ),
            },
            secondaryAttendance: {
              label: "التمام الفرعي",
              value:
                profileSoldier.secondaryAttendance ||
                displayName(profileSoldier.subAttendanceType),
              badge: true,
            },
            arrivalDate: {
              label: "تاريخ الوصول",
              value:
                profileSoldier.arrivalDate ||
                profileSoldier.createdAt?.split("T")[0] ||
                "—",
              mono: true,
            },
            transferDate: {
              label: "تاريخ الترحيل",
              value: profileSoldier.transferDate || "—",
              mono: true,
            },
            shootingTests: {
              label: "اختبارات الرماية",
              value: String(profile.shoot.length || "—"),
            },
            punishments: {
              label: "الجزاءات",
              value: String(profile.punish.length || "—"),
            },
            dismissals: {
              label: "اللجان (مجدول)",
              value: String(profile.dis.length || "—"),
            },
            literacy: {
              label: "محو الأمية",
              value: (() => {
                const e = litEnrollments.find(
                  (x) => x.soldierId === profileSoldier.id,
                );
                return e ? e.status : "—";
              })(),
            },
            social: {
              label: "حالات اجتماعية",
              value: String(
                socialRecords.filter((r) => r.soldierId === profileSoldier.id)
                  .length || "—",
              ),
            },
            supplyReceived: {
              label: "مهمات مستلمة",
              value:
                supplyItems.length > 0
                  ? `${supplyDistributions.filter((d) => d.soldierId === profileSoldier.id && d.distributed).length}/${supplyItems.length}`
                  : "—",
            },
            serums: {
              label: "أمصال",
              value: String(
                serumRecords.filter((r) =>
                  r.soldierIds.includes(profileSoldier.id),
                ).length || "—",
              ),
            },
            bloodDonations: {
              label: "تبرع بالدم",
              value: String(
                bloodDonations.filter((r) =>
                  r.soldierIds.includes(profileSoldier.id),
                ).length || "—",
              ),
            },
            fitnessTests: {
              label: "اختبارات اللياقة",
              value: String(profile.fit.length || "—"),
            },
            medicalVisits: {
              label: "زيارات طبية",
              value: String(profile.med.length || "—"),
            },
          };
          const detailFields = detailCardsCustom
            .getFieldOrder()
            .map((key) => {
              if (!detailCardsCustom.isFieldVisible(key)) return null;
              const field = detailFieldsMap[key];
              return field ? { ...field, _key: key } : null;
            })
            .filter(Boolean) as ((typeof detailFieldsMap)[string] & {
            _key: string;
          })[];
          return (
            <div
              className="fixed inset-0 z-[90] flex items-center justify-center"
              dir="rtl"
            >
              <div
                className="fixed inset-0 bg-black/30"
                onClick={() => setProfileSoldier(null)}
              />
              <div className="relative z-10 w-[95vw] max-w-4xl bg-background border border-border rounded-2xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="bg-gradient-to-l from-primary/15 via-primary/5 to-transparent px-5 py-3 flex items-center justify-between border-b border-border sticky top-0 z-10 bg-card">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl gradient-gold-static flex items-center justify-center shrink-0">
                      <User className="w-5 h-5 text-primary-foreground" />
                    </div>
                    <div>
                      <h2 className="font-heading text-base font-bold text-foreground">
                        {profileSoldier.name}
                      </h2>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span className="font-mono">
                          {profileSoldier.militaryNumber}
                        </span>
                        <span>•</span>
                        <span>{getUnitName(profileSoldier.unitId)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <DetailCardsCustomizationPanel
                      config={detailCardsCustom.config}
                      update={detailCardsCustom.update}
                      resetAll={detailCardsCustom.resetAll}
                      moveField={detailCardsCustom.moveField}
                      toggleHighlight={detailCardsCustom.toggleHighlight}
                      isHighlighted={detailCardsCustom.isHighlighted}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setProfileSoldier(null);
                        setPersonalFileSoldier(profileSoldier);
                      }}
                      className="gap-1.5 text-xs h-8"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      الملف الشخصي
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setProfileSoldier(null)}
                      className="h-8 w-8 p-0"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                {/* Card grid - customizable */}
                {(() => {
                  const dc = detailCardsCustom.config;
                  const gridStyle: React.CSSProperties = {
                    gridTemplateColumns: `repeat(${dc.columns}, minmax(0, 1fr))`,
                    gap: `${dc.gap}px`,
                  };
                  return (
                    <div className="p-6 grid" style={gridStyle}>
                      {detailFields.map((f, i) => (
                        <div
                          key={i}
                          className={`text-center shadow-sm hover:shadow-md transition-shadow ${!dc.cardBgColor ? "bg-card border-border" : ""}`}
                          style={{
                            padding: `${dc.cardPadding}px`,
                            borderRadius: `${dc.borderRadius}px`,
                            backgroundColor: dc.cardBgColor || undefined,
                            borderColor: dc.cardBorderColor || undefined,
                            borderWidth: "1px",
                            borderStyle: "solid",
                          }}
                        >
                          <p
                            className={`font-medium mb-3 ${!dc.labelColor ? "text-primary" : ""}`}
                            style={{
                              fontSize: `${dc.labelFontSize}px`,
                              color: dc.labelColor || undefined,
                            }}
                          >
                            {f.label}
                          </p>
                          {(() => {
                            const highlighted = detailCardsCustom.isHighlighted(
                              f._key,
                            );
                            const hlColor = dc.highlightColor || "#fbbf24";
                            if (highlighted && f.value !== "—") {
                              return (
                                <span
                                  className="inline-flex px-4 py-1.5 font-semibold rounded-full"
                                  style={{
                                    fontSize: `${dc.valueFontSize}px`,
                                    backgroundColor: hlColor,
                                    color: "#000",
                                  }}
                                >
                                  {f.value}
                                </span>
                              );
                            }
                            if (f.secStatus && f.value !== "—") {
                              return (
                                <span
                                  className={`inline-flex px-4 py-1.5 font-semibold border rounded-full ${statusConfig[f.value as SecurityStatus]?.color || ""}`}
                                  style={{
                                    fontSize: `${dc.valueFontSize}px`,
                                    color: dc.valueColor || undefined,
                                  }}
                                >
                                  {f.value}
                                </span>
                              );
                            }
                            if (f.fitPct != null) {
                              return (
                                <Badge
                                  variant={
                                    f.fitPct >= 50 ? "default" : "destructive"
                                  }
                                  className="px-4 py-1.5"
                                  style={{ fontSize: `${dc.valueFontSize}px` }}
                                >
                                  {f.value}
                                </Badge>
                              );
                            }
                            if (f.badge && f.value !== "—") {
                              return (
                                <Badge
                                  variant="outline"
                                  className="px-4 py-1.5"
                                  style={{ fontSize: `${dc.valueFontSize}px` }}
                                >
                                  {f.value}
                                </Badge>
                              );
                            }
                            return (
                              <p
                                className={`${f.bold ? "font-bold" : ""} ${f.mono ? "font-mono" : ""} ${!dc.valueColor ? "text-foreground" : ""} font-semibold`}
                                style={{
                                  fontSize: `${f.bold ? dc.valueFontSize + 2 : dc.valueFontSize}px`,
                                  color: dc.valueColor || undefined,
                                }}
                              >
                                {f.value}
                              </p>
                            );
                          })()}
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>
            </div>
          );
        })()}

      {/* ═══════ PERSONAL FILE - FULL WINDOW WITH CHARTS ═══════ */}
      {personalFileSoldier &&
        (() => {
          const s = personalFileSoldier;
          const profile = getSoldierProfile(s);
          const secRec = profile.sec;
          const litEnroll = litEnrollments.filter((e) => e.soldierId === s.id);

          // Chart data
          const fitChartData = profile.fit
            .slice()
            .reverse()
            .map((t: any) => ({
              date: t.date,
              "النسبة العامة": t.overallPercent || 0,
              ضغط: t.pushUpsPercent || 0,
              بطن: t.sitUpsPercent || 0,
              عقلة: t.pullUpsPercent || 0,
              جري: t.runPercent || 0,
            }));

          const shootChartData = profile.shoot
            .slice()
            .reverse()
            .map((t: any) => {
              const type = shootingTypes.find(
                (st) => st.id === t.shootingTypeId,
              );
              return {
                date: t.date,
                name: type?.name || "—",
                score: t.score,
                max: type?.maxScore || 100,
              };
            });

          const shootProgressData = shootChartData.map((d: any) => ({
            date: d.date,
            percent: d.max ? Math.round((d.score / d.max) * 100) : 0,
          }));

          const medClinicData = [
            {
              name: "لجنة عليا",
              value: visits.filter(
                (v) => v.soldierId === s.id && v.clinic === "لجنة عليا",
              ).length,
            },
            {
              name: "خارجية",
              value: visits.filter(
                (v) => v.soldierId === s.id && v.clinic === "خارجية",
              ).length,
            },
            {
              name: "داخلية",
              value: visits.filter(
                (v) => v.soldierId === s.id && v.clinic === "داخلية",
              ).length,
            },
            {
              name: "طوارئ",
              value: visits.filter(
                (v) => v.soldierId === s.id && v.clinic === "طوارئ",
              ).length,
            },
          ].filter((d) => d.value > 0);

          const medMonthlyData = (() => {
            const months: Record<string, number> = {};
            profile.med.forEach((v: any) => {
              const m = v.date?.substring(0, 7);
              if (m) months[m] = (months[m] || 0) + 1;
            });
            return Object.entries(months)
              .sort()
              .map(([m, c]) => ({ month: m, count: c }));
          })();

          return (
            <div
              className="fixed inset-0 z-[100] bg-background overflow-y-auto print-profile"
              dir="rtl"
            >
              {/* Sticky header */}
              <div className="sticky top-0 z-10 bg-gradient-to-l from-primary/15 via-primary/5 to-background border-b border-border px-6 py-4 no-print">
                <div className="flex items-center gap-4 max-w-7xl mx-auto">
                  <div className="relative w-16 h-16 rounded-2xl gradient-gold-static flex items-center justify-center shrink-0 shadow-lg">
                    <User className="w-8 h-8 text-primary-foreground" />
                    <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 text-[8px] font-bold bg-primary text-primary-foreground px-1.5 py-0.5 rounded-full whitespace-nowrap">
                      ملف شخصي
                    </span>
                  </div>
                  <div className="flex-1">
                    <h2 className="font-heading text-xl font-bold text-foreground">
                      {s.name}
                    </h2>
                    <div className="flex items-center gap-3 mt-0.5 text-sm text-muted-foreground">
                      <span className="font-mono">{s.militaryNumber}</span>
                      {s.registryNumber && (
                        <>
                          <span>•</span>
                          <span>سجل: {s.registryNumber}</span>
                        </>
                      )}
                    </div>
                    {s.arrivalDate && (
                      <p className="text-xs text-muted-foreground mt-0.5">
                        تاريخ الوصول: {s.arrivalDate}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    {[
                      {
                        icon: Shield,
                        count: secRec && secRec.status !== "غير متابع" ? 1 : 0,
                        color: "text-orange-500 bg-orange-500/10",
                        label: "أمن",
                      },
                      {
                        icon: Stethoscope,
                        count: profile.med.length,
                        color: "text-red-500 bg-red-500/10",
                        label: "طبي",
                      },
                      {
                        icon: Dumbbell,
                        count: profile.fit.length,
                        color: "text-emerald-500 bg-emerald-500/10",
                        label: "لياقة",
                      },
                      {
                        icon: Crosshair,
                        count: profile.shoot.length,
                        color: "text-sky-500 bg-sky-500/10",
                        label: "رماية",
                      },
                      {
                        icon: AlertTriangle,
                        count: profile.punish.length,
                        color: "text-amber-500 bg-amber-500/10",
                        label: "جزاء",
                      },
                      {
                        icon: GraduationCap,
                        count: litEnroll.length,
                        color: "text-purple-500 bg-purple-500/10",
                        label: "محو أمية",
                      },
                      {
                        icon: HandHeart,
                        count: socialRecords.filter((r) => r.soldierId === s.id)
                          .length,
                        color: "text-rose-500 bg-rose-500/10",
                        label: "اجتماعية",
                      },
                    ].map((q, i) => (
                      <div key={i} className="text-center">
                        <div
                          className={`w-9 h-9 rounded-xl ${q.color} flex items-center justify-center mx-auto mb-0.5`}
                        >
                          <q.icon className="w-4 h-4" />
                        </div>
                        <p className="text-xs font-bold text-foreground">
                          {q.count}
                        </p>
                        <p className="text-[9px] text-muted-foreground">
                          {q.label}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center gap-2 no-print">
                    <ProfileCustomizationPanel
                      config={profileCustom.config}
                      update={profileCustom.update}
                      resetAll={profileCustom.resetAll}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.print()}
                      className="gap-1.5 text-xs h-8"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      طباعة
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPersonalFileSoldier(null)}
                      className="gap-1.5 shrink-0"
                    >
                      <X className="w-4 h-4" />
                      إغلاق
                    </Button>
                  </div>
                </div>
              </div>

              <div
                className="max-w-7xl mx-auto p-6 print-content"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: `${profileCustom.config.sectionGap}px`,
                }}
              >
                {/* ── Print-only summary header ── */}
                <div className="hidden print-summary">
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      borderBottom: "2px solid #333",
                      paddingBottom: "4px",
                      marginBottom: "4px",
                    }}
                  >
                    <div>
                      <h1
                        style={{ fontSize: "14px", fontWeight: 900, margin: 0 }}
                      >
                        {s.name}
                      </h1>
                      <p style={{ fontSize: "9px", margin: 0, color: "#555" }}>
                        رقم عسكري: {s.militaryNumber}{" "}
                        {s.registryNumber ? `| سجل: ${s.registryNumber}` : ""}{" "}
                        {s.arrivalDate ? `| وصول: ${s.arrivalDate}` : ""}
                      </p>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        gap: "8px",
                        fontSize: "8px",
                        fontWeight: 700,
                      }}
                    >
                      {[
                        { label: "طبي", count: profile.med.length },
                        { label: "لياقة", count: profile.fit.length },
                        { label: "رماية", count: profile.shoot.length },
                        { label: "جزاء", count: profile.punish.length },
                        { label: "لجنة", count: profile.dis.length },
                      ]
                        .filter((x) => x.count > 0)
                        .map((x, i) => (
                          <span
                            key={i}
                            style={{
                              border: "1px solid #999",
                              borderRadius: "3px",
                              padding: "1px 4px",
                            }}
                          >
                            {x.label}: {x.count}
                          </span>
                        ))}
                      <span
                        style={{
                          border: "1px solid #999",
                          borderRadius: "3px",
                          padding: "1px 4px",
                        }}
                      >
                        أمن: {secRec?.status || "غير متابع"}
                      </span>
                    </div>
                  </div>
                </div>
                {/* ── Personal data grid ── */}
                <div
                  className={`bg-card border border-border/80 shadow-lg ${!profileCustom.config.sectionBgColor ? "" : ""}`}
                  style={profileCustom.getSectionStyle()}
                >
                  <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                    <User className="w-4 h-4 text-primary" />
                    البيانات الشخصية
                  </h3>
                  <div
                    className="grid gap-2 print-personal-grid"
                    style={{
                      gridTemplateColumns: `repeat(${profileCustom.config.dataColumns}, minmax(0, 1fr))`,
                    }}
                  >
                    {[
                      { label: "الوحدة", value: getUnitName(s.unitId) },
                      {
                        label: "الجناح/الكتيبة",
                        value: getSubUnitName(s.unitId, s.subUnitId),
                      },
                      { label: "العنبر", value: getBarracksName(s.barracksId) },
                      { label: "السلاح", value: displayName(s.weapon) },
                      { label: "التخصص", value: displayName(s.specialization) },
                      {
                        label: "الديانة",
                        value: displayMapped(s.religion, religionLabels),
                      },
                      {
                        label: "المحافظة",
                        value: apiToGovernorate(displayName(s.governorate)),
                      },
                      {
                        label: "الحالة الاجتماعية",
                        value: displayMapped(s.maritalStatus, maritalLabels),
                      },
                      {
                        label: "الحالة الاقتصادية",
                        value: displayMapped(s.economicStatus, economicLabels),
                      },
                      {
                        label: "التمام",
                        value: getAttName(s.attendanceTypeId) || "—",
                      },
                      {
                        label: "التمام الفرعي",
                        value: s.secondaryAttendance || "—",
                      },
                      { label: "الدفعة", value: getPhaseName(s.phaseId) },
                      {
                        label: "وحدة الترحيل",
                        value: displayName(s.transferUnit),
                      },
                      { label: "تاريخ الترحيل", value: s.transferDate || "—" },
                      {
                        label: "تاريخ الوصول",
                        value:
                          s.arrivalDate || s.createdAt?.split("T")[0] || "—",
                      },
                    ].map((f, i) => (
                      <div
                        key={i}
                        className={`bg-muted/50 border border-border ${!profileCustom.config.itemBgColor ? "" : ""}`}
                        style={profileCustom.getItemStyle()}
                      >
                        <p
                          className="text-muted-foreground mb-0.5"
                          style={profileCustom.getLabelStyle()}
                        >
                          {f.label}
                        </p>
                        <p
                          className="font-medium text-foreground truncate"
                          style={profileCustom.getValueStyle()}
                        >
                          {f.value}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* ── Security + Punishments side-by-side ── */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 print-pair">
                  <div
                    className="bg-card border border-border/80 shadow-lg print-section"
                    style={profileCustom.getSectionStyle()}
                  >
                    <h3 className="text-sm font-bold text-foreground mb-2 flex items-center gap-2">
                      <Shield className="w-4 h-4 text-primary" />
                      الحالة الأمنية
                    </h3>
                    <div
                      className="flex items-center gap-3 bg-muted/50 border border-border"
                      style={profileCustom.getItemStyle()}
                    >
                      <Badge
                        variant={
                          secRec?.status === "متابع"
                            ? "destructive"
                            : "secondary"
                        }
                        className="text-xs"
                      >
                        {secRec?.status || "غير متابع"}
                      </Badge>
                      {secRec?.notes && (
                        <span className="text-sm text-muted-foreground">
                          {secRec.notes}
                        </span>
                      )}
                    </div>
                  </div>

                  <div
                    className="bg-card border border-border/80 shadow-lg print-section"
                    style={profileCustom.getSectionStyle()}
                  >
                    <h3 className="text-sm font-bold text-foreground mb-2 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-600" />
                      الجزاءات{" "}
                      <Badge variant="secondary" className="text-[10px]">
                        {profile.punish.length}
                      </Badge>
                    </h3>
                    {profile.punish.length > 0 ? (
                      <div className="grid grid-cols-1 gap-2">
                        {profile.punish.map((p: any) => (
                          <div
                            key={p.id}
                            className="bg-muted/50 border border-border print-item"
                            style={profileCustom.getItemStyle()}
                          >
                            <div className="flex items-center justify-between mb-1">
                              <Badge
                                variant="destructive"
                                className="text-[10px]"
                              >
                                {p.punishmentType}
                              </Badge>
                              <span className="text-[11px] text-muted-foreground font-mono">
                                {p.date}
                              </span>
                            </div>
                            <p className="text-xs text-foreground">
                              {p.reason}
                            </p>
                            {p.notes && (
                              <p className="text-[11px] text-muted-foreground mt-0.5">
                                {p.notes}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        لا توجد جزاءات
                      </p>
                    )}
                  </div>
                </div>

                {/* ── Medical with chart ── */}
                <div
                  className="bg-card border border-border/80 shadow-lg print-section"
                  style={profileCustom.getSectionStyle()}
                >
                  <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                    <Stethoscope className="w-4 h-4 text-destructive" />
                    السجل الطبي{" "}
                    <Badge variant="secondary" className="text-[10px]">
                      {profile.med.length}
                    </Badge>
                  </h3>
                  {profile.med.length > 0 ? (
                    <>
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
                        {medMonthlyData.length > 1 && (
                          <div className="bg-muted/20 rounded-xl border border-border/50 p-3 no-print">
                            <p className="text-xs font-bold text-muted-foreground mb-2 text-center">
                              الزيارات الشهرية
                            </p>
                            <ResponsiveContainer width="100%" height={180}>
                              <BarChart data={medMonthlyData}>
                                <CartesianGrid
                                  strokeDasharray="3 3"
                                  stroke="hsl(var(--border))"
                                />
                                <XAxis
                                  dataKey="month"
                                  tick={{ fontSize: 10 }}
                                />
                                <YAxis
                                  tick={{ fontSize: 10 }}
                                  allowDecimals={false}
                                />
                                <Tooltip />
                                <Bar
                                  dataKey="count"
                                  fill="hsl(var(--primary))"
                                  radius={[4, 4, 0, 0]}
                                  name="زيارات"
                                />
                              </BarChart>
                            </ResponsiveContainer>
                          </div>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-2 print-med-grid">
                        {profile.med.map((v: any) => {
                          const fields = getMedicalVisitRows(v);

                          return (
                            <div
                              key={v.id}
                              className="bg-muted/50 border border-border print-item"
                              style={profileCustom.getItemStyle()}
                            >
                              <div className="flex items-center justify-between mb-1">
                                <Badge
                                  variant="outline"
                                  className="text-[10px]"
                                >
                                  {v.clinic}
                                </Badge>
                                <span className="text-[11px] text-muted-foreground font-mono">
                                  {v.date}
                                </span>
                              </div>
                              <div className="space-y-0.5">
                                {fields.map((field) => (
                                  <p
                                    key={field.label}
                                    className="text-[11px] text-muted-foreground"
                                  >
                                    <span className="font-medium text-foreground">
                                      {field.label}:{" "}
                                    </span>
                                    {field.value || "—"}
                                  </p>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      لا توجد زيارات
                    </p>
                  )}
                </div>

                {/* ── Dismissals ── */}
                {profile.dis.length > 0 && (
                  <div
                    className="bg-card border border-border/80 shadow-lg print-section"
                    style={profileCustom.getSectionStyle()}
                  >
                    <h3 className="text-sm font-bold text-foreground mb-2 flex items-center gap-2">
                      <FileText className="w-4 h-4 text-primary" />
                      اللجنة العليا{" "}
                      <Badge variant="secondary" className="text-[10px]">
                        {profile.dis.length}
                      </Badge>
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {profile.dis.map((d: any) => (
                        <div
                          key={d.id}
                          className="bg-muted/50 border border-border print-item"
                          style={profileCustom.getItemStyle()}
                        >
                          <div className="flex items-center justify-between mb-1">
                            {d.result ? (
                              <Badge variant="default" className="text-[10px]">
                                {d.result}
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="text-[10px]">
                                منتظر
                              </Badge>
                            )}
                            <span className="text-[11px] text-muted-foreground font-mono">
                              {d.scheduledDate}
                            </span>
                          </div>
                          <p className="text-xs text-foreground">{d.reason}</p>
                          {d.notes && (
                            <p className="text-[11px] text-muted-foreground mt-0.5">
                              {d.notes}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ── Fitness with chart ── */}
                <div
                  className="bg-card border border-border/80 shadow-lg print-section"
                  style={profileCustom.getSectionStyle()}
                >
                  <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                    <Dumbbell className="w-4 h-4 text-emerald-600" />
                    اختبارات اللياقة{" "}
                    <Badge variant="secondary" className="text-[10px]">
                      {profile.fit.length}
                    </Badge>
                  </h3>
                  {profile.fit.length > 0 ? (
                    <>
                      {fitChartData.length > 0 && (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
                          <div className="bg-muted/20 rounded-xl border border-border/50 p-3 no-print">
                            <p className="text-xs font-bold text-muted-foreground mb-2 text-center">
                              تطور النسبة العامة
                            </p>
                            <ResponsiveContainer width="100%" height={200}>
                              <LineChart data={fitChartData}>
                                <CartesianGrid
                                  strokeDasharray="3 3"
                                  stroke="hsl(var(--border))"
                                />
                                <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                                <YAxis
                                  domain={[0, 100]}
                                  tick={{ fontSize: 10 }}
                                />
                                <Tooltip />
                                <Line
                                  type="monotone"
                                  dataKey="النسبة العامة"
                                  stroke="hsl(var(--primary))"
                                  strokeWidth={2}
                                  dot={{ r: 4 }}
                                />
                              </LineChart>
                            </ResponsiveContainer>
                          </div>
                          <div className="bg-muted/20 rounded-xl border border-border/50 p-3 no-print">
                            <p className="text-xs font-bold text-muted-foreground mb-2 text-center">
                              تفاصيل التمارين
                            </p>
                            <ResponsiveContainer width="100%" height={200}>
                              <LineChart data={fitChartData}>
                                <CartesianGrid
                                  strokeDasharray="3 3"
                                  stroke="hsl(var(--border))"
                                />
                                <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                                <YAxis
                                  domain={[0, 100]}
                                  tick={{ fontSize: 10 }}
                                />
                                <Tooltip />
                                <Legend wrapperStyle={{ fontSize: 10 }} />
                                <Line
                                  type="monotone"
                                  dataKey="ضغط"
                                  stroke="#22c55e"
                                  strokeWidth={1.5}
                                  dot={{ r: 3 }}
                                />
                                <Line
                                  type="monotone"
                                  dataKey="بطن"
                                  stroke="#3b82f6"
                                  strokeWidth={1.5}
                                  dot={{ r: 3 }}
                                />
                                <Line
                                  type="monotone"
                                  dataKey="عقلة"
                                  stroke="#f59e0b"
                                  strokeWidth={1.5}
                                  dot={{ r: 3 }}
                                />
                                <Line
                                  type="monotone"
                                  dataKey="جري"
                                  stroke="#ef4444"
                                  strokeWidth={1.5}
                                  dot={{ r: 3 }}
                                />
                              </LineChart>
                            </ResponsiveContainer>
                          </div>
                        </div>
                      )}
                      <div className="grid grid-cols-2 gap-1.5 print-fit-grid">
                        {profile.fit.map((t: any) => (
                          <div
                            key={t.id}
                            className="flex items-center gap-3 bg-muted/50 border border-border px-3 py-1.5 print-item"
                            style={profileCustom.getItemStyle()}
                          >
                            <span className="text-[11px] text-muted-foreground font-mono shrink-0">
                              {t.date}
                            </span>
                            {t.overallPercent != null && (
                              <Badge
                                variant={
                                  t.overallPercent >= 50
                                    ? "default"
                                    : "destructive"
                                }
                                className="text-[10px] shrink-0"
                              >
                                {t.overallPercent}%
                              </Badge>
                            )}
                            <div className="flex items-center gap-4 flex-1 justify-center text-xs">
                              <span>
                                <span className="text-muted-foreground">
                                  ضغط
                                </span>{" "}
                                <strong className="text-foreground">
                                  {t.pushUps}
                                </strong>
                              </span>
                              <span>
                                <span className="text-muted-foreground">
                                  بطن
                                </span>{" "}
                                <strong className="text-foreground">
                                  {t.sitUps}
                                </strong>
                              </span>
                              <span>
                                <span className="text-muted-foreground">
                                  عقلة
                                </span>{" "}
                                <strong className="text-foreground">
                                  {t.pullUps}
                                </strong>
                              </span>
                              <span>
                                <span className="text-muted-foreground">
                                  جري
                                </span>{" "}
                                <strong className="text-foreground">
                                  {Math.floor(t.runTimeSeconds / 60)}:
                                  {String(t.runTimeSeconds % 60).padStart(
                                    2,
                                    "0",
                                  )}
                                </strong>
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      لا توجد اختبارات
                    </p>
                  )}
                </div>

                {/* ── Shooting with chart ── */}
                <div
                  className="bg-card border border-border/80 shadow-lg print-section"
                  style={profileCustom.getSectionStyle()}
                >
                  <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                    <Crosshair className="w-4 h-4 text-sky-600" />
                    اختبارات الرماية{" "}
                    <Badge variant="secondary" className="text-[10px]">
                      {profile.shoot.length}
                    </Badge>
                  </h3>
                  {profile.shoot.length > 0 ? (
                    <>
                      {shootChartData.length > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4 no-print">
                          <div className="bg-muted/20 rounded-xl border border-border/50 p-3">
                            <p className="text-xs font-bold text-muted-foreground mb-2 text-center">
                              تطور درجات الرماية
                            </p>
                            <ResponsiveContainer width="100%" height={200}>
                              <BarChart data={shootChartData}>
                                <CartesianGrid
                                  strokeDasharray="3 3"
                                  stroke="hsl(var(--border))"
                                />
                                <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                                <YAxis tick={{ fontSize: 10 }} />
                                <Tooltip
                                  formatter={(val: any, name: string) => [
                                    val,
                                    name === "score" ? "الدرجة" : name,
                                  ]}
                                />
                                <Bar
                                  dataKey="score"
                                  fill="#3b82f6"
                                  radius={[4, 4, 0, 0]}
                                  name="الدرجة"
                                />
                              </BarChart>
                            </ResponsiveContainer>
                          </div>
                          <div className="bg-muted/20 rounded-xl border border-border/50 p-3">
                            <p className="text-xs font-bold text-muted-foreground mb-2 text-center">
                              هل تحسن؟ (نسبة الدرجة %)
                            </p>
                            <ResponsiveContainer width="100%" height={200}>
                              <LineChart data={shootProgressData}>
                                <CartesianGrid
                                  strokeDasharray="3 3"
                                  stroke="hsl(var(--border))"
                                />
                                <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                                <YAxis
                                  domain={[0, 100]}
                                  tick={{ fontSize: 10 }}
                                />
                                <Tooltip
                                  formatter={(val: any) => [
                                    `${val}%`,
                                    "النسبة",
                                  ]}
                                />
                                <Line
                                  type="monotone"
                                  dataKey="percent"
                                  stroke="#22c55e"
                                  strokeWidth={2.5}
                                  dot={{ r: 4, fill: "#22c55e" }}
                                  activeDot={{ r: 6 }}
                                  name="النسبة"
                                />
                              </LineChart>
                            </ResponsiveContainer>
                          </div>
                        </div>
                      )}
                      <div className="grid grid-cols-2 gap-1.5 print-shoot-grid">
                        {profile.shoot.map((t: any) => {
                          const type = shootingTypes.find(
                            (st) => st.id === t.shootingTypeId,
                          );
                          return (
                            <div
                              key={t.id}
                              className="flex items-center gap-3 bg-muted/50 border border-border px-3 py-1.5 print-item"
                            >
                              <span className="text-[11px] text-muted-foreground font-mono shrink-0">
                                {t.date}
                              </span>
                              <div className="flex items-center gap-4 flex-1 justify-center text-xs">
                                <span className="text-xs font-medium text-foreground">
                                  {type?.name || "—"}
                                </span>
                                <Badge
                                  variant="outline"
                                  className="text-[10px] font-mono"
                                >
                                  {t.score}/{type?.maxScore || "?"}
                                </Badge>
                                <span className="text-[11px] text-muted-foreground">
                                  {type ? getGrade(t.score, type) : ""}
                                </span>
                              </div>
                              {t.notes && (
                                <span className="text-[11px] text-muted-foreground shrink-0">
                                  ملاحظات: {t.notes}
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      لا توجد اختبارات
                    </p>
                  )}
                </div>

                {/* ── Literacy + Social side-by-side ── */}
                {(() => {
                  const soldierSocial = socialRecords.filter(
                    (r) => r.soldierId === s.id,
                  );
                  if (litEnroll.length === 0 && soldierSocial.length === 0)
                    return null;
                  return (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 print-pair">
                      {litEnroll.length > 0 && (
                        <div
                          className="bg-card border border-border/80 shadow-lg print-section"
                          style={profileCustom.getSectionStyle()}
                        >
                          <h3 className="text-sm font-bold text-foreground mb-2 flex items-center gap-2">
                            <GraduationCap className="w-4 h-4 text-purple-600" />
                            محو الأمية{" "}
                            <Badge variant="secondary" className="text-[10px]">
                              {litEnroll.length}
                            </Badge>
                          </h3>
                          <div className="grid grid-cols-1 gap-2">
                            {litEnroll.map((e: any) => {
                              const course = litCourses.find(
                                (c) => c.id === e.courseId,
                              );
                              return (
                                <div
                                  key={e.id}
                                  className="bg-muted/50 border border-border print-item"
                                  style={profileCustom.getItemStyle()}
                                >
                                  <div className="flex items-center justify-between mb-1">
                                    <span className="text-xs font-medium text-foreground">
                                      {course?.name || "—"}
                                    </span>
                                    <Badge
                                      variant="outline"
                                      className="text-[10px]"
                                    >
                                      {e.status}
                                    </Badge>
                                  </div>
                                  <div className="flex gap-3 text-[11px] text-muted-foreground">
                                    {e.readingLevel && (
                                      <span>قراءة: {e.readingLevel}</span>
                                    )}
                                    {e.writingLevel && (
                                      <span>كتابة: {e.writingLevel}</span>
                                    )}
                                    {e.readingWritingLevel && (
                                      <span>
                                        قراءة وكتابة: {e.readingWritingLevel}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {soldierSocial.length > 0 && (
                        <div
                          className="bg-card border border-border/80 shadow-lg print-section"
                          style={profileCustom.getSectionStyle()}
                        >
                          <h3 className="text-sm font-bold text-foreground mb-2 flex items-center gap-2">
                            <HandHeart className="w-4 h-4 text-rose-500" />
                            الحالات الاجتماعية{" "}
                            <Badge variant="secondary" className="text-[10px]">
                              {soldierSocial.length}
                            </Badge>
                          </h3>
                          <div className="grid grid-cols-1 gap-2">
                            {soldierSocial
                              .slice()
                              .sort((a, b) =>
                                (b.date || "").localeCompare(a.date || ""),
                              )
                              .map((r: any) => {
                                const type = socialTypes.find(
                                  (t) => t.id === r.statusTypeId,
                                );
                                return (
                                  <div
                                    key={r.id}
                                    className="bg-muted/50 border border-border print-item"
                                    style={profileCustom.getItemStyle()}
                                  >
                                    <div className="flex items-center justify-between mb-1">
                                      <Badge
                                        variant="outline"
                                        className="text-[10px] border-rose-500/30 text-rose-600"
                                      >
                                        {type?.name || "—"}
                                      </Badge>
                                      <span className="text-[11px] text-muted-foreground font-mono">
                                        {r.date}
                                      </span>
                                    </div>
                                    {r.notes && (
                                      <p className="text-xs text-foreground">
                                        {r.notes}
                                      </p>
                                    )}
                                  </div>
                                );
                              })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* ── Supply distributions ── */}
                {(() => {
                  const soldierDists = supplyDistributions.filter(
                    (d) => d.soldierId === s.id,
                  );
                  if (supplyItems.length === 0) return null;
                  const receivedCount = soldierDists.filter(
                    (d) => d.distributed,
                  ).length;
                  return (
                    <div
                      className="bg-card border border-border/80 shadow-lg print-section"
                      style={profileCustom.getSectionStyle()}
                    >
                      <h3 className="text-sm font-bold text-foreground mb-2 flex items-center gap-2">
                        <Warehouse className="w-4 h-4 text-cyan-600" />
                        المهمات والتجهيزات
                        <Badge variant="secondary" className="text-[10px]">
                          {receivedCount}/{supplyItems.length}
                        </Badge>
                      </h3>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                        {supplyItems.map((item) => {
                          const dist = soldierDists.find(
                            (d) => d.supplyItemId === item.id,
                          );
                          const got = !!dist?.distributed;
                          return (
                            <div
                              key={item.id}
                              className="bg-muted/50 border border-border flex items-center justify-between print-item"
                              style={profileCustom.getItemStyle()}
                            >
                              <span className="text-xs text-foreground">
                                {item.name}
                              </span>
                              {got ? (
                                <Badge
                                  variant="default"
                                  className="text-[10px] gap-1"
                                >
                                  <CheckCircle className="w-3 h-3" />
                                  مستلم
                                </Badge>
                              ) : (
                                <Badge
                                  variant="outline"
                                  className="text-[10px] gap-1"
                                >
                                  <XCircle className="w-3 h-3" />
                                  لم يستلم
                                </Badge>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}

                {/* ── Serums ── */}
                {(() => {
                  const soldierSerums = serumRecords.filter((r) =>
                    r.soldierIds.includes(s.id),
                  );
                  if (soldierSerums.length === 0) return null;
                  return (
                    <div
                      className="bg-card border border-border/80 shadow-lg print-section"
                      style={profileCustom.getSectionStyle()}
                    >
                      <h3 className="text-sm font-bold text-foreground mb-2 flex items-center gap-2">
                        <Heart className="w-4 h-4 text-pink-600" />
                        الأمصال والتطعيمات{" "}
                        <Badge variant="secondary" className="text-[10px]">
                          {soldierSerums.length}
                        </Badge>
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {soldierSerums
                          .slice()
                          .sort((a, b) =>
                            (b.date || "").localeCompare(a.date || ""),
                          )
                          .map((r) => (
                            <div
                              key={r.id}
                              className="bg-muted/50 border border-border print-item"
                              style={profileCustom.getItemStyle()}
                            >
                              <div className="flex items-center justify-between mb-1">
                                <Badge
                                  variant="outline"
                                  className="text-[10px] border-pink-500/30 text-pink-600"
                                >
                                  {r.serumType}
                                </Badge>
                                <span className="text-[11px] text-muted-foreground font-mono">
                                  {r.date}
                                </span>
                              </div>
                              {r.notes && (
                                <p className="text-[11px] text-muted-foreground">
                                  {r.notes}
                                </p>
                              )}
                            </div>
                          ))}
                      </div>
                    </div>
                  );
                })()}

                {/* ── Blood donations ── */}
                {(() => {
                  const soldierBlood = bloodDonations.filter((r) =>
                    r.soldierIds.includes(s.id),
                  );
                  if (soldierBlood.length === 0) return null;
                  return (
                    <div
                      className="bg-card border border-border/80 shadow-lg print-section"
                      style={profileCustom.getSectionStyle()}
                    >
                      <h3 className="text-sm font-bold text-foreground mb-2 flex items-center gap-2">
                        <Heart className="w-4 h-4 text-red-600" />
                        التبرع بالدم{" "}
                        <Badge variant="secondary" className="text-[10px]">
                          {soldierBlood.length}
                        </Badge>
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {soldierBlood
                          .slice()
                          .sort((a, b) =>
                            (b.date || "").localeCompare(a.date || ""),
                          )
                          .map((r) => (
                            <div
                              key={r.id}
                              className="bg-muted/50 border border-border print-item"
                              style={profileCustom.getItemStyle()}
                            >
                              <div className="flex items-center justify-between mb-1">
                                <Badge
                                  variant="destructive"
                                  className="text-[10px]"
                                >
                                  تبرع
                                </Badge>
                                <span className="text-[11px] text-muted-foreground font-mono">
                                  {r.date}
                                </span>
                              </div>
                              {r.notes && (
                                <p className="text-[11px] text-muted-foreground">
                                  {r.notes}
                                </p>
                              )}
                            </div>
                          ))}
                      </div>
                    </div>
                  );
                })()}

                {/* ── Literacy progress detail ── */}
                {(() => {
                  const enrollIds = litEnroll.map((e) => e.id);
                  const progressRecs = litProgress.filter((p) =>
                    enrollIds.includes(p.enrollmentId),
                  );
                  if (progressRecs.length === 0) return null;
                  return (
                    <div
                      className="bg-card border border-border/80 shadow-lg print-section"
                      style={profileCustom.getSectionStyle()}
                    >
                      <h3 className="text-sm font-bold text-foreground mb-2 flex items-center gap-2">
                        <GraduationCap className="w-4 h-4 text-purple-600" />
                        تقدم محو الأمية{" "}
                        <Badge variant="secondary" className="text-[10px]">
                          {progressRecs.length}
                        </Badge>
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {progressRecs
                          .slice()
                          .sort((a, b) =>
                            (b.date || "").localeCompare(a.date || ""),
                          )
                          .map((p) => (
                            <div
                              key={p.id}
                              className="bg-muted/50 border border-border print-item"
                              style={profileCustom.getItemStyle()}
                            >
                              <div className="flex items-center justify-between mb-1">
                                <Badge
                                  variant="outline"
                                  className="text-[10px] border-purple-500/30 text-purple-600"
                                >
                                  {p.step}
                                </Badge>
                                <span className="text-[11px] text-muted-foreground font-mono">
                                  {p.date}
                                </span>
                              </div>
                              <p className="text-xs text-foreground">
                                الدرجة:{" "}
                                <strong>
                                  {p.score}/{p.maxScore}
                                </strong>
                              </p>
                              {p.notes && (
                                <p className="text-[11px] text-muted-foreground">
                                  {p.notes}
                                </p>
                              )}
                            </div>
                          ))}
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          );
        })()}

      {/* ═══════ FITNESS DETAIL DIALOG ═══════ */}
      <Dialog
        open={!!fitDetailSoldier}
        onOpenChange={() => setFitDetailSoldier(null)}
      >
        <DialogContent
          className="max-w-3xl max-h-[90vh] overflow-y-auto p-0"
          dir="rtl"
        >
          {fitDetailSoldier &&
            (() => {
              const allTests = [...(leaderFitnessDetailTests ?? [])]
                .sort((a, b) => a.date.localeCompare(b.date));

              const chartData = allTests
                .filter((t) => t.overallPercent != null)
                .map((t) => ({
                  date: t.date,
                  percent: t.overallPercent,
                  pushUps: t.pushUps,
                  sitUps: t.sitUps,
                  pullUps: t.pullUps,
                }));

              const latestTest =
                allTests.length > 0 ? allTests[allTests.length - 1] : null;
              const currentLevel =
                latestTest?.overallPercent != null
                  ? latestTest.overallPercent >= 70
                    ? "أ"
                    : latestTest.overallPercent >= 50
                      ? "ب"
                      : "ج"
                  : null;
              const currentLevelColor =
                currentLevel === "أ"
                  ? "bg-emerald-500/15 text-emerald-600"
                  : currentLevel === "ب"
                    ? "bg-yellow-500/15 text-yellow-600"
                    : currentLevel === "ج"
                      ? "bg-destructive/15 text-destructive"
                      : "";

              return (
                <>
                  <DialogHeader className="p-6 pb-3 border-b border-border">
                    <DialogTitle className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                        <Dumbbell className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="font-heading text-lg font-bold text-foreground">
                            {fitDetailSoldier.name}
                          </h2>
                          {currentLevel && (
                            <span
                              className={`text-xs font-bold px-2 py-0.5 rounded-lg ${currentLevelColor}`}
                            >
                              مستوى {currentLevel}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground font-mono">
                          {fitDetailSoldier.militaryNumber} •{" "}
                          {getUnitName(fitDetailSoldier.unitId)}
                        </p>
                      </div>
                    </DialogTitle>
                  </DialogHeader>
                  <div className="p-6 space-y-6">
                    {leaderFitnessDetailLoading && (
                      <p className="text-center text-muted-foreground py-8">
                        جاري تحميل سجل اللياقة...
                      </p>
                    )}

                    {/* Charts side by side */}
                    {!leaderFitnessDetailLoading && chartData.length >= 2 && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                            <TrendingUp className="w-4 h-4 text-primary" />
                            مسار النسبة العامة
                          </h3>
                          <div className="bg-muted/20 rounded-xl border border-border/50 p-4">
                            <ResponsiveContainer width="100%" height={200}>
                              <LineChart data={chartData}>
                                <CartesianGrid
                                  strokeDasharray="3 3"
                                  stroke="hsl(var(--border))"
                                />
                                <XAxis
                                  dataKey="date"
                                  tick={{ fontSize: 10 }}
                                  stroke="hsl(var(--muted-foreground))"
                                />
                                <YAxis
                                  domain={[0, 100]}
                                  tick={{ fontSize: 10 }}
                                  stroke="hsl(var(--muted-foreground))"
                                />
                                <Tooltip
                                  contentStyle={{
                                    background: "hsl(var(--card))",
                                    border: "1px solid hsl(var(--border))",
                                    borderRadius: 8,
                                    fontSize: 12,
                                  }}
                                  formatter={(value: any) => [
                                    `${value}%`,
                                    "النسبة",
                                  ]}
                                  labelFormatter={(label) =>
                                    `التاريخ: ${label}`
                                  }
                                />
                                <Line
                                  type="monotone"
                                  dataKey="percent"
                                  stroke="hsl(var(--primary))"
                                  strokeWidth={2.5}
                                  dot={{ fill: "hsl(var(--primary))", r: 4 }}
                                  activeDot={{ r: 6 }}
                                  name="النسبة %"
                                />
                              </LineChart>
                            </ResponsiveContainer>
                          </div>
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                            <BarChart3 className="w-4 h-4 text-primary" />
                            تفاصيل التمارين
                          </h3>
                          <div className="bg-muted/20 rounded-xl border border-border/50 p-4">
                            <ResponsiveContainer width="100%" height={200}>
                              <LineChart data={chartData}>
                                <CartesianGrid
                                  strokeDasharray="3 3"
                                  stroke="hsl(var(--border))"
                                />
                                <XAxis
                                  dataKey="date"
                                  tick={{ fontSize: 10 }}
                                  stroke="hsl(var(--muted-foreground))"
                                />
                                <YAxis
                                  tick={{ fontSize: 10 }}
                                  stroke="hsl(var(--muted-foreground))"
                                />
                                <Tooltip
                                  contentStyle={{
                                    background: "hsl(var(--card))",
                                    border: "1px solid hsl(var(--border))",
                                    borderRadius: 8,
                                    fontSize: 12,
                                  }}
                                />
                                <Line
                                  type="monotone"
                                  dataKey="pushUps"
                                  stroke="#22c55e"
                                  strokeWidth={2}
                                  dot={{ r: 3 }}
                                  name="ضغط"
                                />
                                <Line
                                  type="monotone"
                                  dataKey="sitUps"
                                  stroke="#3b82f6"
                                  strokeWidth={2}
                                  dot={{ r: 3 }}
                                  name="بطن"
                                />
                                <Line
                                  type="monotone"
                                  dataKey="pullUps"
                                  stroke="#f59e0b"
                                  strokeWidth={2}
                                  dot={{ r: 3 }}
                                  name="عقلة"
                                />
                                <Legend />
                              </LineChart>
                            </ResponsiveContainer>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* All records - card style */}
                    {!leaderFitnessDetailLoading && <div>
                      <h3 className="text-sm font-bold text-foreground mb-2 flex items-center gap-2">
                        <Award className="w-4 h-4 text-primary" />
                        جميع الاختبارات
                        <Badge
                          variant="outline"
                          className="text-[10px] font-mono mr-2"
                        >
                          {allTests.length} اختبار
                        </Badge>
                      </h3>
                      <div className="space-y-3">
                        {[...allTests].reverse().map((t, idx, sortedArr) => {
                          const testNumber = sortedArr.length - idx;
                          const prev =
                            idx < sortedArr.length - 1
                              ? sortedArr[idx + 1]
                              : null;
                          return (
                            <div
                              key={t.id}
                              className="bg-card border border-border rounded-xl p-4 space-y-3"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-bold text-foreground">
                                  اختبار #{testNumber} —{" "}
                                  {new Date(t.date).toLocaleDateString("ar-EG")}
                                </span>
                                {t.overallPercent != null &&
                                  (() => {
                                    const lvl =
                                      t.overallPercent >= 70
                                        ? "أ"
                                        : t.overallPercent >= 50
                                          ? "ب"
                                          : "ج";
                                    const lvlColor =
                                      lvl === "أ"
                                        ? "text-emerald-600"
                                        : lvl === "ب"
                                          ? "text-yellow-600"
                                          : "text-destructive";
                                    return (
                                      <div className="flex items-center gap-2">
                                        <span
                                          className={`text-xs font-bold ${lvlColor}`}
                                        >
                                          مستوى {lvl}
                                        </span>
                                        <span
                                          className={`text-sm font-bold px-2.5 py-1 rounded-lg ${
                                            t.overallPercent >= 70
                                              ? "bg-emerald-500/15 text-emerald-500"
                                              : t.overallPercent >= 50
                                                ? "bg-yellow-500/15 text-yellow-500"
                                                : "bg-destructive/15 text-destructive"
                                          }`}
                                        >
                                          النسبة الإجمالية: {t.overallPercent}%
                                        </span>
                                      </div>
                                    );
                                  })()}
                              </div>

                              <div className="grid grid-cols-5 gap-2 text-center text-sm">
                                {[
                                  {
                                    label: "ضغط",
                                    value: t.pushUps,
                                    percent: t.pushUpsPercent,
                                    prevVal: prev?.pushUps,
                                  },
                                  {
                                    label: "بطن",
                                    value: t.sitUps,
                                    percent: t.sitUpsPercent,
                                    prevVal: prev?.sitUps,
                                  },
                                  {
                                    label: "عقلة",
                                    value: t.pullUps,
                                    percent: t.pullUpsPercent,
                                    prevVal: prev?.pullUps,
                                  },
                                  {
                                    label: "جري معدل",
                                    value: t.modifiedPushUps,
                                    percent: t.modifiedPushUpsPercent,
                                    prevVal: prev?.modifiedPushUps,
                                  },
                                  {
                                    label: "ضاحية",
                                    value: t.runTimeSeconds,
                                    percent: t.runPercent,
                                    prevVal: prev?.runTimeSeconds,
                                    isTime: true,
                                    lowerBetter: true,
                                  },
                                ].map((item, i) => {
                                  const hasCurrentTime = !item.isTime || item.value > 0;
                                  const hasPreviousTime = !item.isTime || (item.prevVal != null && item.prevVal > 0);
                                  const diff =
                                    prev != null && item.prevVal != null && hasCurrentTime && hasPreviousTime
                                      ? item.value - item.prevVal
                                      : null;
                                  const improved =
                                    diff != null
                                      ? item.lowerBetter
                                        ? diff < 0
                                        : diff > 0
                                      : null;
                                  return (
                                    <div
                                      key={i}
                                      className="bg-muted/30 rounded-lg p-2"
                                    >
                                      <p className="text-xs text-muted-foreground">
                                        {item.label}
                                      </p>
                                      <p className="font-bold text-foreground text-lg">
                                        {item.isTime
                                          ? item.value > 0
                                            ? `${Math.floor(item.value / 60)}:${String(item.value % 60).padStart(2, "0")}`
                                            : "—"
                                          : item.value}
                                      </p>
                                      {item.percent != null && (
                                        <p
                                          className={`text-xs font-semibold ${
                                            item.percent >= 70
                                              ? "text-emerald-500"
                                              : item.percent >= 50
                                                ? "text-yellow-500"
                                                : "text-destructive"
                                          }`}
                                        >
                                          {item.percent}%
                                        </p>
                                      )}
                                      {diff != null && diff !== 0 && (
                                        <p
                                          className={`text-[10px] flex items-center justify-center gap-0.5 ${improved ? "text-emerald-500" : "text-destructive"}`}
                                        >
                                          {improved ? (
                                            <TrendingUp className="w-3 h-3" />
                                          ) : (
                                            <span className="text-destructive">
                                              ↓
                                            </span>
                                          )}
                                          <span>
                                            تحسن{" "}
                                            {item.isTime
                                              ? `${Math.floor(Math.abs(diff) / 60)}:${String(Math.abs(diff) % 60).padStart(2, "0")}`
                                              : `${diff > 0 ? "+" : ""}${diff}`}
                                          </span>
                                        </p>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>

                              {t.notes && (
                                <p className="text-xs text-muted-foreground bg-muted/20 rounded-lg p-2">
                                  📝 {t.notes}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>}

                    {!leaderFitnessDetailLoading && allTests.length === 0 && (
                      <p className="text-center text-muted-foreground py-8">
                        لا توجد اختبارات لياقة لهذا الجندي
                      </p>
                    )}
                  </div>
                </>
              );
            })()}
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!shootDetailSoldier}
        onOpenChange={() => setShootDetailSoldier(null)}
      >
        <DialogContent
          className="max-w-3xl max-h-[90vh] overflow-y-auto p-0"
          dir="rtl"
        >
          {shootingHistoryLoading && (
            <p className="p-8 text-center text-muted-foreground">
              جاري تحميل سجل الرماية...
            </p>
          )}
          {shootDetailSoldier &&
            !shootingHistoryLoading &&
            (() => {
              const detailShootingTypes = shootingHistory
                ? shootingHistory.shootingTypes.map((type: any) => ({
                    id: String(type.shootingTypeId),
                    name: type.shootingTypeName,
                    isTrainingAuthority: type.isTrainingAuthority,
                    maxScore: type.maxScore,
                    scoreRanges: [],
                  }))
                : shootingTypes;
              const allTests = shootingHistory
                ? shootingHistory.shootingTypes
                    .flatMap((type: any) =>
                      type.tests.map((test: any) => ({
                        ...test,
                        soldierId: String(shootDetailSoldier.id),
                        shootingTypeId: String(type.shootingTypeId),
                      })),
                    )
                    .sort((a: any, b: any) => a.date.localeCompare(b.date))
                : shootingTests
                    .filter((t) => t.soldierId === shootDetailSoldier.id)
                    .sort((a, b) => a.date.localeCompare(b.date));

              // Group by type
              const byType: Record<string, typeof allTests> = {};
              allTests.forEach((t) => {
                if (!byType[t.shootingTypeId]) byType[t.shootingTypeId] = [];
                byType[t.shootingTypeId].push(t);
              });

              // Chart data - all tests chronologically
              const chartData = allTests.map((t) => {
                const type = detailShootingTypes.find(
                  (st) => st.id === t.shootingTypeId,
                );
                return {
                  date: formatDateOnly(t.date),
                  score: t.score,
                  name: type?.name || "",
                };
              });

              return (
                <>
                  <DialogHeader className="p-6 pb-3 border-b border-border">
                    <DialogTitle className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                        <Crosshair className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <h2 className="font-heading text-lg font-bold text-foreground">
                          {shootDetailSoldier.name}
                        </h2>
                        <p className="text-sm text-muted-foreground font-mono">
                          {shootDetailSoldier.militaryNumber} •{" "}
                          {getUnitName(shootDetailSoldier.unitId)}
                        </p>
                      </div>
                    </DialogTitle>
                  </DialogHeader>
                  <div className="p-6 space-y-6">
                    {/* Chart */}
                    {chartData.length >= 2 && (
                      <div>
                        <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                          <TrendingUp className="w-4 h-4 text-primary" />
                          مسار الأداء
                        </h3>
                        <div className="bg-muted/20 rounded-xl border border-border/50 p-4">
                          <ResponsiveContainer width="100%" height={220}>
                            <LineChart data={chartData}>
                              <CartesianGrid
                                strokeDasharray="3 3"
                                stroke="hsl(var(--border))"
                              />
                              <XAxis
                                dataKey="date"
                                tick={{ fontSize: 11 }}
                                stroke="hsl(var(--muted-foreground))"
                              />
                              <YAxis
                                tick={{ fontSize: 11 }}
                                stroke="hsl(var(--muted-foreground))"
                              />
                              <Tooltip
                                contentStyle={{
                                  background: "hsl(var(--card))",
                                  border: "1px solid hsl(var(--border))",
                                  borderRadius: 8,
                                  fontSize: 12,
                                }}
                                formatter={(value: any, name: any) => [
                                  value,
                                  "الدرجة",
                                ]}
                                labelFormatter={(label) => `التاريخ: ${label}`}
                              />
                              <Line
                                type="monotone"
                                dataKey="score"
                                stroke="hsl(var(--primary))"
                                strokeWidth={2.5}
                                dot={{ fill: "hsl(var(--primary))", r: 4 }}
                                activeDot={{ r: 6 }}
                              />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    )}

                    {/* Records by type */}
                    {(() => {
                      const typeGroups = detailShootingTypes.filter(
                        (st) => byType[st.id]?.length > 0,
                      );
                      return (
                        <div
                          className={
                            typeGroups.length > 1
                              ? "grid grid-cols-1 md:grid-cols-2 gap-4"
                              : ""
                          }
                        >
                          {typeGroups.map((st) => {
                            const tests = byType[st.id];
                            return (
                              <div key={st.id}>
                                <h3 className="text-sm font-bold text-foreground mb-2 flex items-center gap-2">
                                  <Award className="w-4 h-4 text-primary" />
                                  {st.name}
                                  <Badge
                                    variant="outline"
                                    className="text-[10px] font-mono mr-2"
                                  >
                                    {tests.length} اختبار
                                  </Badge>
                                </h3>
                                <div className="space-y-1.5">
                                  {[...tests].reverse().map((t) => {
                                    const g = t.grade || getGrade(t.score, st);
                                    const gColor =
                                      g === "ممتاز"
                                        ? "text-emerald-600"
                                        : g === "جيد جداً"
                                          ? "text-emerald-500"
                                          : g === "جيد"
                                            ? "text-sky-500"
                                            : g === "مقبول"
                                              ? "text-amber-500"
                                              : g === "ضعيف"
                                                ? "text-destructive"
                                                : "";
                                    return (
                                      <div
                                        key={t.id}
                                        className="p-2.5 rounded-xl bg-muted/30 border border-border/50 flex items-center justify-between"
                                      >
                                        <div className="flex items-center gap-3">
                                          <Badge
                                            variant="outline"
                                            className="text-[10px] font-mono"
                                          >
                                            {t.score}/{st.maxScore}
                                          </Badge>
                                          <span
                                            className={`text-xs font-medium ${gColor}`}
                                          >
                                            {g}
                                          </span>
                                          {t.notes && (
                                            <span className="text-[11px] text-muted-foreground">
                                              • {t.notes}
                                            </span>
                                          )}
                                        </div>
                                        <span className="text-[11px] text-muted-foreground font-mono">
                                          {formatDateOnly(t.date)}
                                        </span>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })()}

                    {allTests.length === 0 && (
                      <p className="text-center text-muted-foreground py-8">
                        لا توجد اختبارات رماية لهذا الجندي
                      </p>
                    )}
                  </div>
                </>
              );
            })()}
        </DialogContent>
      </Dialog>

      {/* ═══════ MEDICAL HISTORY DIALOG ═══════ */}
      <Dialog
        open={!!medHistorySoldier}
        onOpenChange={() => setMedHistorySoldier(null)}
      >
        <DialogContent
          dir="rtl"
          className="max-w-3xl max-h-[85vh] overflow-y-auto"
        >
          <DialogHeader>
            <div className="flex items-start justify-between gap-2">
              <div>
                <DialogTitle className="flex items-center gap-2">
                  <Stethoscope className="w-5 h-5 text-primary" />
                  السجل الطبي -{" "}
                  {medicalHistory?.soldier.name ||
                    (medHistorySoldier
                      ? soldiers.find((s) => s.id === medHistorySoldier)
                          ?.name || ""
                      : "")}
                </DialogTitle>
                {medHistorySoldier &&
                  (() => {
                    const s = soldiers.find((s) => s.id === medHistorySoldier);
                    if (medicalHistory?.soldier) {
                      return (
                        <p className="text-xs text-muted-foreground mt-1">
                          {medicalHistory.soldier.militaryNumber} •{" "}
                          {medicalHistory.soldier.unitName || "—"}
                        </p>
                      );
                    }
                    return s ? (
                      <p className="text-xs text-muted-foreground mt-1">
                        {s.militaryNumber} • {getUnitName(s.unitId)}
                      </p>
                    ) : null;
                  })()}
              </div>
              <MedDialogCustomizationPanel
                config={medDialogCustom.config}
                update={medDialogCustom.update}
                reset={medDialogCustom.reset}
              />
            </div>
          </DialogHeader>
          {medHistorySoldier &&
            (() => {
              const formatDate = (value?: string | null) =>
                value ? String(value).split("T")[0] : "";
              const soldierVisits = (
                medicalHistory
                  ? medicalHistory.visits.map((visit) => ({
                      ...visit,
                      id: String(visit.id),
                      soldierId: medHistorySoldier,
                      date: formatDate(visit.date),
                    }))
                  : visits.filter((v) => v.soldierId === medHistorySoldier)
              )
                .flatMap((visit) => {
                  const referredTo = visit.referredTo || "";
                  if (!referredTo || referredTo === visit.clinic)
                    return [visit];
                  if (!hasMedicalVisitResult(visit)) return [visit];
                  return [
                    visit,
                    {
                      ...visit,
                      id: `${visit.id}-referral-${referredTo}`,
                      clinic: referredTo,
                      date: visit.date,
                      diagnosis: visit.diagnosis || "إحالة طبية",
                      resultTreatment: visit.resultTreatment || "",
                      procedure: visit.resultProcedure || visit.procedure,
                      medicalStatus:
                        referredTo === "خارجية" ? undefined : visit.resultMedicalStatus || visit.medicalStatus,
                      externalNotes: visit.externalNotes || visit.resultNotes,
                      emergencyNotes: visit.emergencyNotes || visit.resultNotes,
                      committeeNotes: visit.committeeNotes || visit.resultNotes,
                      notes: undefined,
                      referredFrom: visit.clinic,
                    },
                  ];
                })
                .filter(shouldShowHistoryVisit)
                .sort(
                  (a, b) =>
                    new Date(b.date).getTime() - new Date(a.date).getTime(),
                );
              const soldierDismissals = (
                medicalHistory
                  ? medicalHistory.dismissals.map((dismissal) => ({
                      ...dismissal,
                      id: String(dismissal.id),
                      soldierId: medHistorySoldier,
                      scheduledDate: formatDate(dismissal.scheduledDate),
                      resultDate: formatDate(dismissal.resultDate),
                    }))
                  : dismissals.filter((d) => d.soldierId === medHistorySoldier)
              ).sort(
                (a, b) =>
                  new Date(b.scheduledDate).getTime() -
                  new Date(a.scheduledDate).getTime(),
              );
              if (medicalHistoryLoading) {
                return (
                  <p className="text-center text-muted-foreground py-8">
                    جاري تحميل السجل الطبي...
                  </p>
                );
              }
              if (medicalHistoryError && !medicalHistory) {
                return (
                  <p className="text-center text-destructive py-8">
                    {medicalHistoryError}
                  </p>
                );
              }
              if (
                soldierVisits.length === 0 &&
                soldierDismissals.length === 0
              ) {
                return (
                  <p className="text-center text-muted-foreground py-8">
                    لا يوجد سجل طبي لهذا الجندي
                  </p>
                );
              }
              return (
                <div className="space-y-5">
                  {soldierVisits.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="text-sm font-bold text-foreground flex items-center gap-2">
                        <Stethoscope className="w-4 h-4 text-primary" />
                        الكشوفات ({soldierVisits.length})
                      </h4>
                      <div
                        className="grid gap-2.5"
                        style={medDialogCustom.getGridStyle()}
                      >
                        {soldierVisits.map((v) => {
                          const clinicColor =
                            v.clinic === "داخلية"
                              ? "bg-blue-500/10 text-blue-500 border-blue-500/20"
                              : v.clinic === "خارجية"
                                ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                                : v.clinic === "طوارئ"
                                  ? "bg-red-500/10 text-red-500 border-red-500/20"
                                  : "bg-amber-500/10 text-amber-500 border-amber-500/20";
                          const medicalVisitRows = getMedicalVisitRows(v);
                          return (
                            <div
                              key={v.id}
                              className="bg-muted/30 border border-border/50 rounded-xl p-3 space-y-1.5"
                            >
                              <div className="flex items-center justify-between">
                                <span
                                  className={`font-bold px-2 py-0.5 rounded-full border ${clinicColor}`}
                                  style={medDialogCustom.getClinicStyle()}
                                >
                                  {v.clinic}
                                </span>
                                <span className="text-[11px] text-muted-foreground">
                                  {v.date}
                                </span>
                              </div>
                              <div className="space-y-0.5">
                                {v.referredFrom && (
                                  <p className="text-[11px] text-primary font-medium">
                                    محول من {v.referredFrom}
                                  </p>
                                )}
                                {medicalVisitRows.map((field) => (
                                  <p key={field.label}>
                                    <span
                                      className="text-muted-foreground font-medium"
                                      style={medDialogCustom.getLabelStyle()}
                                    >
                                      {field.label}:{" "}
                                    </span>
                                    <span
                                      className="text-foreground"
                                      style={medDialogCustom.getValueStyle()}
                                    >
                                      {field.value || "—"}
                                    </span>
                                  </p>
                                ))}
                                {!v.treatment && v.clinic === "خارجية" && (
                                  <p className="text-[11px] text-amber-500 font-medium">
                                    ⏳ معلق - بدون نتيجة
                                  </p>
                                )}
                              </div>
                              {v.notes && (
                                <p className="text-[11px] text-muted-foreground border-t border-border/30 pt-1">
                                  📝 {v.notes}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  {soldierDismissals.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="text-sm font-bold text-foreground flex items-center gap-2">
                        <ShieldAlert className="w-4 h-4 text-primary" />
                        لجان الرفت ({soldierDismissals.length})
                      </h4>
                      <div
                        className="grid gap-2.5"
                        style={medDialogCustom.getGridStyle()}
                      >
                        {soldierDismissals.map((d) => (
                          <div
                            key={d.id}
                            className="bg-muted/30 border border-border/50 rounded-xl p-3 space-y-1.5"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] text-muted-foreground">
                                موعد: {d.scheduledDate}
                              </span>
                              {(!d.result || d.result === "pending") && (
                                <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20 font-medium">
                                  معلق
                                </span>
                              )}
                              {d.result === "غير لائق" && (
                                <span className="text-[11px] px-2 py-0.5 rounded-full bg-destructive/10 text-destructive border border-destructive/20 font-medium">
                                  غير لائق
                                </span>
                              )}
                              {d.result === "لائق" && (
                                <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 font-medium">
                                  لائق
                                </span>
                              )}
                              {d.result &&
                                d.result !== "pending" &&
                                d.result !== "غير لائق" &&
                                d.result !== "لائق" && (
                                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-muted text-foreground border border-border font-medium">
                                    {d.result}
                                  </span>
                                )}
                            </div>
                            <div className="space-y-0.5">
                              <p>
                                <span
                                  className="text-muted-foreground font-medium"
                                  style={medDialogCustom.getLabelStyle()}
                                >
                                  السبب:{" "}
                                </span>
                                <span
                                  className="text-foreground"
                                  style={medDialogCustom.getValueStyle()}
                                >
                                  {d.reason}
                                </span>
                              </p>
                            </div>
                            {d.notes && (
                              <p className="text-[11px] text-muted-foreground border-t border-border/30 pt-1">
                                📝 {d.notes}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default LeaderDialogs;
