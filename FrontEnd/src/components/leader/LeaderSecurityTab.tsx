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
const LeaderSecurityTab = ({ ctx }: LeaderTabProps) => {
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
          {/* ═══════ SECURITY TAB ═══════ */}
          {tab === "security" &&
            (() => {
              const SEC_COLUMNS = [
                { key: "num", label: "#" },
                { key: "name", label: "الاسم" },
                { key: "milNum", label: "الرقم العسكري" },
                { key: "unit", label: "الوحدة" },
                { key: "gov", label: "المحافظة" },
                { key: "status", label: "الحالة" },
                { key: "notes", label: "ملاحظات" },
              ];
              let secFiltered = filtered.filter((s) => {
                const rec = getSecurityRecord(s.id);
                return (
                  rec &&
                  (rec.status === "متابع" ||
                    rec.status === "فحص" ||
                    rec.status === "غير متابع" ||
                    rec.notes)
                );
              });
              if (secFilterUnit)
                secFiltered = secFiltered.filter(
                  (s) => s.unitId === secFilterUnit,
                );
              if (secSearchQuery) {
                const q = secSearchQuery.trim().toLowerCase();
                secFiltered = secFiltered.filter(
                  (s) =>
                    s.name.toLowerCase().includes(q) ||
                    s.militaryNumber.includes(q),
                );
              }
              const secStatusFiltered = secFilterStatus
                ? secFiltered.filter(
                    (s) => getSecurityRecord(s.id)?.status === secFilterStatus,
                  )
                : secFiltered;
              const tracked = secFiltered.filter(
                (s) => getSecurityRecord(s.id)?.status === "متابع",
              ).length;
              const review = secFiltered.filter(
                (s) => getSecurityRecord(s.id)?.status === "فحص",
              ).length;
              const clear = secFiltered.filter((s) => {
                const rec = getSecurityRecord(s.id);
                return !rec || rec.status === "غير متابع";
              }).length;
              const paged = secStatusFiltered.slice(
                (secPage - 1) * secPageSize,
                secPage * secPageSize,
              );
              const rowStyle = secCustom.getRowStyle();
              return (
                <div className="space-y-5">
                  {/* Stats Row */}
                  <div className="grid grid-cols-4 gap-4">
                    {[
                      {
                        label: "إجمالي",
                        value: secFiltered.length,
                        icon: Users,
                        color: "text-foreground",
                        status: "",
                      },
                      {
                        label: "متابع",
                        value: tracked,
                        icon: ShieldAlert,
                        color: "text-destructive",
                        status: "متابع",
                      },
                      {
                        label: "فحص",
                        value: review,
                        icon: ShieldQuestion,
                        color: "text-primary",
                        status: "فحص",
                      },
                      {
                        label: "غير متابع",
                        value: clear,
                        icon: ShieldCheck,
                        color: "text-muted-foreground",
                        status: "غير متابع",
                      },
                    ].map((card, i) => (
                      <div
                        key={i}
                        role="button"
                        tabIndex={0}
                        onClick={() => {
                          setSecFilterStatus(card.status);
                          setSecPage(1);
                        }}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            setSecFilterStatus(card.status);
                            setSecPage(1);
                          }
                        }}
                        className={`relative overflow-hidden bg-card border rounded-2xl p-5 hover:border-primary/30 transition-all group cursor-pointer ${secFilterStatus === card.status ? "border-primary shadow-sm" : "border-border"}`}
                        style={secPageCustom.getCardStyle()}
                      >
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <p
                              className="text-3xl font-bold font-heading text-foreground"
                              style={secPageCustom.getCardValueStyle()}
                            >
                              {card.value}
                            </p>
                            <p
                              className="text-sm font-medium text-muted-foreground"
                              style={secPageCustom.getCardLabelStyle()}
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
                    className="bg-card border border-border rounded-2xl p-4"
                    style={secPageCustom.getFilterStyle()}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                        <Filter className="w-4 h-4 text-primary" />
                        فلترة السجلات الأمنية
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs gap-1"
                          onClick={() => {
                            const data = secStatusFiltered.map((s, i) => {
                              const rec = getSecurityRecord(s.id);
                              return {
                                م: String(i + 1),
                                الاسم: s.name,
                                "الرقم العسكري": s.militaryNumber,
                                الوحدة: getUnitName(s.unitId),
                                المحافظة: s.governorate,
                                الحالة: rec?.status || "—",
                                ملاحظات: rec?.notes || "",
                              };
                            });
                            exportExcel(data, "تقرير_الأمن");
                          }}
                        >
                          <Download className="w-3.5 h-3.5" />
                          Excel
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs gap-1"
                          onClick={() => {
                            const data = secStatusFiltered.map((s, i) => {
                              const rec = getSecurityRecord(s.id);
                              return {
                                م: String(i + 1),
                                الاسم: s.name,
                                "الرقم العسكري": s.militaryNumber,
                                الوحدة: getUnitName(s.unitId),
                                المحافظة: s.governorate,
                                الحالة: rec?.status || "—",
                                ملاحظات: rec?.notes || "",
                              };
                            });
                            exportWord(
                              data,
                              "تقرير_الأمن",
                              "تقرير الموقف الأمني",
                            );
                          }}
                        >
                          <Download className="w-3.5 h-3.5" />
                          Word
                        </Button>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div className="relative">
                        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          value={secSearchQuery}
                          onChange={(e) => {
                            setSecSearchQuery(e.target.value);
                            setSecPage(1);
                          }}
                          placeholder="بحث بالاسم أو الرقم..."
                          className="pr-10"
                        />
                      </div>
                      <select
                        value={secFilterUnit}
                        onChange={(e) => {
                          setSecFilterUnit(e.target.value);
                          setSecPage(1);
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
                        value={secFilterStatus}
                        onChange={(e) => {
                          setSecFilterStatus(e.target.value);
                          setSecPage(1);
                        }}
                        className={selectClass}
                      >
                        <option value="">الحالات</option>
                        <option value="متابع">متابع</option>
                        <option value="فحص">فحص</option>
                        <option value="غير متابع">غير متابع</option>
                      </select>
                    </div>
                    {(secFilterUnit || secFilterStatus || secSearchQuery) && (
                      <div className="mt-2 flex justify-end">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 text-xs text-destructive"
                          onClick={() => {
                            setSecFilterUnit("");
                            setSecFilterStatus("");
                            setSecSearchQuery("");
                            setSecPage(1);
                          }}
                        >
                          <X className="w-3.5 h-3.5 ml-1" />
                          مسح الفلاتر
                        </Button>
                      </div>
                    )}
                  </div>

                  {/* Table */}
                  <div className="bg-card border border-border rounded-2xl overflow-hidden">
                    <div className="px-5 py-3 border-b border-border flex items-center justify-between">
                      <h3 className="font-heading text-sm font-bold text-foreground flex items-center gap-2">
                        <Shield className="w-4 h-4 text-primary" />
                        السجلات الأمنية
                      </h3>
                      <span className="text-xs text-muted-foreground">
                        {secStatusFiltered.length} سجل
                      </span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-border bg-muted/40">
                            {SEC_COLUMNS.map((col) => (
                              <th
                                key={col.key}
                                className="text-right px-4 py-3 font-semibold text-muted-foreground"
                                style={secCustom.getColumnStyle(col.key, true)}
                              >
                                {secCustom.getHeaderLabel(col.key, col.label)}
                              </th>
                            ))}
                            <th className="text-right px-4 py-3 font-semibold text-xs text-muted-foreground"></th>
                          </tr>
                        </thead>
                        <tbody>
                          {paged.map((s, idx) => {
                            const rec = getSecurityRecord(s.id);
                            const cfg = rec ? statusConfig[rec.status] : null;
                            const Icon = cfg?.icon || ShieldCheck;
                            const statusVal = rec?.status || "—";
                            const hl = secCustom.shouldHighlight(
                              "status",
                              statusVal,
                            );
                            return (
                              <tr
                                key={s.id}
                                className={`border-b transition-colors ${secCustom.getHoverClass()}`}
                                style={{
                                  ...rowStyle,
                                  ...(secCustom.config.hoverColor ? {} : {}),
                                }}
                                onMouseEnter={(e) => {
                                  if (secCustom.config.hoverColor)
                                    (
                                      e.currentTarget as HTMLElement
                                    ).style.backgroundColor =
                                      secCustom.config.hoverColor;
                                }}
                                onMouseLeave={(e) => {
                                  if (secCustom.config.hoverColor)
                                    (
                                      e.currentTarget as HTMLElement
                                    ).style.backgroundColor = "";
                                }}
                              >
                                <td
                                  className="px-4 py-3 text-muted-foreground font-mono"
                                  style={secCustom.getColumnStyle("num", false)}
                                >
                                  {(secPage - 1) * secPageSize + idx + 1}
                                </td>
                                <td
                                  className="px-4 py-3 font-bold text-foreground whitespace-nowrap"
                                  style={secCustom.getColumnStyle(
                                    "name",
                                    false,
                                  )}
                                >
                                  {s.name}
                                </td>
                                <td
                                  className="px-4 py-3 font-mono text-muted-foreground"
                                  style={secCustom.getColumnStyle(
                                    "milNum",
                                    false,
                                  )}
                                >
                                  {s.militaryNumber}
                                </td>
                                <td
                                  className="px-4 py-3"
                                  style={secCustom.getColumnStyle(
                                    "unit",
                                    false,
                                  )}
                                >
                                  {getUnitName(s.unitId)}
                                </td>
                                <td
                                  className="px-4 py-3"
                                  style={secCustom.getColumnStyle("gov", false)}
                                >
                                  {s.governorate}
                                </td>
                                <td
                                  className="px-4 py-3"
                                  style={secCustom.getColumnStyle(
                                    "status",
                                    false,
                                  )}
                                >
                                  {rec ? (
                                    <span
                                      className={`inline-flex items-center gap-1 px-2.5 py-1 font-medium ${
                                        hl
                                          ? hl.style === "circle"
                                            ? "rounded-full"
                                            : "rounded-md"
                                          : "rounded-full"
                                      } border ${hl ? "" : cfg?.color}`}
                                      style={
                                        hl
                                          ? {
                                              borderColor: hl.color,
                                              backgroundColor: `${hl.color}20`,
                                              color: hl.color,
                                            }
                                          : {}
                                      }
                                    >
                                      <Icon className="w-3 h-3" />
                                      {rec.status}
                                    </span>
                                  ) : (
                                    <span className="text-muted-foreground">
                                      —
                                    </span>
                                  )}
                                </td>
                                <td
                                  className="px-4 py-3 text-muted-foreground max-w-[150px] truncate"
                                  style={secCustom.getColumnStyle(
                                    "notes",
                                    false,
                                  )}
                                >
                                  {rec?.notes || "—"}
                                </td>
                                <td className="px-4 py-3">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setProfileSoldier(s)}
                                    className="h-8 w-8 p-0 hover:bg-primary/10 rounded-lg"
                                  >
                                    <Eye className="w-4 h-4 text-primary" />
                                  </Button>
                                </td>
                              </tr>
                            );
                          })}
                          {secStatusFiltered.length === 0 && (
                            <tr>
                              <td
                                colSpan={8}
                                className="p-12 text-center text-muted-foreground"
                              >
                                لا يوجد جنود
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                    <TablePagination
                      currentPage={secPage}
                      totalItems={secStatusFiltered.length}
                      pageSize={secPageSize}
                      onPageChange={setSecPage}
                      onPageSizeChange={(s) => {
                        setSecPageSize(s);
                        setSecPage(1);
                      }}
                    />
                  </div>
                </div>
              );
            })()}


    </>
  );
};

export default LeaderSecurityTab;
