// @ts-nocheck
import { useState, useMemo, useRef, useCallback, useEffect } from "react";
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
  soldiersService,
  type GetSoldiersParams,
  type SoldiersListResponse,
  type BulkUpdateByRegistryEntry,
} from "@/services/Personnel/SoldiersService";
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
import {
  selectClass,
  getAttendanceName,
  getAttendanceColor,
  governorateToApi,
  RELIGIONS,
  MARITAL,
  QUALIFICATIONS,
  religionToApi,
  maritalStatusToApi,
} from "./personnel.utils";

const AttendanceTab = () => {
  const activeTab = "attendance";
  const {
    navigate,
    logout,
    soldiers,
    addSoldier,
    updateSoldier,
    deleteSoldier,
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

  const fetchApiStats = useCallback(async () => {
    if (!selectedPhaseId) {
      setApiStats(null);
      return;
    }

    try {
      const stats = await personnelStatsService.getPhaseStats(selectedPhaseId);
      setApiStats(stats);
    } catch {
      setApiStats(null);
    }
  }, [selectedPhaseId]);

  useEffect(() => {
    void fetchApiStats();
  }, [fetchApiStats, phaseSoldiers]);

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

  const [bulkUpdating, setBulkUpdating] = useState(false);
  const [bulkPage, setBulkPage] = useState(1);
  const [bulkPageSize, setBulkPageSize] = useState(10);
  const [bulkSoldiers, setBulkSoldiers] = useState<Soldier[]>([]);
  const [bulkTotal, setBulkTotal] = useState(0);
  const [bulkTotalPages, setBulkTotalPages] = useState(0);
  const [bulkLoading, setBulkLoading] = useState(false);
  const selectAllRef = useRef<HTMLInputElement>(null);

  const [bulkReligion, setBulkReligion] = useState("");
  const [bulkMaritalStatus, setBulkMaritalStatus] = useState("");
  const [bulkMainAttendanceTypeId, setBulkMainAttendanceTypeId] = useState("");
  const [bulkSubAttendanceTypeId, setBulkSubAttendanceTypeId] = useState("");
  const [bulkQualification, setBulkQualification] = useState("");
  const [bulkWeapon, setBulkWeapon] = useState("");
  const [bulkTransferUnit, setBulkTransferUnit] = useState("");

  const showErrorToast = (title: string, error: unknown) => {
    toast({
      title,
      description: error instanceof Error ? error.message : "حدث خطأ غير متوقع",
      variant: "destructive",
    });
  };

  const handleDeleteAttendanceType = async (id: string, isSubType = false) => {
    try {
      await deleteAttendanceType(id, isSubType);
      toast({ title: "تم الحذف" });
    } catch (error) {
      showErrorToast("تعذر الحذف", error);
    }
  };

  const handleSaveAttendanceType = async () => {
    try {
      await updateAttendanceType(editAttType.id, {
        name: editAttType.name,
        affectsStrength: editAttType.affectsStrength,
        color: editAttType.color,
        parentId: editAttType.parentId,
      });
      toast({ title: "تم التعديل" });
      setEditAttType(null);
    } catch (error) {
      showErrorToast("تعذر التعديل", error);
    }
  };

  const computedBulkSoldiers = useMemo(() => {
    let result = bulkSoldiers;
    if (bulkSubAttendanceTypeId) {
      result = result.filter((s) => {
        const matchSub =
          (s.subAttendanceType?.id &&
            String(s.subAttendanceType.id) === bulkSubAttendanceTypeId) ||
          (s.secondaryAttendance
            ? attendanceTypes.find(
                (a) => String(a.id) === bulkSubAttendanceTypeId,
              )?.name === s.secondaryAttendance
            : false);
        return matchSub;
      });
    }
    return result;
  }, [bulkSoldiers, bulkSubAttendanceTypeId, attendanceTypes]);

  const hasBulkClientFilters = bulkSubAttendanceTypeId;
  const displayedBulkSoldiers = hasBulkClientFilters
    ? computedBulkSoldiers
    : bulkSoldiers;
  const displayedBulkTotal = hasBulkClientFilters
    ? computedBulkSoldiers.length
    : bulkTotal || 0;
  const isFiltered = Boolean(
    bulkUnitFilter ||
    bulkGovFilter ||
    bulkSearch ||
    bulkReligion ||
    bulkMaritalStatus ||
    bulkMainAttendanceTypeId ||
    bulkSubAttendanceTypeId ||
    bulkQualification ||
    bulkWeapon ||
    bulkTransferUnit,
  );

  const allBulkSelected =
    displayedBulkTotal > 0 &&
    displayedBulkSoldiers.length > 0 &&
    displayedBulkSoldiers.every((s) => bulkSelectedIds.includes(s.id));
  const someBulkSelected = bulkSelectedIds.length > 0;

  const fetchBulkSoldiers = useCallback(async () => {
    if (!selectedPhaseId) {
      setBulkSoldiers([]);
      setBulkTotal(0);
      return;
    }
    setBulkLoading(true);
    try {
      const params: GetSoldiersParams = {
        page: bulkPage,
        limit: bulkPageSize,
        phaseId: selectedPhaseId,
      };
      if (bulkUnitFilter) params.unitId = bulkUnitFilter;
      if (bulkGovFilter) params.governorate = governorateToApi(bulkGovFilter);
      if (bulkSearch) params.search = bulkSearch;
      if (bulkReligion) params.religion = bulkReligion;
      if (bulkMaritalStatus) params.maritalStatus = bulkMaritalStatus;
      if (bulkMainAttendanceTypeId)
        params.attendanceTypeId = Number(bulkMainAttendanceTypeId);
      if (bulkSubAttendanceTypeId)
        params.subAttendanceTypeId = Number(bulkSubAttendanceTypeId);
      if (bulkQualification) params.qualification = bulkQualification;
      if (bulkWeapon) params.weapon = bulkWeapon;
      if (bulkTransferUnit) params.transferUnit = bulkTransferUnit;
      const res: SoldiersListResponse =
        await soldiersService.getSoldiers(params);
      setBulkSoldiers(res.data);
      setBulkTotal(res.meta.total);
      setBulkTotalPages(res.meta.totalPages);
    } catch {
      setBulkSoldiers([]);
      setBulkTotal(0);
      setBulkTotalPages(0);
    } finally {
      setBulkLoading(false);
    }
  }, [
    bulkPage,
    bulkPageSize,
    selectedPhaseId,
    bulkUnitFilter,
    bulkGovFilter,
    bulkSearch,
    bulkReligion,
    bulkMaritalStatus,
    bulkMainAttendanceTypeId,
    bulkSubAttendanceTypeId,
    bulkQualification,
    bulkWeapon,
    bulkTransferUnit,
  ]);

  useEffect(() => {
    fetchBulkSoldiers();
  }, [fetchBulkSoldiers]);

  useEffect(() => {
    setBulkPage(1);
  }, [
    bulkUnitFilter,
    bulkGovFilter,
    bulkSearch,
    bulkReligion,
    bulkMaritalStatus,
    bulkMainAttendanceTypeId,
    bulkQualification,
    bulkWeapon,
    bulkTransferUnit,
  ]);
  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someBulkSelected && !allBulkSelected;
    }
  }, [someBulkSelected, allBulkSelected]);

  const clearFilters = () => {
    setBulkUnitFilter("");
    setBulkGovFilter("");
    setBulkSearch("");
    setBulkReligion("");
    setBulkMaritalStatus("");
    setBulkMainAttendanceTypeId("");
    setBulkSubAttendanceTypeId("");
    setBulkQualification("");
    setBulkWeapon("");
    setBulkTransferUnit("");
    setBulkPage(1);
  };

  return (
    <>
      {/* ===== ATTENDANCE TAB ===== */}
      {activeTab === "attendance" && (
        <div className="space-y-6">
          {/* Bulk attendance update */}
          <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
            <h3 className="font-heading text-lg font-bold flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-primary" />
              تحديث التمام الجماعي
            </h3>
            <p className="text-sm text-muted-foreground">
              اختر الجنود وحدد نوع التمام لتحديثهم دفعة واحدة
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-8 gap-3">
              <div className="relative lg:col-span-2">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  value={bulkSearch}
                  onChange={(e) => setBulkSearch(e.target.value)}
                  placeholder="بحث بالاسم أو الرقم العسكري..."
                  className="rounded-xl pr-9"
                />
              </div>
              <select
                value={bulkUnitFilter}
                onChange={(e) => setBulkUnitFilter(e.target.value)}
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
                value={bulkGovFilter}
                onChange={(e) => setBulkGovFilter(e.target.value)}
                className={selectClass}
              >
                <option value="">المحافظات</option>
                {EGYPTIAN_GOVERNORATES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
              <select
                value={bulkReligion}
                onChange={(e) => setBulkReligion(e.target.value)}
                className={selectClass}
              >
                <option value="">الديانة</option>
                {RELIGIONS.map((r) => (
                  <option key={r} value={religionToApi(r)}>
                    {r}
                  </option>
                ))}
              </select>
              <select
                value={bulkMainAttendanceTypeId}
                onChange={(e) => {
                  setBulkMainAttendanceTypeId(e.target.value);
                  setBulkSubAttendanceTypeId("");
                }}
                className={selectClass}
              >
                <option value="">التمام الرئيسي</option>
                {attendanceTypes
                  .filter((a) => !a.parentId)
                  .map((a) => (
                    <option key={a.id} value={String(a.id)}>
                      {a.name}
                    </option>
                  ))}
              </select>
              <select
                value={bulkSubAttendanceTypeId}
                onChange={(e) => setBulkSubAttendanceTypeId(e.target.value)}
                className={selectClass}
                disabled={!bulkMainAttendanceTypeId}
              >
                <option value="">التمام الفرعي</option>
                {attendanceTypes
                  .filter(
                    (a) =>
                      a.parentId &&
                      String(a.parentId) === bulkMainAttendanceTypeId,
                  )
                  .map((a) => (
                    <option key={a.id} value={String(a.id)}>
                      {a.name}
                    </option>
                  ))}
              </select>
              <select
                value={bulkQualification}
                onChange={(e) => setBulkQualification(e.target.value)}
                className={selectClass}
              >
                <option value="">المؤهل</option>
                {QUALIFICATIONS.map((q) => (
                  <option key={q.value} value={q.value}>
                    {q.label}
                  </option>
                ))}
              </select>
              <select
                value={bulkWeapon}
                onChange={(e) => setBulkWeapon(e.target.value)}
                className={selectClass}
              >
                <option value="">السلاح</option>
                {weaponOptions.map((w) => (
                  <option key={w.id} value={w.name}>
                    {w.name}
                  </option>
                ))}
              </select>
              <select
                value={bulkMaritalStatus}
                onChange={(e) => setBulkMaritalStatus(e.target.value)}
                className={selectClass}
              >
                <option value="">الحالة الاجتماعية</option>
                {MARITAL.map((m) => (
                  <option key={m} value={maritalStatusToApi(m)}>
                    {m}
                  </option>
                ))}
              </select>
              <Popover
                open={transferUnitOpen}
                onOpenChange={setTransferUnitOpen}
              >
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    className={`${selectClass} justify-between overflow-hidden ${!bulkTransferUnit ? "text-muted-foreground" : ""}`}
                  >
                    <span className="truncate">
                      {bulkTransferUnit || "كل وحدات الترحيل"}
                    </span>
                    <ChevronsUpDown className="mr-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[250px] p-0" align="start">
                  <Command>
                    <CommandInput
                      placeholder="بحث عن وحدة..."
                      className="text-right"
                      dir="rtl"
                    />
                    <CommandList>
                      <CommandEmpty>لا توجد نتائج</CommandEmpty>
                      <CommandGroup>
                        <CommandItem
                          value="__all__"
                          onSelect={() => setBulkTransferUnit("")}
                        >
                          <Check
                            className={`ml-2 h-4 w-4 ${!bulkTransferUnit ? "opacity-100" : "opacity-0"}`}
                          />
                          كل وحدات الترحيل
                        </CommandItem>
                        {transferUnitNames.map((t) => (
                          <CommandItem
                            key={t}
                            value={t}
                            onSelect={() => setBulkTransferUnit(t)}
                          >
                            <Check
                              className={`ml-2 h-4 w-4 ${bulkTransferUnit === t ? "opacity-100" : "opacity-0"}`}
                            />
                            {t}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>
            {isFiltered && (
              <button
                onClick={clearFilters}
                className="text-sm text-primary hover:underline flex items-center gap-1"
              >
                <X className="w-3 h-3" /> مسح الفلاتر
              </button>
            )}
            <div className="bg-card border border-border rounded-xl overflow-hidden">
              <div className="px-4 py-3 border-b border-border flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  {bulkSelectedIds.length} محدد من {displayedBulkTotal}
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-muted/30 border-b border-border">
                      <th className="w-10 text-center py-3 px-2">
                        <input
                          type="checkbox"
                          ref={selectAllRef}
                          checked={allBulkSelected}
                          onChange={() => {
                            if (allBulkSelected) setBulkSelectedIds([]);
                            else
                              setBulkSelectedIds(
                                displayedBulkSoldiers.map((s) => s.id),
                              );
                          }}
                          className="rounded"
                        />
                      </th>
                      <th className="text-right py-3 px-4 text-muted-foreground font-medium">
                        الاسم
                      </th>
                      <th className="text-right py-3 px-4 text-muted-foreground font-medium">
                        الرقم العسكري
                      </th>
                      <th className="text-right py-3 px-4 text-muted-foreground font-medium">
                        التمام الرئيسي
                      </th>
                      <th className="text-right py-3 px-4 text-muted-foreground font-medium">
                        التمام الفرعي
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {bulkLoading ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="text-center py-8 text-muted-foreground"
                        >
                          جاري التحميل...
                        </td>
                      </tr>
                    ) : bulkSoldiers.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="text-center py-8 text-muted-foreground"
                        >
                          لا يوجد جنود مطابقين
                        </td>
                      </tr>
                    ) : (
                      bulkSoldiers.map((s) => (
                        <tr
                          key={s.id}
                          className={`border-b border-border/50 hover:bg-muted/20 transition-colors ${bulkSelectedIds.includes(s.id) ? "bg-primary/5" : ""}`}
                        >
                          <td className="text-center py-3 px-2">
                            <input
                              type="checkbox"
                              checked={bulkSelectedIds.includes(s.id)}
                              onChange={(e) => {
                                if (e.target.checked)
                                  setBulkSelectedIds((prev) => [...prev, s.id]);
                                else
                                  setBulkSelectedIds((prev) =>
                                    prev.filter((i) => i !== s.id),
                                  );
                              }}
                              className="rounded"
                            />
                          </td>
                          <td className="py-3 px-4 text-foreground font-medium">
                            {s.name}
                          </td>
                          <td className="py-3 px-4 text-foreground font-mono text-xs">
                            {s.militaryNumber}
                          </td>
                          <td className="py-3 px-4 text-foreground">
                            {s.attendanceType?.name || "—"}
                          </td>
                          <td className="py-3 px-4 text-foreground">
                            {s.subAttendanceType?.name || "—"}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              <div className="flex items-center justify-between px-4 py-3 border-t border-border">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    {bulkTotal} جندي
                  </span>
                  <select
                    value={bulkPageSize}
                    onChange={(e) => {
                      setBulkPageSize(Number(e.target.value));
                      setBulkPage(1);
                    }}
                    className="h-7 rounded-lg border border-input bg-background px-2 text-xs"
                  >
                    {[10, 20, 50, 100].map((n) => (
                      <option key={n} value={n}>
                        {n} صف
                      </option>
                    ))}
                  </select>
                </div>
                {bulkTotalPages > 1 && (
                  <div className="flex items-center gap-1">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={bulkPage <= 1}
                      onClick={() => setBulkPage(bulkPage - 1)}
                    >
                      <ChevronRight className="w-4 h-4 ml-1" /> السابق
                    </Button>
                    {Array.from(
                      { length: Math.min(bulkTotalPages, 5) },
                      (_, i) => {
                        const start = Math.max(
                          1,
                          Math.min(bulkPage - 2, bulkTotalPages - 4),
                        );
                        const p = start + i;
                        if (p > bulkTotalPages) return null;
                        return (
                          <Button
                            key={p}
                            size="sm"
                            variant={p === bulkPage ? "default" : "outline"}
                            className="h-8 w-8 p-0 text-xs"
                            onClick={() => setBulkPage(p)}
                          >
                            {p}
                          </Button>
                        );
                      },
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={bulkPage >= bulkTotalPages}
                      onClick={() => setBulkPage(bulkPage + 1)}
                    >
                      التالي <ChevronLeft className="w-4 h-4 mr-1" />
                    </Button>
                  </div>
                )}
              </div>
            </div>
            {bulkSelectedIds.length > 0 && (
              <div className="space-y-3 border-t border-border pt-4">
                <div className="flex items-center gap-3">
                  <div className="flex-1">
                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                      التمام الرئيسي
                    </label>
                    <select
                      value={bulkAttendance}
                      onChange={(e) => {
                        setBulkAttendance(e.target.value);
                        setBulkSecondaryAttendance("");
                      }}
                      className={selectClass}
                    >
                      <option value="">اختر التمام الرئيسي</option>
                      {attendanceTypes
                        .filter((a) => !a.parentId)
                        .map((a) => (
                          <option key={a.id} value={String(a.id)}>
                            {a.name}{" "}
                            {a.affectsStrength ? "(يؤثر على القوة)" : ""}
                          </option>
                        ))}
                    </select>
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                      التمام الفرعي
                    </label>
                    <select
                      value={bulkSecondaryAttendance}
                      onChange={(e) =>
                        setBulkSecondaryAttendance(e.target.value)
                      }
                      className={selectClass}
                      disabled={!bulkAttendance}
                    >
                      <option value="">
                        {bulkAttendance
                          ? "اختر التمام الفرعي"
                          : "اختر التمام الرئيسي أولاً"}
                      </option>
                      {(() => {
                        const parent = attendanceTypes.find(
                          (a) => String(a.id) === bulkAttendance && !a.parentId,
                        );
                        const subs = parent
                          ? attendanceTypes.filter(
                              (a) => a.parentId === parent.id,
                            )
                          : [];
                        return subs.map((a) => (
                          <option key={a.id} value={String(a.id)}>
                            {a.name}
                          </option>
                        ));
                      })()}
                    </select>
                  </div>
                </div>
                <Button
                  onClick={async () => {
                    if (!bulkAttendance || !bulkSecondaryAttendance) {
                      toast({
                        title: "اختر التمام الرئيسي والفرعي",
                        variant: "destructive",
                      });
                      return;
                    }
                    if (bulkUpdating) return;
                    setBulkUpdating(true);
                    try {
                      const selectedSoldiers = displayedBulkSoldiers.filter(
                        (s) => bulkSelectedIds.includes(s.id),
                      );
                      const updates = selectedSoldiers.map((s) => {
                        const entry: BulkUpdateByRegistryEntry = {
                          registryNumber: s.registryNumber,
                          phaseId: selectedPhaseId ? Number(selectedPhaseId) : undefined,
                        };
                        entry.attendanceTypeId = Number(bulkAttendance);
                        entry.subAttendanceTypeId = Number(
                          bulkSecondaryAttendance,
                        );
                        return entry;
                      });
                      const result = await soldiersService.bulkUpdateByRegistry(
                        { updates },
                      );
                      await reloadSoldiers();
                      await fetchApiStats();
                      const parts: string[] = [];
                      if (bulkAttendance) {
                        const attName =
                          attendanceTypes.find(
                            (a) => String(a.id) === bulkAttendance,
                          )?.name || bulkAttendance;
                        parts.push(`الرئيسي: "${attName}"`);
                      }
                      const subType = attendanceTypes.find(
                        (a) => String(a.id) === bulkSecondaryAttendance,
                      );
                      parts.push(
                        `الفرعي: "${subType?.name || bulkSecondaryAttendance}"`,
                      );
                      const updatedCount = result.updated ?? updates.length;
                      toast({
                        title: "تم التحديث",
                        description: `تم تحديث ${updatedCount} جندي — ${parts.join(" / ")}`,
                      });
                      setBulkSelectedIds([]);
                      setBulkAttendance("");
                      setBulkSecondaryAttendance("");
                    } catch (error) {
                      toast({
                        title: "خطأ",
                        description:
                          error instanceof Error
                            ? error.message
                            : "فشل تحديث التمام",
                        variant: "destructive",
                      });
                    } finally {
                      setBulkUpdating(false);
                    }
                  }}
                  disabled={
                    bulkUpdating || !bulkAttendance || !bulkSecondaryAttendance
                  }
                  className="w-full"
                >
                  <Check className="w-4 h-4 ml-2" />
                  {bulkUpdating ? "جارٍ التحديث..." : "تطبيق"}
                </Button>
              </div>
            )}
          </div>

          {/* Attendance types management */}
          <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-heading text-lg font-bold">أنواع التمام</h3>
                <p className="text-sm text-muted-foreground">
                  إضافة وتعديل أنواع التمامات وتحديد تأثيرها على القوة الفعلية
                </p>
              </div>
              <Button onClick={() => setShowAddAttType(true)}>
                <Plus className="w-4 h-4 ml-2" />
                إضافة نوع
              </Button>
            </div>
            <div className="space-y-4">
              {attendanceTypes
                .filter((t) => !t.parentId)
                .map((parent) => {
                  const children = attendanceTypes.filter(
                    (c) => c.parentId === parent.id,
                  );
                  return (
                    <div
                      key={parent.id}
                      className="border border-border rounded-xl p-3 bg-muted/10"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-4 h-4 rounded-full"
                            style={{ backgroundColor: parent.color }}
                          />
                          <span className="font-bold text-foreground">
                            {parent.name}
                          </span>
                          {parent.affectsStrength && (
                            <span className="text-[10px] bg-destructive/10 text-destructive px-1.5 py-0.5 rounded">
                              يؤثر ⚡
                            </span>
                          )}
                          {/* <span className="text-xs text-muted-foreground">— {phaseSoldiers.filter(s => getAttendanceName(s.attendanceTypeId, attendanceTypes) === parent.name || s.secondaryAttendance === parent.name).length} جندي</span> */}
                        </div>
                        <div className="flex gap-1">
                          <button
                            onClick={() => setEditAttType(parent)}
                            className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() =>
                              confirm({
                                description: `هل أنت متأكد من حذف نوع التمام "${parent.name}"؟ سيتم حذف جميع التمامات الفرعية التابعة له.`,
                                onConfirm: () =>
                                  handleDeleteAttendanceType(parent.id),
                              })
                            }
                            className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      {children.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pr-4 border-r-2 border-dashed border-border/60">
                          {children.map((c) => (
                            <div
                              key={c.id}
                              className="flex items-center justify-between border border-border/60 rounded-lg px-2 py-1.5 bg-card"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <div
                                  className="w-3 h-3 rounded-full shrink-0"
                                  style={{ backgroundColor: c.color }}
                                />
                                <span className="text-sm text-foreground truncate">
                                  {c.name}
                                </span>
                                {c.affectsStrength && (
                                  <span className="text-[10px] text-destructive">
                                    ⚡
                                  </span>
                                )}
                                {/* <span className="text-xs text-muted-foreground shrink-0">({phaseSoldiers.filter(s => getAttendanceName(s.attendanceTypeId, attendanceTypes) === c.name || s.secondaryAttendance === c.name).length})</span> */}
                              </div>
                              <div className="flex gap-1">
                                <button
                                  onClick={() => setEditAttType(c)}
                                  className="p-1 rounded text-muted-foreground hover:text-primary"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() =>
                                    confirm({
                                      description: `حذف "${c.name}"؟`,
                                      onConfirm: () =>
                                        handleDeleteAttendanceType(c.id, true),
                                    })
                                  }
                                  className="p-1 rounded text-muted-foreground hover:text-destructive"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-muted-foreground pr-4">
                          لا توجد تمامات فرعية. أضف تمامات فرعية تابعة لهذا
                          التمام.
                        </p>
                      )}
                    </div>
                  );
                })}
              {/* Orphan sub-attendances (parent missing) */}
              {attendanceTypes
                .filter(
                  (t) =>
                    t.parentId &&
                    !attendanceTypes.find((p) => p.id === t.parentId),
                )
                .map((t) => (
                  <div
                    key={t.id}
                    className="border border-amber-500/30 rounded-xl p-3 bg-amber-500/5 flex items-center justify-between"
                  >
                    <span className="text-sm">
                      ⚠️ {t.name} — تمام فرعي بدون رئيسي
                    </span>
                    <div className="flex gap-1">
                      <button
                        onClick={() => setEditAttType(t)}
                        className="p-1.5 text-muted-foreground hover:text-primary"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() =>
                          confirm({
                            description: `حذف "${t.name}"؟`,
                            onConfirm: () =>
                              handleDeleteAttendanceType(t.id, true),
                          })
                        }
                        className="p-1.5 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* Attendance summary */}
          <div className="bg-card border border-border rounded-2xl p-6">
            <h3 className="font-heading text-lg font-bold mb-4">
              ملخص التمامات
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="text-center p-4 bg-primary/5 border border-primary/20 rounded-xl">
                <p className="text-3xl font-heading font-bold text-primary">
                  {displayAttendanceStats.total}
                </p>
                <p className="text-sm text-muted-foreground">إجمالي القوة</p>
              </div>
              <div className="text-center p-4 bg-primary/5 border border-primary/20 rounded-xl">
                <p className="text-3xl font-heading font-bold text-primary">
                  {displayAttendanceStats.effectiveStrength}
                </p>
                <p className="text-sm text-muted-foreground">القوة الفعلية</p>
              </div>
              <div className="text-center p-4 bg-destructive/5 border border-destructive/20 rounded-xl">
                <p className="text-3xl font-heading font-bold text-destructive">
                  {displayAttendanceStats.absentCount}
                </p>
                <p className="text-sm text-muted-foreground">خارج القوة</p>
              </div>
              <div className="text-center p-4 bg-muted/30 border border-border rounded-xl">
                <p className="text-3xl font-heading font-bold text-foreground">
                  {displayAttendanceStats.total > 0
                    ? Math.round(
                        (displayAttendanceStats.effectiveStrength /
                          displayAttendanceStats.total) *
                          100,
                      )
                    : 0}
                  %
                </p>
                <p className="text-sm text-muted-foreground">نسبة التواجد</p>
              </div>
            </div>
            <div className="space-y-3">
              {(apiStats
                ? apiStats.attendance
                : attendanceTypes.map((t) => ({
                    name: t.name,
                    count: phaseSoldiers.filter(
                      (s) =>
                        getAttendanceName(
                          s.attendanceTypeId,
                          attendanceTypes,
                        ) === t.name || s.secondaryAttendance === t.name,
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
                      <span className="text-sm text-foreground min-w-[100px]">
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
                      <span className="text-sm font-bold text-foreground min-w-[40px] text-left">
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
                            <span className="min-w-[100px]">{sub.name}</span>
                            <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                              <div
                                className="h-full rounded-full"
                                style={{
                                  width: `${displayAttendanceStats.total > 0 ? (sub.count / displayAttendanceStats.total) * 100 : 0}%`,
                                  backgroundColor: color,
                                }}
                              />
                            </div>
                            <span className="font-bold min-w-[40px] text-left">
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

          {/* Add attendance type dialog */}
          <Dialog open={showAddAttType} onOpenChange={setShowAddAttType}>
            <DialogContent dir="rtl" className="max-w-md">
              <DialogHeader>
                <DialogTitle className="font-heading text-xl">
                  إضافة نوع تمام جديد
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground/80 mb-1.5">
                    اسم التمام
                  </label>
                  <Input
                    value={attTypeForm.name}
                    onChange={(e) =>
                      setAttTypeForm({ ...attTypeForm, name: e.target.value })
                    }
                    placeholder="مثال: إجازة عارضة"
                    className="rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground/80 mb-1.5">
                    تابع لتمام رئيسي{" "}
                    <span className="text-muted-foreground/60 text-xs">
                      (اختياري — اتركه فارغاً ليكون رئيسياً)
                    </span>
                  </label>
                  <select
                    value={attTypeForm.parentId || ""}
                    onChange={(e) =>
                      setAttTypeForm({
                        ...attTypeForm,
                        parentId: e.target.value || null,
                      })
                    }
                    className={selectClass}
                  >
                    <option value="">— تمام رئيسي —</option>
                    {attendanceTypes
                      .filter((a) => !a.parentId)
                      .map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name}
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground/80 mb-1.5">
                    اللون
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={attTypeForm.color}
                      onChange={(e) =>
                        setAttTypeForm({
                          ...attTypeForm,
                          color: e.target.value,
                        })
                      }
                      className="w-10 h-10 rounded-lg border border-input cursor-pointer"
                    />
                    <span className="text-sm text-muted-foreground">
                      {attTypeForm.color}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-xl">
                  <input
                    type="checkbox"
                    id="personnel-affects-str"
                    checked={attTypeForm.affectsStrength}
                    onChange={(e) =>
                      setAttTypeForm({
                        ...attTypeForm,
                        affectsStrength: e.target.checked,
                      })
                    }
                    className="rounded"
                  />
                  <label
                    htmlFor="personnel-affects-str"
                    className="text-sm cursor-pointer"
                  >
                    <span className="font-medium text-foreground">
                      يؤثر على القوة الفعلية
                    </span>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      عند التفعيل، الجنود بهذا التمام لن يُحسبوا ضمن القوة
                      الفعلية
                    </p>
                  </label>
                </div>
                <Button
                  onClick={() => {
                    if (!attTypeForm.name.trim()) {
                      toast({
                        title: "أدخل اسم التمام",
                        variant: "destructive",
                      });
                      return;
                    }
                    addAttendanceType({
                      name: attTypeForm.name,
                      affectsStrength: attTypeForm.affectsStrength,
                      color: attTypeForm.color,
                      sortOrder: attendanceTypes.length,
                      parentId: attTypeForm.parentId,
                    });
                    toast({ title: "تم إضافة نوع التمام" });
                    setAttTypeForm({
                      name: "",
                      affectsStrength: false,
                      color: "#6b7280",
                      parentId: null,
                    });
                    setShowAddAttType(false);
                  }}
                  className="w-full rounded-xl"
                >
                  إضافة
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          {/* Edit attendance type dialog */}
          <Dialog
            open={!!editAttType}
            onOpenChange={() => setEditAttType(null)}
          >
            <DialogContent dir="rtl" className="max-w-md">
              <DialogHeader>
                <DialogTitle className="font-heading text-xl">
                  تعديل نوع التمام
                </DialogTitle>
              </DialogHeader>
              {editAttType && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground/80 mb-1.5">
                      اسم التمام
                    </label>
                    <Input
                      value={editAttType.name}
                      onChange={(e) =>
                        setEditAttType({ ...editAttType, name: e.target.value })
                      }
                      className="rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground/80 mb-1.5">
                      تابع لتمام رئيسي
                    </label>
                    <select
                      value={editAttType.parentId || ""}
                      onChange={(e) =>
                        setEditAttType({
                          ...editAttType,
                          parentId: e.target.value || null,
                        })
                      }
                      className={selectClass}
                    >
                      <option value="">— تمام رئيسي —</option>
                      {attendanceTypes
                        .filter((a) => !a.parentId && a.id !== editAttType.id)
                        .map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.name}
                          </option>
                        ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground/80 mb-1.5">
                      اللون
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        value={editAttType.color}
                        onChange={(e) =>
                          setEditAttType({
                            ...editAttType,
                            color: e.target.value,
                          })
                        }
                        className="w-10 h-10 rounded-lg border border-input cursor-pointer"
                      />
                      <span className="text-sm text-muted-foreground">
                        {editAttType.color}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-xl">
                    <input
                      type="checkbox"
                      id="personnel-edit-affects-str"
                      checked={editAttType.affectsStrength}
                      onChange={(e) =>
                        setEditAttType({
                          ...editAttType,
                          affectsStrength: e.target.checked,
                        })
                      }
                      className="rounded"
                    />
                    <label
                      htmlFor="personnel-edit-affects-str"
                      className="text-sm cursor-pointer"
                    >
                      <span className="font-medium text-foreground">
                        يؤثر على القوة الفعلية
                      </span>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        عند التفعيل، الجنود بهذا التمام لن يُحسبوا ضمن القوة
                        الفعلية
                      </p>
                    </label>
                  </div>
                  <Button
                    onClick={handleSaveAttendanceType}
                    className="w-full rounded-xl"
                  >
                    حفظ
                  </Button>
                </div>
              )}
            </DialogContent>
          </Dialog>
        </div>
      )}
    </>
  );
};

export default AttendanceTab;
