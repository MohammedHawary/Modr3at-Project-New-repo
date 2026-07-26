// @ts-nocheck
import { useState, useMemo, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  useSoldiers,
  EGYPTIAN_GOVERNORATES,
  Soldier,
  EconomicStatus,
} from "@/contexts/SoldiersContext";
import { useAttendance, AttendanceType } from "@/contexts/AttendanceContext";
import { useUnits } from "@/contexts/UnitsContext";
import { usePhases } from "@/contexts/PhasesContext";
import {
  registerSoldiersService,
  type CreateSoldierPayload,
} from "@/services/Personnel/RegisterSoldiersService";
import {
  personnelSettingsService,
  type Weapon,
  type Specialization,
  type TransferUnit,
} from "@/services/Personnel/SettingsService";
import {
  personnelStatsService,
  type PersonnelPhaseStats,
} from "@/services/Personnel/PersonnelStatsService";
import * as XLSX from "xlsx";
import {
  LogOut,
  Home,
  UserPlus,
  BarChart3,
  Users,
  Search,
  X,
  Trash2,
  Edit2,
  Eye,
  Settings,
  Archive,
  Play,
  AlertTriangle,
  Download,
  Upload,
  FileSpreadsheet,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ClipboardList,
  Plus,
  Check,
  ChevronsUpDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { useToast } from "@/hooks/use-toast";
import { useConfirm } from "@/components/ConfirmDialog";
import SettingsPanel from "@/components/SettingsPanel";

import { usePersonnelSharedState } from "./usePersonnelSharedState";
import { apiToGovernorate } from "./personnel.utils";

const StatsTab = () => {
  const activeTab = "stats";
  const {
    navigate,
    logout,
    soldiers,
    addSoldier,
    updateSoldier,
    deleteSoldier,
    bulkUpdateSoldiers,
    reloadSoldiers,
    attendanceTypes,
    addAttendanceType,
    updateAttendanceType,
    deleteAttendanceType,
    units,
    phases,
    activePhase,
    addPhase,
    updatePhaseExpectedCount,
    endPhase,
    selectedPhaseId,
    setSelectedPhaseId,
    isViewingArchived,
    toast,
    confirm,
    setActiveTab,
    bulkUnitFilter,
    setBulkUnitFilter,
    bulkGovFilter,
    setBulkGovFilter,
    bulkSearch,
    setBulkSearch,
    bulkSelectedIds,
    setBulkSelectedIds,
    bulkAttendance,
    setBulkAttendance,
    bulkSecondaryAttendance,
    setBulkSecondaryAttendance,
    showAddAttType,
    setShowAddAttType,
    attTypeForm,
    setAttTypeForm,
    editAttType,
    setEditAttType,
    emptyForm,
    form,
    setForm,
    weaponOptions,
    setWeaponOptions,
    specializationOptions,
    setSpecializationOptions,
    transferUnitOptions,
    setTransferUnitOptions,
    weaponNames,
    specializationNames,
    transferUnitNames,
    editSoldier,
    setEditSoldier,
    editForm,
    setEditForm,
    viewSoldier,
    setViewSoldier,
    deleteTarget,
    setDeleteTarget,
    filters,
    setFilters,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    transferUnitOpen,
    setTransferUnitOpen,
    transferRangeFrom,
    setTransferRangeFrom,
    transferRangeTo,
    setTransferRangeTo,
    transferRangeUnit,
    setTransferRangeUnit,
    transferRangeUnitOpen,
    setTransferRangeUnitOpen,
    fileInputRef,
    updateFileInputRef,
    transferUnitsFileRef,
    importResult,
    setImportResult,
    updateResult,
    setUpdateResult,
    handleLogout,
    reloadWeaponOptions,
    createWeapon,
    deleteWeapon,
    loadSpecializationOptions,
    createSpecialization,
    deleteSpecialization,
    loadTransferUnitOptions,
    createTransferUnit,
    deleteTransferUnit,
    downloadTemplate,
    handleExcelUpload,
    downloadErrors,
    downloadUpdateTemplate,
    handleExcelUpdate,
    handleSubmit,
    openEdit,
    saveEdit,
    phaseSoldiers,
    filtered,
    stats,
    getUnitName,
    exportFilteredSoldiers,
    handleBulkTransferByRange,
    bulkFiltered,
    attendanceStats,
    navItems,
    BATCHES,
    newBatch,
    setNewBatch,
    newPhaseYear,
    setNewPhaseYear,
    endPhaseTarget,
    setEndPhaseTarget,
    newExpectedCount,
    setNewExpectedCount,
    currentPhase,
    InfoRow,
  } = usePersonnelSharedState();

  const [apiStats, setApiStats] = useState<PersonnelPhaseStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(false);

  useEffect(() => {
    if (!selectedPhaseId) {
      setApiStats(null);
      return;
    }
    setStatsLoading(true);
    personnelStatsService
      .getPhaseStats(selectedPhaseId)
      .then(setApiStats)
      .catch(() => setApiStats(null))
      .finally(() => setStatsLoading(false));
  }, [selectedPhaseId]);

  const displayStats = useMemo(() => {
    if (apiStats) {
      return {
        total: apiStats.cards.totalArrivedCount,
        byUnit: apiStats.distributionByUnitCount,
        byGov: apiStats.distributionByGovernorate,
        byWeapon: apiStats.distributionByWeapon,
        byReligion: {
          ...(apiStats.religion.muslimsCount
            ? { مسلم: apiStats.religion.muslimsCount }
            : {}),
          ...(apiStats.religion.christianCount
            ? { مسيحى: apiStats.religion.christianCount }
            : {}),
        },
        byMarital: {
          ...(apiStats.maritalStatus.singleCount
            ? { أعزب: apiStats.maritalStatus.singleCount }
            : {}),
          ...(apiStats.maritalStatus.marriedCount
            ? { متزوج: apiStats.maritalStatus.marriedCount }
            : {}),
        },
      };
    }
    return stats;
  }, [apiStats, stats]);

  const displayAttendanceStats = useMemo(() => {
    if (apiStats) {
      return {
        total: apiStats.cards.totalArrivedCount,
        effectiveStrength: apiStats.attendanceCards.actualPowerCount,
        absentCount: apiStats.attendanceCards.outsidePowerCount,
      };
    }
    return attendanceStats;
  }, [apiStats, attendanceStats]);

  return (
    <>
      {/* ===== STATS ===== */}
      {activeTab === "stats" && (
        <div className="space-y-6">
          {currentPhase && currentPhase.expectedCount > 0 && (
            <div className="bg-card border border-primary/30 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-heading text-lg font-bold text-foreground">
                  حالة الوصول
                </h3>
                <span className="text-sm text-muted-foreground">
                  {currentPhase.name}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-4 mb-4">
                <div className="text-center">
                  <p className="text-2xl font-heading font-bold text-primary">
                    {currentPhase.expectedCount}
                  </p>
                  <p className="text-xs text-muted-foreground">مقرر الوصول</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-heading font-bold text-green-600">
                    {displayStats.total}
                  </p>
                  <p className="text-xs text-muted-foreground">وصل فعلاً</p>
                </div>
                <div className="text-center">
                  <p
                    className={`text-2xl font-heading font-bold ${currentPhase.expectedCount - displayStats.total > 0 ? "text-destructive" : "text-green-600"}`}
                  >
                    {Math.max(
                      0,
                      currentPhase.expectedCount - displayStats.total,
                    )}
                  </p>
                  <p className="text-xs text-muted-foreground">متبقي لم يصل</p>
                </div>
              </div>
              <div className="h-4 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all"
                  style={{
                    width: `${Math.min(100, (displayStats.total / currentPhase.expectedCount) * 100)}%`,
                  }}
                />
              </div>
              <p className="text-xs text-muted-foreground mt-2 text-center">
                {Math.round(
                  (displayStats.total / currentPhase.expectedCount) * 100,
                )}
                % من المقرر
              </p>
            </div>
          )}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-card border border-border rounded-2xl p-5 text-center">
              <p className="text-3xl font-heading font-bold text-primary">
                {displayStats.total}
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                إجمالي الجنود
              </p>
            </div>
            <div className="bg-card border border-border rounded-2xl p-5 text-center">
              <p className="text-3xl font-heading font-bold text-primary">
                {Object.keys(displayStats.byUnit).length}
              </p>
              <p className="text-sm text-muted-foreground mt-1">وحدات مشغولة</p>
            </div>
            <div className="bg-card border border-border rounded-2xl p-5 text-center">
              <p className="text-3xl font-heading font-bold text-primary">
                {Object.keys(displayStats.byGov).length}
              </p>
              <p className="text-sm text-muted-foreground mt-1">محافظات</p>
            </div>
            <div className="bg-card border border-border rounded-2xl p-5 text-center">
              <p className="text-3xl font-heading font-bold text-primary">
                {apiStats
                  ? apiStats.cards.arrivedThisDayCount
                  : phaseSoldiers.filter(
                      (s) =>
                        new Date(s.createdAt).toDateString() ===
                        new Date().toDateString(),
                    ).length}
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                تسجيلات اليوم
              </p>
            </div>
          </div>
          {/* Attendance in stats */}
          <div className="bg-card border border-border rounded-2xl p-6">
            <h3 className="font-heading text-lg font-bold text-foreground mb-4">
              القوة الفعلية والتمامات
            </h3>
            <div className="grid grid-cols-3 gap-4 mb-4">
              <div className="text-center p-3 bg-primary/5 border border-primary/20 rounded-xl">
                <p className="text-2xl font-heading font-bold text-primary">
                  {displayAttendanceStats.effectiveStrength}
                </p>
                <p className="text-xs text-muted-foreground">القوة الفعلية</p>
              </div>
              <div className="text-center p-3 bg-destructive/5 border border-destructive/20 rounded-xl">
                <p className="text-2xl font-heading font-bold text-destructive">
                  {displayAttendanceStats.absentCount}
                </p>
                <p className="text-xs text-muted-foreground">خارج القوة</p>
              </div>
              <div className="text-center p-3 bg-muted/30 border border-border rounded-xl">
                <p className="text-2xl font-heading font-bold text-foreground">
                  {displayAttendanceStats.total > 0
                    ? Math.round(
                        (displayAttendanceStats.effectiveStrength /
                          displayAttendanceStats.total) *
                          100,
                      )
                    : 0}
                  %
                </p>
                <p className="text-xs text-muted-foreground">نسبة التواجد</p>
              </div>
            </div>
            <div className="space-y-3">
              {(apiStats
                ? apiStats.attendance
                : attendanceTypes.map((t) => ({
                    name: t.name,
                    count: phaseSoldiers.filter(
                      (s) =>
                        (s.attendanceTypeId &&
                          String(s.attendanceTypeId) === t.id) ||
                        s.secondaryAttendance === t.name,
                    ).length,
                    affectsStrength: t.affectsStrength,
                    subAttendance: [] as { name: string; count: number }[],
                  }))
              ).map((item, i) => {
                const color =
                  attendanceTypes.find((t) => t.name === item.name)?.color ||
                  "#888";
                return (
                  <div key={i}>
                    <div className="flex items-center gap-3">
                      <div
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: color }}
                      />
                      <span className="text-sm text-foreground min-w-[80px]">
                        {item.name}
                      </span>
                      {item.affectsStrength && (
                        <span className="text-xs text-destructive">⚡</span>
                      )}
                      <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${displayAttendanceStats.total > 0 ? (item.count / displayAttendanceStats.total) * 100 : 0}%`,
                            backgroundColor: color,
                          }}
                        />
                      </div>
                      <span className="text-sm font-bold text-foreground min-w-[30px] text-left">
                        {item.count}
                      </span>
                    </div>
                    {item.subAttendance && item.subAttendance.length > 0 && (
                      <div className="mr-6 mt-1 space-y-1">
                        {item.subAttendance.map((sub, j) => (
                          <div
                            key={j}
                            className="flex items-center gap-3 text-sm text-muted-foreground"
                          >
                            <span className="min-w-[80px]">{sub.name}</span>
                            <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                              <div
                                className="h-full rounded-full"
                                style={{
                                  width: `${displayAttendanceStats.total > 0 ? (sub.count / displayAttendanceStats.total) * 100 : 0}%`,
                                  backgroundColor: color,
                                }}
                              />
                            </div>
                            <span className="font-bold min-w-[30px] text-left">
                              {sub.count}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
          {Object.keys(displayStats.byUnit).length > 0 && (
            <div className="bg-card border border-border rounded-2xl p-6">
              <h3 className="font-heading text-lg font-bold text-foreground mb-4">
                التوزيع حسب الوحدة
              </h3>
              <div className="space-y-3">
                {Object.entries(displayStats.byUnit)
                  .sort(([, a], [, b]) => b - a)
                  .map(([unitId, count]) => (
                    <div key={unitId} className="flex items-center gap-3">
                      <span className="text-sm text-foreground min-w-[120px]">
                        {apiStats ? unitId : getUnitName(unitId)}
                      </span>
                      <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full transition-all"
                          style={{
                            width: `${(count / displayStats.total) * 100}%`,
                          }}
                        />
                      </div>
                      <span className="text-sm font-bold text-foreground min-w-[40px] text-left">
                        {count}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          )}
          {Object.keys(displayStats.byGov).length > 0 && (
            <div className="bg-card border border-border rounded-2xl p-6">
              <h3 className="font-heading text-lg font-bold text-foreground mb-4">
                التوزيع حسب المحافظة
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {Object.entries(displayStats.byGov)
                  .sort(([, a], [, b]) => b - a)
                  .map(([gov, count]) => (
                    <div
                      key={gov}
                      className="bg-muted/50 rounded-xl p-3 text-center"
                    >
                      <p className="text-lg font-bold text-primary">{count}</p>
                      <p className="text-xs text-muted-foreground">
                        {apiStats ? apiToGovernorate(gov) : gov}
                      </p>
                    </div>
                  ))}
              </div>
            </div>
          )}
          {Object.keys(displayStats.byWeapon).length > 0 && (
            <div className="bg-card border border-border rounded-2xl p-6">
              <h3 className="font-heading text-lg font-bold text-foreground mb-4">
                التوزيع حسب السلاح
              </h3>
              <div className="space-y-3">
                {Object.entries(displayStats.byWeapon)
                  .sort(([, a], [, b]) => b - a)
                  .map(([weapon, count]) => (
                    <div key={weapon} className="flex items-center gap-3">
                      <span className="text-sm text-foreground min-w-[120px]">
                        {weapon}
                      </span>
                      <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full transition-all"
                          style={{
                            width: `${(count / displayStats.total) * 100}%`,
                          }}
                        />
                      </div>
                      <span className="text-sm font-bold text-foreground min-w-[40px] text-left">
                        {count}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.keys(displayStats.byReligion).length > 0 && (
              <div className="bg-card border border-border rounded-2xl p-6">
                <h3 className="font-heading text-base font-bold text-foreground mb-3">
                  حسب الديانة
                </h3>
                <div className="space-y-2">
                  {Object.entries(displayStats.byReligion).map(([k, v]) => (
                    <div key={k} className="flex justify-between">
                      <span className="text-sm text-foreground">{k}</span>
                      <span className="text-sm font-bold text-primary">
                        {v}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {Object.keys(displayStats.byMarital).length > 0 && (
              <div className="bg-card border border-border rounded-2xl p-6">
                <h3 className="font-heading text-base font-bold text-foreground mb-3">
                  حسب الحالة الاجتماعية
                </h3>
                <div className="space-y-2">
                  {Object.entries(displayStats.byMarital).map(([k, v]) => (
                    <div key={k} className="flex justify-between">
                      <span className="text-sm text-foreground">{k}</span>
                      <span className="text-sm font-bold text-primary">
                        {v}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default StatsTab;
