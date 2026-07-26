import { useState, useCallback, useEffect } from "react";
import { EGYPTIAN_GOVERNORATES, Soldier } from "@/contexts/SoldiersContext";
import { soldiersService } from "@/services/Personnel/SoldiersService";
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
import { usePersonnelSharedState } from "./usePersonnelSharedState";
import {
  selectClass,
  RELIGIONS,
  MARITAL,
  QUALIFICATIONS,
  QUALIFICATION_LABELS,
  toOptionalNumber,
  religionToApi,
  maritalStatusToApi,
  getAttendanceName,
  governorateToApi,
  apiToGovernorate,
} from "./personnel.utils";
import { useDetailCardsCustomization } from "@/components/leader/useDetailCardsCustomization";
import DetailCardsCustomizationPanel from "@/components/leader/DetailCardsCustomizationPanel";

const emptyForm = {
  name: "",
  militaryNumber: "",
  registryNumber: "",
  unitId: "",
  weapon: "",
  specialization: "",
  religion: "مسلم" as Soldier["religion"],
  governorate: "",
  maritalStatus: "أعزب" as Soldier["maritalStatus"],
  attendanceTypeId: undefined,
  secondaryAttendance: "",
  qualification: "",
  transferUnit: "",
  transferDate: "",
};

const PERSONNEL_DETAIL_FIELD_KEYS = [
  "name",
  "militaryNumber",
  "registryNumber",
  "unit",
  "weapon",
  "specialization",
  "subUnit",
  "barracks",
  "religion",
  "governorate",
  "maritalStatus",
  "qualification",
  "attendance",
  "secondaryAttendance",
  "economicStatus",
  "transferUnit",
  "transferDate",
  "arrivalDate",
];

const SoldiersTab = () => {
  const activeTab = "soldiers";
  const {
    units,
    attendanceTypes,
    weaponOptions,
    specializationOptions,
    transferUnitOptions,
    transferUnitNames,
    transferUnitOpen,
    setTransferUnitOpen,
    selectedPhaseId,
    isViewingArchived,
    toast,
  } = usePersonnelSharedState();

  const [apiSoldiers, setApiSoldiers] = useState<Soldier[]>([]);
  const [apiMeta, setApiMeta] = useState<{
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [filters, setFilters] = useState({
    unit: "",
    governorate: "",
    religion: "",
    maritalStatus: "",
    search: "",
    mainAttendanceTypeId: "",
    subAttendanceTypeId: "",
    qualification: "",
    weapon: "",
    transferUnit: "",
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [viewSoldier, setViewSoldier] = useState<Soldier | null>(null);
  const [editSoldier, setEditSoldier] = useState<Soldier | null>(null);
  const [editForm, setEditForm] = useState(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState<Soldier | null>(null);
  const detailCardsCustom = useDetailCardsCustomization({
    storageKey: "personnel_soldier_detail_cards_custom",
    fieldKeys: PERSONNEL_DETAIL_FIELD_KEYS,
    defaultConfig: {
      columns: 2,
      labelFontSize: 12,
      valueFontSize: 14,
      labelColor: "",
      valueColor: "",
      cardBgColor: "",
      cardBorderColor: "",
      cardPadding: 10,
      gap: 8,
      borderRadius: 12,
    },
  });

  const getUnitName = (id: string) =>
    units.find((u) => u.id === id)?.name || "غير محدد";

  const fetchSoldiers = useCallback(async () => {
    if (!selectedPhaseId) {
      setApiSoldiers([]);
      setApiMeta(null);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await soldiersService.getSoldiers({
        page: currentPage,
        limit: pageSize,
        search: filters.search || undefined,
        unitId: filters.unit || undefined,
        governorate: governorateToApi(filters.governorate),
        religion: filters.religion || undefined,
        maritalStatus: filters.maritalStatus || undefined,
        attendanceTypeId: filters.mainAttendanceTypeId
          ? Number(filters.mainAttendanceTypeId)
          : undefined,
        subAttendanceTypeId: filters.subAttendanceTypeId
          ? Number(filters.subAttendanceTypeId)
          : undefined,
        qualification: filters.qualification || undefined,
        weapon: filters.weapon || undefined,
        transferUnit: filters.transferUnit || undefined,
        phaseId: selectedPhaseId,
        sortBy: "createdAt",
        sortOrder: "desc",
      });
      setApiSoldiers(res.data);
      setApiMeta(res.meta);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch soldiers");
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, filters, selectedPhaseId]);

  useEffect(() => {
    fetchSoldiers();
  }, [fetchSoldiers]);

  const handleFilterChange = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setFilters({
      unit: "",
      governorate: "",
      religion: "",
      maritalStatus: "",
      search: "",
      mainAttendanceTypeId: "",
      subAttendanceTypeId: "",
      qualification: "",
      weapon: "",
      transferUnit: "",
    });
    setCurrentPage(1);
  };

  const openEdit = (s: Soldier) => {
    const mainAttendanceId =
      s.attendanceTypeId ??
      (s.attendanceType?.id ? Number(s.attendanceType.id) : undefined);

    setEditSoldier(s);
    setEditForm({
      name: s.name,
      militaryNumber: s.militaryNumber,
      registryNumber: s.registryNumber,
      unitId: String(s.unitId || s.unit?.id || ""),
      weapon: typeof s.weapon === "string" ? s.weapon : s.weapon?.name || "",
      specialization:
        typeof s.specialization === "string"
          ? s.specialization
          : s.specialization?.name || "",
      religion: s.religion,
      governorate: s.governorate ? apiToGovernorate(s.governorate) : "",
      maritalStatus: s.maritalStatus,
      attendanceTypeId: mainAttendanceId,
      secondaryAttendance:
        s.secondaryAttendance || s.subAttendanceType?.name || "",
      qualification: s.qualification || "",
      transferUnit:
        s.transferUnitAr ||
        (typeof s.transferUnit === "string"
          ? s.transferUnit
          : s.transferUnit?.name) ||
        "",
      transferDate: s.transferDate || "",
    });
  };

  const handleSaveEdit = async () => {
    if (!editSoldier) return;
    try {
      await soldiersService.updateSoldier(editSoldier.id, {
        name: editForm.name || undefined,
        militaryNumber: editForm.militaryNumber || undefined,
        registryNumber: editForm.registryNumber || undefined,
        unitId: toOptionalNumber(editForm.unitId),
        weaponId: weaponOptions.find((w) => w.name === editForm.weapon)?.id,
        specializationId: specializationOptions.find(
          (sp) => sp.name === editForm.specialization,
        )?.id,
        religion: editForm.religion
          ? religionToApi(editForm.religion)
          : undefined,
        governorate: governorateToApi(editForm.governorate),
        maritalStatus: editForm.maritalStatus
          ? maritalStatusToApi(editForm.maritalStatus)
          : undefined,
        attendanceTypeId: editForm.attendanceTypeId || undefined,
        subAttendanceTypeId: attendanceTypes.find(
          (a) => a.name === editForm.secondaryAttendance,
        )?.id,
        qualification: editForm.qualification || undefined,
        transferUnitId: transferUnitOptions.find(
          (t) => t.name === editForm.transferUnit,
        )?.id,
        transferDate: editForm.transferDate || undefined,
      });
      setEditSoldier(null);
      await fetchSoldiers();
      toast({ title: "تم تعديل البيانات" });
    } catch (err) {
      toast({
        title: "خطأ",
        description: err instanceof Error ? err.message : "تعذر تحديث البيانات",
        variant: "destructive",
      });
    }
  };

  const handleDeleteSoldier = async () => {
    if (!deleteTarget) return;
    try {
      await soldiersService.deleteSoldier(deleteTarget.id);
      setApiSoldiers((prev) => prev.filter((s) => s.id !== deleteTarget.id));
      toast({ title: "تم حذف الجندي" });
    } catch (err) {
      toast({
        title: "خطأ",
        description: err instanceof Error ? err.message : "تعذر حذف الجندي",
        variant: "destructive",
      });
    }
    setDeleteTarget(null);
  };

  const exportCurrentSoldiers = async () => {
    if (!selectedPhaseId) return;

    try {
      // Show loading toast
      const loadingToast = toast({
        title: "جاري تحميل البيانات...",
        description: "يرجى الانتظار",
      });

      // Fetch ALL soldiers by pagination
      let allSoldiers: Soldier[] = [];
      let currentExportPage = 1;
      const exportPageSize = 100; // Fetch 100 records per page
      let hasMore = true;

      while (hasMore) {
        const res = await soldiersService.getSoldiers({
          page: currentExportPage,
          limit: exportPageSize,
          search: filters.search || undefined,
          unitId: filters.unit || undefined,
          governorate: governorateToApi(filters.governorate),
          religion: filters.religion || undefined,
          maritalStatus: filters.maritalStatus || undefined,
          attendanceTypeId: filters.mainAttendanceTypeId
            ? Number(filters.mainAttendanceTypeId)
            : undefined,
          subAttendanceTypeId: filters.subAttendanceTypeId
            ? Number(filters.subAttendanceTypeId)
            : undefined,
          qualification: filters.qualification || undefined,
          weapon: filters.weapon || undefined,
          transferUnit: filters.transferUnit || undefined,
          phaseId: selectedPhaseId,
          sortBy: "createdAt",
          sortOrder: "desc",
        });

        allSoldiers = [...allSoldiers, ...res.data];

        // Check if there are more pages
        hasMore = res.meta.hasNextPage;
        currentExportPage++;

        // Safety limit to prevent infinite loops
        if (currentExportPage > 1000) break;
      }

      // Apply client-side filters if any
      if (filters.subAttendanceTypeId) {
        allSoldiers = allSoldiers.filter((s) => {
          if (filters.subAttendanceTypeId) {
            const matchSub =
              (s.subAttendanceType?.id &&
                String(s.subAttendanceType.id) ===
                  filters.subAttendanceTypeId) ||
              (s.secondaryAttendance
                ? attendanceTypes.find(
                    (a) => String(a.id) === filters.subAttendanceTypeId,
                  )?.name === s.secondaryAttendance
                : false);
            if (!matchSub) return false;
          }
          return true;
        });
      }

      if (allSoldiers.length === 0) {
        toast({
          title: "لا توجد بيانات للتصدير",
          variant: "destructive",
        });
        return;
      }

      const data = allSoldiers.map((s) => ({
        الاسم: s.name,
        "الرقم العسكري": s.militaryNumber,
        "رقم السجل": s.registryNumber,
        الوحدة: s.unit?.name || getUnitName(s.unitId),
        السلاح: s.weapon?.name || "",
        التخصص: s.specialization?.name || "",
        الديانة: s.religion,
        المحافظة: apiToGovernorate(s.governorate),
        "الحالة الاجتماعية": s.maritalStatus,
        "الحالة الاقتصادية": s.economicStatus || "",
        "التمام الرئيسي":
          s.attendanceType?.name ||
          getAttendanceName(s.attendanceTypeId, attendanceTypes),
        "التمام الفرعي":
          s.subAttendanceType?.name || s.secondaryAttendance || "",
        "وحدة الترحيل": s.transferUnit || "",
        "تاريخ الترحيل": s.transferDate || "",
      }));

      const ws = XLSX.utils.json_to_sheet(data);
      ws["!cols"] = Object.keys(data[0] || {}).map(() => ({ wch: 20 }));
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "الجنود");

      const timestamp = new Date().toISOString().split("T")[0];
      XLSX.writeFile(wb, `الجنود_${timestamp}_${allSoldiers.length}.xlsx`);

      toast({
        title: `تم تصدير ${allSoldiers.length} جندي بنجاح`,
      });
    } catch (err) {
      toast({
        title: "خطأ في التصدير",
        description: err instanceof Error ? err.message : "فشل تصدير البيانات",
        variant: "destructive",
      });
    }
  };

  const totalCount = apiMeta?.total ?? 0;
  const totalPages = apiMeta?.totalPages ?? 1;
  const page = apiMeta?.page ?? 1;
  const displayedSoldiers = apiSoldiers;
  const displayedTotal = totalCount;
  const totalPagesFinal = totalPages;
  const pageFinal = page;
  const isFiltered = Object.values(filters).some(Boolean);
  const paginatedSoldiers = apiSoldiers;

  return (
    <>
      {/* ===== SOLDIERS LIST ===== */}
      {activeTab === "soldiers" && (
        <div className="space-y-6">
          {/* Filters */}
          <div className="bg-card border border-border rounded-2xl p-5">
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-8 gap-3">
              <div className="relative lg:col-span-2">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  value={filters.search}
                  onChange={(e) => handleFilterChange("search", e.target.value)}
                  placeholder="بحث بالاسم أو الرقم العسكري..."
                  className="rounded-xl pr-9"
                />
              </div>
              <select
                value={filters.unit}
                onChange={(e) => handleFilterChange("unit", e.target.value)}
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
                value={filters.governorate}
                onChange={(e) =>
                  handleFilterChange("governorate", e.target.value)
                }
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
                value={filters.religion}
                onChange={(e) => handleFilterChange("religion", e.target.value)}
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
                value={filters.mainAttendanceTypeId}
                onChange={(e) => {
                  setFilters((prev) => ({
                    ...prev,
                    mainAttendanceTypeId: e.target.value,
                    subAttendanceTypeId: "",
                  }));
                  setCurrentPage(1);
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
                value={filters.subAttendanceTypeId}
                onChange={(e) =>
                  handleFilterChange("subAttendanceTypeId", e.target.value)
                }
                className={selectClass}
                disabled={!filters.mainAttendanceTypeId}
              >
                <option value="">التمام الفرعي</option>
                {attendanceTypes
                  .filter(
                    (a) =>
                      a.parentId &&
                      String(a.parentId) === filters.mainAttendanceTypeId,
                  )
                  .map((a) => (
                    <option key={a.id} value={String(a.id)}>
                      {a.name}
                    </option>
                  ))}
              </select>
              <select
                value={filters.qualification}
                onChange={(e) =>
                  handleFilterChange("qualification", e.target.value)
                }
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
                value={filters.weapon}
                onChange={(e) => handleFilterChange("weapon", e.target.value)}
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
                value={filters.maritalStatus}
                onChange={(e) =>
                  handleFilterChange("maritalStatus", e.target.value)
                }
                className={selectClass}
              >
                <option value="">الحالة الاجتماعية</option>
                {MARITAL.map((m) => (
                  <option key={m} value={maritalStatusToApi(m)}>
                    {m}
                  </option>
                ))}
              </select>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    className={`${selectClass} justify-between overflow-hidden ${!filters.transferUnit ? "text-muted-foreground" : ""}`}
                  >
                    <span className="truncate">
                      {filters.transferUnit || "كل وحدات الترحيل"}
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
                          onSelect={() =>
                            handleFilterChange("transferUnit", "")
                          }
                        >
                          <Check
                            className={`ml-2 h-4 w-4 ${!filters.transferUnit ? "opacity-100" : "opacity-0"}`}
                          />
                          كل وحدات الترحيل
                        </CommandItem>
                        {transferUnitNames.map((t) => (
                          <CommandItem
                            key={t}
                            value={t}
                            onSelect={() =>
                              handleFilterChange("transferUnit", t)
                            }
                          >
                            <Check
                              className={`ml-2 h-4 w-4 ${filters.transferUnit === t ? "opacity-100" : "opacity-0"}`}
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
                className="mt-3 text-sm text-primary hover:underline flex items-center gap-1"
              >
                <X className="w-3 h-3" /> مسح الفلاتر
              </button>
            )}
          </div>

          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-border flex items-center justify-between">
              <h3 className="font-heading text-lg font-bold text-foreground">
                سجل الجنود
              </h3>
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={exportCurrentSoldiers}
                  disabled={paginatedSoldiers.length === 0}
                >
                  <Download className="w-4 h-4 ml-1" />
                  تحميل Excel ({displayedTotal})
                </Button>
                <span className="text-sm text-muted-foreground">
                  {displayedTotal} جندي
                </span>
              </div>
            </div>

            {error && (
              <div className="flex items-center justify-between px-6 py-3 bg-destructive/5 border-b border-destructive/20">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-destructive" />
                  <span className="text-sm text-destructive">{error}</span>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={fetchSoldiers}
                  className="text-xs"
                >
                  إعادة المحاولة
                </Button>
              </div>
            )}

            {loading && apiSoldiers.length === 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-muted/30 border-b border-border">
                      <th className="text-right py-3 px-4 text-muted-foreground font-medium">
                        الاسم
                      </th>
                      <th className="text-right py-3 px-4 text-muted-foreground font-medium">
                        الرقم العسكري
                      </th>
                      <th className="text-right py-3 px-4 text-muted-foreground font-medium">
                        الوحدة
                      </th>
                      <th className="text-right py-3 px-4 text-muted-foreground font-medium">
                        السلاح
                      </th>
                      <th className="text-right py-3 px-4 text-muted-foreground font-medium">
                        المحافظة
                      </th>
                      <th className="text-right py-3 px-4 text-muted-foreground font-medium">
                        الحالة
                      </th>
                      <th className="text-center py-3 px-4 text-muted-foreground font-medium w-[120px]">
                        إجراءات
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i} className="border-b border-border/50">
                        {Array.from({ length: 7 }).map((_, j) => (
                          <td key={j} className="py-3 px-4">
                            <div
                              className="h-4 bg-muted/50 rounded animate-pulse"
                              style={{ width: `${50 + ((j * 7) % 40)}%` }}
                            />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : paginatedSoldiers.length === 0 && !loading ? (
              <div className="text-center py-16 text-muted-foreground">
                <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>
                  {isFiltered
                    ? "لا توجد نتائج مطابقة للفلاتر"
                    : "لا يوجد جنود مسجلين بعد"}
                </p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-muted/30 border-b border-border">
                        <th className="text-right py-3 px-4 text-muted-foreground font-medium">
                          الاسم
                        </th>
                        <th className="text-right py-3 px-4 text-muted-foreground font-medium">
                          رقم السجل
                        </th>
                        <th className="text-right py-3 px-4 text-muted-foreground font-medium">
                          الوحدة
                        </th>
                        <th className="text-right py-3 px-4 text-muted-foreground font-medium">
                          السلاح
                        </th>
                        <th className="text-right py-3 px-4 text-muted-foreground font-medium">
                          التمام الرئيسي
                        </th>
                        <th className="text-right py-3 px-4 text-muted-foreground font-medium">
                          التمام الفرعي
                        </th>
                        <th className="text-center py-3 px-4 text-muted-foreground font-medium w-[120px]">
                          إجراءات
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedSoldiers.map((s) => (
                        <tr
                          key={s.id}
                          className="border-b border-border/50 hover:bg-muted/20 transition-colors"
                        >
                          <td className="py-3 px-4 text-foreground font-medium">
                            {s.name}
                          </td>
                          <td className="py-3 px-4 text-foreground font-mono text-xs">
                            {s.registryNumber}
                          </td>
                          <td className="py-3 px-4 text-foreground">
                            {s.unit?.name || "—"}
                          </td>
                          <td className="py-3 px-4 text-foreground">
                            {s.weapon?.name || "—"}
                          </td>
                          <td className="py-3 px-4 text-foreground">
                            {s.attendanceType?.name || "—"}
                          </td>
                          <td className="py-3 px-4 text-foreground">
                            {s.subAttendanceType?.name || "—"}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center justify-center gap-1">
                              <button
                                onClick={() => setViewSoldier(s)}
                                className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                                title="عرض"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              {!isViewingArchived && (
                                <>
                                  <button
                                    onClick={() => openEdit(s)}
                                    className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                                    title="تعديل"
                                  >
                                    <Edit2 className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() => setDeleteTarget(s)}
                                    className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                                    title="حذف"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="flex items-center justify-between px-4 py-3 border-t border-border">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">
                      صفحة {pageFinal} من {totalPagesFinal || 1}
                    </span>
                    <select
                      value={pageSize}
                      onChange={(e) => {
                        setPageSize(Number(e.target.value));
                        setCurrentPage(1);
                      }}
                      className="h-7 rounded-lg border border-input bg-background px-2 text-xs"
                    >
                      {[10, 25, 50, 100].map((n) => (
                        <option key={n} value={n}>
                          {n} صف
                        </option>
                      ))}
                    </select>
                  </div>
                  {totalPagesFinal > 1 && (
                    <div className="flex items-center gap-1">
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 w-8 p-0"
                        disabled={pageFinal <= 1}
                        onClick={() => setCurrentPage(pageFinal - 1)}
                      >
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                      {Array.from(
                        { length: Math.min(totalPagesFinal, 5) },
                        (_, i) => {
                          const start = Math.max(
                            1,
                            Math.min(pageFinal - 2, totalPagesFinal - 4),
                          );
                          const p = start + i;
                          if (p > totalPagesFinal) return null;
                          return (
                            <Button
                              key={p}
                              size="sm"
                              variant={p === pageFinal ? "default" : "outline"}
                              className="h-8 w-8 p-0 text-xs"
                              onClick={() => setCurrentPage(p)}
                            >
                              {p}
                            </Button>
                          );
                        },
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 w-8 p-0"
                        disabled={pageFinal >= totalPagesFinal}
                        onClick={() => setCurrentPage(pageFinal + 1)}
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
      {/* ===== VIEW SOLDIER DIALOG ===== */}
      <Dialog open={!!viewSoldier} onOpenChange={() => setViewSoldier(null)}>
        <DialogContent className="w-fit min-w-[700px] max-w-[90vw]" dir="rtl">
          <DialogHeader className="flex flex-row items-center justify-between gap-3 space-y-0">
            <DialogTitle className="font-heading text-xl">
              بيانات الجندي
            </DialogTitle>
            {viewSoldier && (
              <DetailCardsCustomizationPanel
                config={detailCardsCustom.config}
                update={detailCardsCustom.update}
                resetAll={detailCardsCustom.resetAll}
                moveField={detailCardsCustom.moveField}
                toggleHighlight={detailCardsCustom.toggleHighlight}
                isHighlighted={detailCardsCustom.isHighlighted}
                fieldKeys={PERSONNEL_DETAIL_FIELD_KEYS}
              />
            )}
          </DialogHeader>
          {viewSoldier && (() => {
            const detailRowsMap = {
              name: { label: "الاسم", value: viewSoldier.name },
              militaryNumber: { label: "الرقم العسكري", value: viewSoldier.militaryNumber },
              registryNumber: { label: "رقم السجل", value: viewSoldier.registryNumber },
              unit: { label: "الوحدة", value: viewSoldier.unit?.name || "—" },
              weapon: { label: "السلاح", value: viewSoldier.weapon?.name || "—" },
              specialization: { label: "التخصص", value: viewSoldier.specialization?.name || "—" },
              subUnit: { label: "الجناح/الكتيبة", value: viewSoldier.subUnit?.name || "—" },
              barracks: { label: "العنبر", value: viewSoldier.barracks?.name || "—" },
              religion: { label: "الديانة", value: viewSoldier.religionAr || "—" },
              governorate: { label: "المحافظة", value: apiToGovernorate(viewSoldier.governorate) || "—" },
              maritalStatus: { label: "الحالة الاجتماعية", value: viewSoldier.maritalStatusAr || "—" },
              qualification: {
                label: "المؤهل",
                value:
                  QUALIFICATION_LABELS[viewSoldier.qualification || ""] ||
                  viewSoldier.qualification ||
                  "—",
              },
              attendance: { label: "التمام الرئيسي", value: viewSoldier.attendanceType?.name || "—" },
              secondaryAttendance: { label: "التمام الفرعي", value: viewSoldier.subAttendanceType?.name || "—" },
              economicStatus: { label: "الحالة الاقتصادية", value: viewSoldier.economicStatusAr || "—" },
              transferUnit: {
                label: "وحدة الترحيل",
                value:
                  typeof viewSoldier.transferUnit === "string"
                    ? viewSoldier.transferUnit
                    : viewSoldier.transferUnit?.name || "—",
              },
              transferDate: { label: "تاريخ الترحيل", value: viewSoldier.transferDateAr || "—" },
              arrivalDate: { label: "تاريخ التسجيل", value: viewSoldier.arrivalDateAr || "—" },
            };
            const detailRows = detailCardsCustom
              .getFieldOrder()
              .map((key) => {
                if (!detailCardsCustom.isFieldVisible(key)) return null;
                const row = detailRowsMap[key as keyof typeof detailRowsMap];
                return row ? { ...row, key } : null;
              })
              .filter(Boolean) as Array<{ key: string; label: string; value: string }>;
            const dc = detailCardsCustom.config;
            const gridStyle = {
              gridTemplateColumns: `repeat(${dc.columns}, minmax(0, 1fr))`,
              gap: `${dc.gap}px`,
            };

            return (
            <div className="space-y-4">
              <div className="grid" style={gridStyle}>
                {detailRows.map((row) => {
                  const highlighted = detailCardsCustom.isHighlighted(row.key) && row.value !== "—";
                  return (
                  <div
                    key={row.key}
                    className={`flex items-start gap-3 ${!dc.cardBgColor ? "bg-muted/30" : ""} ${!dc.cardBorderColor ? "border-border/50" : ""}`}
                    style={{
                      padding: `${dc.cardPadding}px`,
                      borderRadius: `${dc.borderRadius}px`,
                      backgroundColor: dc.cardBgColor || undefined,
                      borderColor: dc.cardBorderColor || undefined,
                      borderWidth: "1px",
                      borderStyle: "solid",
                    }}
                  >
                    <span
                      className={`w-28 shrink-0 text-right font-medium pt-0.5 ${!dc.labelColor ? "text-primary" : ""}`}
                      style={{ fontSize: `${dc.labelFontSize}px`, color: dc.labelColor || undefined }}
                    >
                      {row.label}
                    </span>
                    <span
                      className={`flex-1 text-left font-semibold whitespace-normal break-words leading-6 ${!dc.valueColor ? "text-foreground" : ""}`}
                      style={{
                        fontSize: `${dc.valueFontSize}px`,
                        color: highlighted ? "#000" : dc.valueColor || undefined,
                        backgroundColor: highlighted ? dc.highlightColor || "#fbbf24" : undefined,
                        borderRadius: highlighted ? "999px" : undefined,
                        padding: highlighted ? "2px 10px" : undefined,
                      }}
                      title={String(row.value)}
                    >
                      {row.value}
                    </span>
                  </div>
                  );
                })}
              </div>
              <div className="flex gap-2 pt-2 border-t border-border/50">
                {" "}
                {!isViewingArchived && (
                  <Button
                    variant="outline"
                    className="flex-1 rounded-xl"
                    onClick={() => {
                      setViewSoldier(null);
                      openEdit(viewSoldier);
                    }}
                  >
                    <Edit2 className="w-4 h-4 ml-2" /> تعديل
                  </Button>
                )}
                <Button
                  variant="ghost"
                  className="flex-1 rounded-xl"
                  onClick={() => setViewSoldier(null)}
                >
                  إغلاق
                </Button>
              </div>
            </div>
            );
          })()}
        </DialogContent>
      </Dialog>
      {/* ===== EDIT SOLDIER DIALOG ===== */}
      <Dialog
        open={!!editSoldier}
        onOpenChange={() => {
          setEditSoldier(null);
        }}
      >
        <DialogContent dir="rtl" className="max-w-2xl p-0 overflow-hidden">
          {editSoldier &&
            (() => {
              const mainAttType = attendanceTypes.find(
                (a) =>
                  String(a.id) === String(editForm.attendanceTypeId) &&
                  !a.parentId,
              );
              const subAttOptions = mainAttType
                ? attendanceTypes.filter((a) => a.parentId === mainAttType.id)
                : [];
              const fieldLabel =
                "text-[11px] font-medium text-muted-foreground mb-1 block";
              const fieldWrap =
                "rounded-lg border border-border/60 bg-muted/30 p-3 hover:bg-muted/50 transition-colors";
              return (
                <>
                  <div className="bg-gradient-to-l from-primary/10 via-primary/5 to-transparent border-b border-border px-6 py-4">
                    <DialogHeader>
                      <DialogTitle className="font-heading text-lg flex items-center gap-2">
                        <Edit2 className="w-5 h-5 text-primary" />
                        تعديل بيانات الجندي
                      </DialogTitle>
                      <p className="text-xs text-muted-foreground mt-1">
                        {editSoldier.name} — {editSoldier.militaryNumber}
                      </p>
                    </DialogHeader>
                  </div>
                  <div className="px-6 py-4 max-h-[70vh] overflow-y-auto space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className={fieldWrap}>
                        <label className={fieldLabel}>الاسم الكامل</label>
                        <Input
                          value={editForm.name}
                          onChange={(e) =>
                            setEditForm({ ...editForm, name: e.target.value })
                          }
                          className="rounded-lg h-9"
                        />
                      </div>
                      <div className={fieldWrap}>
                        <label className={fieldLabel}>الرقم العسكري</label>
                        <Input
                          value={editForm.militaryNumber}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              militaryNumber: e.target.value,
                            })
                          }
                          className="rounded-lg h-9"
                        />
                      </div>
                      <div className={fieldWrap}>
                        <label className={fieldLabel}>رقم السجل</label>
                        <Input
                          value={editForm.registryNumber}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              registryNumber: e.target.value,
                            })
                          }
                          className="rounded-lg h-9"
                        />
                      </div>
                      <div className={fieldWrap}>
                        <label className={fieldLabel}>الوحدة</label>
                        <select
                          value={editForm.unitId}
                          onChange={(e) =>
                            setEditForm({ ...editForm, unitId: e.target.value })
                          }
                          className={selectClass}
                        >
                          <option value="">اختر الوحدة</option>
                          {units.map((u) => (
                            <option key={u.id} value={u.id}>
                              {u.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className={fieldWrap}>
                        <label className={fieldLabel}>التمام الرئيسي</label>
                        <select
                          value={String(editForm.attendanceTypeId || "")}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              attendanceTypeId: Number(e.target.value),
                              secondaryAttendance: "",
                            })
                          }
                          className={selectClass}
                        >
                          <option value="">—</option>
                          {attendanceTypes
                            .filter((t) => !t.parentId)
                            .map((t) => (
                              <option key={t.id} value={String(t.id)}>
                                {t.name}
                              </option>
                            ))}
                        </select>
                      </div>
                      <div className={fieldWrap}>
                        <label className={fieldLabel}>
                          التمام الفرعي{" "}
                          {!mainAttType && (
                            <span className="text-muted-foreground/60">
                              (اختر التمام الرئيسي أولاً)
                            </span>
                          )}
                        </label>
                        <select
                          value={editForm.secondaryAttendance}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              secondaryAttendance: e.target.value,
                            })
                          }
                          className={selectClass}
                          disabled={!mainAttType || subAttOptions.length === 0}
                        >
                          <option value="">—</option>
                          {subAttOptions.map((a) => (
                            <option key={a.id} value={a.name}>
                              {a.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className={fieldWrap}>
                        <label className={fieldLabel}>الديانة</label>
                        <select
                          value={editForm.religion}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              religion: e.target.value as Soldier["religion"],
                            })
                          }
                          className={selectClass}
                        >
                          {RELIGIONS.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className={fieldWrap}>
                        <label className={fieldLabel}>السلاح</label>
                        <select
                          value={editForm.weapon}
                          onChange={(e) =>
                            setEditForm({ ...editForm, weapon: e.target.value })
                          }
                          className={selectClass}
                        >
                          <option value="">اختر السلاح</option>
                          {weaponOptions.map((weapon) => (
                            <option key={weapon.id} value={weapon.name}>
                              {weapon.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className={fieldWrap}>
                        <label className={fieldLabel}>التخصص</label>
                        <select
                          value={editForm.specialization}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              specialization: e.target.value,
                            })
                          }
                          className={selectClass}
                        >
                          <option value="">اختر التخصص</option>
                          {specializationOptions.map((sp) => (
                            <option key={sp.id} value={sp.name}>
                              {sp.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className={fieldWrap}>
                        <label className={fieldLabel}>المحافظة</label>
                        <select
                          value={editForm.governorate}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              governorate: e.target.value,
                            })
                          }
                          className={selectClass}
                        >
                          <option value="">اختر المحافظة</option>
                          {EGYPTIAN_GOVERNORATES.map((g) => (
                            <option key={g} value={g}>
                              {g}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className={fieldWrap}>
                        <label className={fieldLabel}>المؤهل</label>
                        <select
                          value={editForm.qualification}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              qualification: e.target.value,
                            })
                          }
                          className={selectClass}
                        >
                          <option value="">بدون</option>
                          {QUALIFICATIONS.map((q) => (
                            <option key={q.value} value={q.value}>
                              {q.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className={fieldWrap}>
                        <label className={fieldLabel}>الحالة الاجتماعية</label>
                        <select
                          value={editForm.maritalStatus}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              maritalStatus: e.target
                                .value as Soldier["maritalStatus"],
                            })
                          }
                          className={selectClass}
                        >
                          {MARITAL.map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className={fieldWrap}>
                        <label className={fieldLabel}>وحدة الترحيل</label>
                        <Popover
                          open={transferUnitOpen}
                          onOpenChange={setTransferUnitOpen}
                        >
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              role="combobox"
                              aria-expanded={transferUnitOpen}
                              className={`w-full justify-between rounded-lg h-9 font-normal overflow-hidden ${!editForm.transferUnit ? "text-muted-foreground" : ""}`}
                            >
                              <span className="truncate">
                                {editForm.transferUnit || "بدون"}
                              </span>
                              <ChevronsUpDown className="mr-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent
                            className="w-[--radix-popover-trigger-width] p-0"
                            align="start"
                          >
                            <Command>
                              <CommandInput placeholder="ابحث عن وحدة ترحيل..." />
                              <CommandList>
                                <CommandEmpty>لا توجد نتائج</CommandEmpty>
                                <CommandGroup>
                                  <CommandItem
                                    value="بدون"
                                    onSelect={() => {
                                      setEditForm({
                                        ...editForm,
                                        transferUnit: "",
                                        transferDate: "",
                                      });
                                      setTransferUnitOpen(false);
                                    }}
                                  >
                                    <Check
                                      className={`ml-2 h-4 w-4 ${!editForm.transferUnit ? "opacity-100" : "opacity-0"}`}
                                    />
                                    بدون
                                  </CommandItem>
                                  {transferUnitNames.map((t) => (
                                    <CommandItem
                                      key={t}
                                      value={t}
                                      onSelect={() => {
                                        setEditForm({
                                          ...editForm,
                                          transferUnit: t,
                                          transferDate: new Date()
                                            .toISOString()
                                            .split("T")[0],
                                        });
                                        setTransferUnitOpen(false);
                                      }}
                                    >
                                      <Check
                                        className={`ml-2 h-4 w-4 ${editForm.transferUnit === t ? "opacity-100" : "opacity-0"}`}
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
                      <div className={fieldWrap}>
                        <label className={fieldLabel}>تاريخ الترحيل</label>
                        <Input
                          type="date"
                          value={editForm.transferDate}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              transferDate: e.target.value,
                            })
                          }
                          className="rounded-lg h-9"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="border-t border-border bg-muted/20 px-6 py-3 flex gap-2 justify-end">
                    <Button
                      variant="outline"
                      onClick={() => setEditSoldier(null)}
                    >
                      إلغاء
                    </Button>
                    <Button onClick={handleSaveEdit}>حفظ التعديلات</Button>
                  </div>
                </>
              );
            })()}
        </DialogContent>
      </Dialog>
      {/* ===== DELETE CONFIRMATION ===== */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={() => setDeleteTarget(null)}
      >
        <AlertDialogContent dir="rtl">
          <AlertDialogHeader>
            <AlertDialogTitle>تأكيد الحذف</AlertDialogTitle>
            <AlertDialogDescription>
              هل أنت متأكد من حذف الجندي{" "}
              <span className="font-bold text-foreground">
                {deleteTarget?.name}
              </span>
              ؟ لا يمكن التراجع عن هذا الإجراء.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-row-reverse gap-2">
            <AlertDialogAction
              onClick={handleDeleteSoldier}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              حذف
            </AlertDialogAction>
            <AlertDialogCancel>إلغاء</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default SoldiersTab;
