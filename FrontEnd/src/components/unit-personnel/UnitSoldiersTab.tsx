// @ts-nocheck
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  X,
  Download,
  Upload,
  Eye,
  Edit2,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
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
import { ECONOMIC_STATUSES, economicStatusToApi, selectClass } from "./unitPersonnel.shared";
import { soldiersService } from "@/services/Personnel/SoldiersService";
import { EGYPTIAN_GOVERNORATES } from "@/enums";
import {
  apiToGovernorate,
  governorateToApi,
  MARITAL,
  maritalStatusToApi,
} from "@/components/personnel/personnel.utils";

const UnitSoldiersTab = ({
  soldierFilters,
  setSoldierFilters,
  setSoldiersPage,
  filteredSoldiers,
  exportFilteredSoldiers,
  handleSmartImport,
  unitImportResult,
  downloadUnitImportErrors,
  clearUnitImportResult,
  importRefreshKey,
  subUnits,
  unitBarracks,
  attendanceTypes,
  transferUnits = [],
  soldiersPage,
  pageSize,
  setPageSize,
  getSubUnitName,
  getBarracksName,
  getAttName,
  getAttColor,
  setViewingSoldier,
  setEditingSoldier,
  isViewingArchived,
  editingSoldier,
  viewingSoldier,
  updateSoldier,
  specializations,
  getBarracksAvailable,
  reloadBarracks,
  toast,
  setEditingSoldierState,
  setViewingSoldierState,
  currentUnitId,
  selectedPhaseId,
}) => {
  const [apiSoldiers, setApiSoldiers] = useState([]);
  const [apiMeta, setApiMeta] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const normalizeSoldier = useCallback(
    (s) => ({
      ...s,
      subUnitId:
        s.subUnit?.id !== undefined && s.subUnit?.id !== null
          ? String(s.subUnit.id)
          : s.subUnitId !== undefined && s.subUnitId !== null
            ? String(s.subUnitId)
            : undefined,
      barracksId:
        s.barracks?.id !== undefined && s.barracks?.id !== null
          ? String(s.barracks.id)
          : s.barracksId !== undefined && s.barracksId !== null
            ? String(s.barracksId)
            : undefined,
      attendanceTypeId:
        s.attendanceTypeId ??
        (s.attendanceType?.id ? Number(s.attendanceType.id) : undefined),
      weapon: typeof s.weapon === "string" ? s.weapon : s.weapon?.name || "",
      specialization:
        typeof s.specialization === "string"
          ? s.specialization
          : s.specialization?.name || "",
      religion: s.religionAr || s.religion,
      maritalStatus: s.maritalStatusAr || s.maritalStatus,
      economicStatus: s.economicStatusAr || s.economicStatus || "",
      transferUnit:
        typeof s.transferUnit === "string"
          ? s.transferUnit
          : s.transferUnit?.name || "",
      subAttendanceTypeId: s.subAttendanceType?.id
        ? Number(s.subAttendanceType.id)
        : null,
      secondaryAttendance:
        s.secondaryAttendance || s.subAttendanceType?.name || "",
    }),
    [],
  );

  const openEditSoldier = useCallback(
    (soldier) => {
      setEditingSoldier(normalizeSoldier(soldier));
    },
    [normalizeSoldier, setEditingSoldier],
  );

  const fetchSoldiers = useCallback(async () => {
    if (!currentUnitId) {
      setApiSoldiers([]);
      setApiMeta(null);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await soldiersService.getSoldiers({
        page: soldiersPage,
        limit: pageSize,
        search: soldierFilters.search || undefined,
        unitId: currentUnitId,
        subUnitId: soldierFilters.subUnit || undefined,
        barracksId: soldierFilters.barracks || undefined,
        housingStatus: soldierFilters.housingStatus || undefined,
        governorate: governorateToApi(soldierFilters.governorate),
        religion: soldierFilters.religion || undefined,
        maritalStatus: soldierFilters.maritalStatus || undefined,
        economicStatus: economicStatusToApi(soldierFilters.economicStatus),
        transferUnit: soldierFilters.transferUnit || undefined,
        attendanceTypeId: soldierFilters.mainAttendanceTypeId
          ? Number(soldierFilters.mainAttendanceTypeId)
          : undefined,
        subAttendanceTypeId: soldierFilters.subAttendanceTypeId
          ? Number(soldierFilters.subAttendanceTypeId)
          : undefined,
        phaseId: selectedPhaseId || undefined,
        sortBy: "createdAt",
        sortOrder: "desc",
      });

      setApiSoldiers(response.data.map(normalizeSoldier));
      setApiMeta(response.meta);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch soldiers");
    } finally {
      setLoading(false);
    }
  }, [
    currentUnitId,
    normalizeSoldier,
    pageSize,
    selectedPhaseId,
    soldierFilters.barracks,
    soldierFilters.economicStatus,
    soldierFilters.mainAttendanceTypeId,
    soldierFilters.governorate,
    soldierFilters.housingStatus,
    soldierFilters.maritalStatus,
    soldierFilters.religion,
    soldierFilters.search,
    soldierFilters.subUnit,
    soldierFilters.subAttendanceTypeId,
    soldierFilters.transferUnit,
    soldiersPage,
    importRefreshKey,
  ]);

  const handleExportAllFiltered = useCallback(async () => {
    if (!currentUnitId) {
      return;
    }

    try {
      let page = 1;
      let totalPages = 1;
      const allSoldiers = [];

      do {
        const response = await soldiersService.getSoldiers({
          page,
          limit: 100,
          search: soldierFilters.search || undefined,
          unitId: currentUnitId,
          subUnitId: soldierFilters.subUnit || undefined,
          barracksId: soldierFilters.barracks || undefined,
          housingStatus: soldierFilters.housingStatus || undefined,
          governorate: governorateToApi(soldierFilters.governorate),
          religion: soldierFilters.religion || undefined,
          maritalStatus: soldierFilters.maritalStatus || undefined,
          economicStatus: economicStatusToApi(soldierFilters.economicStatus),
          transferUnit: soldierFilters.transferUnit || undefined,
          attendanceTypeId: soldierFilters.mainAttendanceTypeId
            ? Number(soldierFilters.mainAttendanceTypeId)
            : undefined,
          subAttendanceTypeId: soldierFilters.subAttendanceTypeId
            ? Number(soldierFilters.subAttendanceTypeId)
            : undefined,
          phaseId: selectedPhaseId || undefined,
          sortBy: "createdAt",
          sortOrder: "desc",
        });

        allSoldiers.push(...response.data.map(normalizeSoldier));
        totalPages = response.meta?.totalPages ?? 1;
        page += 1;
      } while (page <= totalPages);

      const exportableSoldiers = allSoldiers.filter((s) => {
        if (soldierFilters.subUnit && s.subUnitId !== soldierFilters.subUnit) {
          return false;
        }
        if (
          soldierFilters.barracks &&
          s.barracksId !== soldierFilters.barracks
        ) {
          return false;
        }
        if (
          soldierFilters.economicStatus &&
          s.economicStatus !== soldierFilters.economicStatus
        ) {
          return false;
        }
        if (
          soldierFilters.maritalStatus &&
          s.maritalStatus !== soldierFilters.maritalStatus
        ) {
          return false;
        }
        if (soldierFilters.transferUnit && s.transferUnit !== soldierFilters.transferUnit) {
          return false;
        }
        if (soldierFilters.housingStatus === "housed" && !s.barracksId) {
          return false;
        }
        if (soldierFilters.housingStatus === "unhoused" && s.barracksId) {
          return false;
        }
        return true;
      });

      exportFilteredSoldiers(exportableSoldiers);
    } catch (exportError) {
      toast({
        title: "خطأ في التصدير",
        description:
          exportError instanceof Error
            ? exportError.message
            : "فشل تصدير الجنود",
        variant: "destructive",
      });
    }
  }, [
    currentUnitId,
    exportFilteredSoldiers,
    normalizeSoldier,
    selectedPhaseId,
    soldierFilters.barracks,
    soldierFilters.economicStatus,
    soldierFilters.housingStatus,
    soldierFilters.mainAttendanceTypeId,
    soldierFilters.governorate,
    soldierFilters.maritalStatus,
    soldierFilters.religion,
    soldierFilters.search,
    soldierFilters.subAttendanceTypeId,
    soldierFilters.subUnit,
    soldierFilters.transferUnit,
    toast,
  ]);

  useEffect(() => {
    fetchSoldiers();
  }, [fetchSoldiers]);

  const displayedSoldiers = useMemo(() => {
    return apiSoldiers;
  }, [apiSoldiers]);

  const unitSubUnits = useMemo(
    () => subUnits.filter((subUnit) => subUnit.unitId === currentUnitId),
    [currentUnitId, subUnits],
  );

  const totalPages = apiMeta?.totalPages ?? 1;
  const currentPage = apiMeta?.page ?? soldiersPage;
  const totalSoldiersCount = apiMeta?.total ?? displayedSoldiers.length;

  return (
    <div className="space-y-6">
      <div className="bg-card border border-border rounded-2xl p-5 space-y-3">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="relative col-span-2">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={soldierFilters.search}
              onChange={(e) => {
                setSoldierFilters({
                  ...soldierFilters,
                  search: e.target.value,
                });
                setSoldiersPage(1);
              }}
              placeholder="بحث بالاسم أو الرقم العسكري أو السجل..."
              className="rounded-xl pr-9"
            />
          </div>
          <select
            value={soldierFilters.subUnit}
            onChange={(e) => {
              setSoldierFilters({
                ...soldierFilters,
                subUnit: e.target.value,
                barracks: "",
              });
              setSoldiersPage(1);
            }}
            className={selectClass}
          >
            <option value="">الأجنحة/الكتائب</option>
            {unitSubUnits.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <select
            value={soldierFilters.barracks}
            onChange={(e) => {
              setSoldierFilters({
                ...soldierFilters,
                barracks: e.target.value,
                housingStatus: e.target.value
                  ? "housed"
                  : soldierFilters.housingStatus,
              });
              setSoldiersPage(1);
            }}
            className={selectClass}
            disabled={!soldierFilters.subUnit}
          >
            <option value="">
              {soldierFilters.subUnit
                ? "كل العنابر"
                : "اختر الجناح/الكتيبة أولاً"}
            </option>
            {unitBarracks
              .filter(
                (b) => String(b.subUnitId) === String(soldierFilters.subUnit),
              )
              .map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} (متاح: {getBarracksAvailable(b)})
                </option>
              ))}
          </select>
          <select
            value={soldierFilters.mainAttendanceTypeId}
            onChange={(e) => {
              setSoldierFilters({
                ...soldierFilters,
                mainAttendanceTypeId: e.target.value,
                subAttendanceTypeId: "",
              });
              setSoldiersPage(1);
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
            value={soldierFilters.subAttendanceTypeId}
            onChange={(e) => {
              setSoldierFilters({
                ...soldierFilters,
                subAttendanceTypeId: e.target.value,
              });
              setSoldiersPage(1);
            }}
            className={selectClass}
            disabled={!soldierFilters.mainAttendanceTypeId}
          >
            <option value="">التمام الفرعي</option>
            {attendanceTypes
              .filter(
                (a) =>
                  a.parentId &&
                  String(a.parentId) === soldierFilters.mainAttendanceTypeId,
              )
              .map((a) => (
                <option key={a.id} value={String(a.id)}>
                  {a.name}
                </option>
              ))}
          </select>
          <select
            value={soldierFilters.religion}
            onChange={(e) => {
              setSoldierFilters({
                ...soldierFilters,
                religion: e.target.value,
              });
              setSoldiersPage(1);
            }}
            className={selectClass}
          >
            <option value="">الديانة</option>
            <option value="MUSLIM">مسلم</option>
            <option value="CHRISTIAN">مسيحى</option>
          </select>
          <select
            value={soldierFilters.maritalStatus}
            onChange={(e) => {
              setSoldierFilters({
                ...soldierFilters,
                maritalStatus: e.target.value,
              });
              setSoldiersPage(1);
            }}
            className={selectClass}
          >
            <option value="">الحالة الاجتماعية</option>
            {MARITAL.map((m) => (
              <option key={m} value={maritalStatusToApi(m)}>
                {m}
              </option>
            ))}
          </select>
          <select
            value={soldierFilters.governorate}
            onChange={(e) => {
              setSoldierFilters({
                ...soldierFilters,
                governorate: e.target.value,
              });
              setSoldiersPage(1);
            }}
            className={selectClass}
          >
            <option value="">المحافظات</option>
            {EGYPTIAN_GOVERNORATES.map((governorate) => (
              <option key={governorate} value={governorate}>
                {governorate}
              </option>
            ))}
          </select>
          <select
            value={soldierFilters.economicStatus}
            onChange={(e) => {
              setSoldierFilters({
                ...soldierFilters,
                economicStatus: e.target.value,
              });
              setSoldiersPage(1);
            }}
            className={selectClass}
          >
            <option value="">الحالات الاقتصادية</option>
            {ECONOMIC_STATUSES.map((e) => (
              <option key={e} value={e}>
                {e}
              </option>
            ))}
          </select>
          <select
            value={soldierFilters.housingStatus}
            onChange={(e) => {
              setSoldierFilters({
                ...soldierFilters,
                housingStatus: e.target.value,
                barracks:
                  e.target.value === "unhoused" ? "" : soldierFilters.barracks,
              });
              setSoldiersPage(1);
            }}
            className={selectClass}
          >
            <option value="">مسكن/غير مسكن</option>
            <option value="housed">مسكن</option>
            <option value="unhoused">غير مسكن</option>
          </select>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                role="combobox"
                className={`${selectClass} justify-between overflow-hidden ${!soldierFilters.transferUnit ? "text-muted-foreground" : ""}`}
              >
                <span className="truncate">
                  {soldierFilters.transferUnit || "كل وحدات الترحيل"}
                </span>
                <ChevronsUpDown className="mr-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[250px] p-0" align="start">
              <Command>
                <CommandInput placeholder="بحث عن وحدة..." className="text-right" dir="rtl" />
                <CommandList>
                  <CommandEmpty>لا توجد نتائج</CommandEmpty>
                  <CommandGroup>
                    <CommandItem
                      value="__all__"
                      onSelect={() => {
                        setSoldierFilters({ ...soldierFilters, transferUnit: "" });
                        setSoldiersPage(1);
                      }}
                    >
                      <Check className={`ml-2 h-4 w-4 ${!soldierFilters.transferUnit ? "opacity-100" : "opacity-0"}`} />
                      كل وحدات الترحيل
                    </CommandItem>
                    {transferUnits.map((unit) => (
                      <CommandItem
                        key={unit}
                        value={unit}
                        onSelect={() => {
                          setSoldierFilters({ ...soldierFilters, transferUnit: unit });
                          setSoldiersPage(1);
                        }}
                      >
                        <Check className={`ml-2 h-4 w-4 ${soldierFilters.transferUnit === unit ? "opacity-100" : "opacity-0"}`} />
                        {unit}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">
              {totalSoldiersCount} جندي
            </span>
            {Object.values(soldierFilters).some(Boolean) && (
              <button
                onClick={() => {
                  setSoldierFilters({
                    search: "",
                    subUnit: "",
                    mainAttendanceTypeId: "",
                    subAttendanceTypeId: "",
                    barracks: "",
                    religion: "",
                    maritalStatus: "",
                    economicStatus: "",
                    governorate: "",
                    weapon: "",
                    housingStatus: "",
                    transferUnit: "",
                  });
                  setSoldiersPage(1);
                }}
                className="text-xs text-primary hover:underline flex items-center gap-1"
              >
                <X className="w-3 h-3" /> مسح الفلاتر
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              className="h-8"
              onClick={handleExportAllFiltered}
              disabled={displayedSoldiers.length === 0}
            >
              <Download className="w-4 h-4 ml-1" />
              تصدير
            </Button>
            <label className="cursor-pointer">
              <input
                type="file"
                accept=".xlsx,.xls"
                className="hidden"
                onChange={handleSmartImport}
              />
              <Button
                size="sm"
                variant="outline"
                className="h-8 pointer-events-none"
              >
                <Upload className="w-4 h-4 ml-1" />
                استيراد
              </Button>
            </label>
          </div>
        </div>
        {unitImportResult && (
          <div
            className={`rounded-xl border p-4 space-y-3 ${
              unitImportResult.errors.length > 0
                ? "bg-destructive/5 border-destructive/20"
                : "bg-primary/5 border-primary/20"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-3 text-sm font-medium">
                  <span className="text-primary">
                    تم تحديث {unitImportResult.updated} جندي
                  </span>
                  {unitImportResult.errors.length > 0 && (
                    <span className="text-destructive">
                      فشل {unitImportResult.errors.length} صف
                    </span>
                  )}
                </div>
                {unitImportResult.errors[0] && (
                  <p className="text-xs text-destructive flex items-start gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                    <span>
                      أول خطأ: صف {unitImportResult.errors[0].row} -{" "}
                      {unitImportResult.errors[0].reason}
                    </span>
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                {unitImportResult.errors.length > 0 && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8"
                    onClick={downloadUnitImportErrors}
                  >
                    <Download className="w-4 h-4 ml-1" />
                    تحميل ملف الأخطاء
                  </Button>
                )}
                <button
                  type="button"
                  onClick={clearUnitImportResult}
                  className="text-xs text-muted-foreground hover:underline"
                >
                  إخفاء
                </button>
              </div>
            </div>
            {unitImportResult.errors.length > 0 && (
              <div className="max-h-36 overflow-y-auto space-y-1">
                {unitImportResult.errors.slice(0, 5).map((error) => (
                  <div
                    key={`${error.row}-${error.reason}`}
                    className="text-xs bg-background rounded-lg px-3 py-2"
                  >
                    صف {error.row} ({error.registryNumber || "بدون رقم سجل"}):{" "}
                    {error.reason}
                  </div>
                ))}
                {unitImportResult.errors.length > 5 && (
                  <p className="text-xs text-muted-foreground">
                    يوجد {unitImportResult.errors.length - 5} خطأ إضافي داخل ملف
                    الأخطاء.
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        {error && (
          <div className="px-4 py-3 text-sm text-destructive border-b border-border">
            {error}
          </div>
        )}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-right p-3 font-medium text-muted-foreground">
                  الاسم
                </th>
                <th className="text-right p-3 font-medium text-muted-foreground">
                  الرقم العسكري
                </th>
                <th className="text-right p-3 font-medium text-muted-foreground">
                  الجناح/الكتيبة
                </th>
                <th className="text-right p-3 font-medium text-muted-foreground">
                  العنبر
                </th>
                <th className="text-right p-3 font-medium text-muted-foreground">
                  التمام الرئيسي
                </th>
                <th className="text-right p-3 font-medium text-muted-foreground">
                  التمام الفرعي
                </th>
                <th className="text-right p-3 font-medium text-muted-foreground">
                  الديانة
                </th>
                <th className="text-right p-3 font-medium text-muted-foreground">
                  إجراءات
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={8}
                    className="p-8 text-center text-muted-foreground"
                  >
                    جاري تحميل الجنود...
                  </td>
                </tr>
              ) : (
                displayedSoldiers.map((s) => (
                  <tr
                    key={s.id}
                    className="border-b border-border/50 hover:bg-muted/20"
                  >
                    <td className="p-3 font-medium">{s.name}</td>
                    <td className="p-3 text-muted-foreground">
                      {s.militaryNumber}
                    </td>
                    <td className="p-3">
                      {s.subUnit?.name || s.subUnitId ? (
                        s.subUnit?.name || getSubUnitName(s.subUnitId)
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="p-3">
                      {s.barracks?.name || s.barracksId ? (
                        s.barracks?.name || getBarracksName(s.barracksId)
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="p-3 text-xs">
                      {s.attendanceType?.name ||
                      getAttName(s.attendanceTypeId) ? (
                        <span
                          className="px-2 py-0.5 rounded-full text-xs border"
                          style={{
                            backgroundColor: "transparent",
                            borderColor: getAttColor(s.attendanceTypeId),
                            color: "#ffffff",
                          }}
                        >
                          {s.attendanceType?.name ||
                            getAttName(s.attendanceTypeId)}
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="p-3 text-xs">
                      {s.subAttendanceType?.name ||
                        s.secondaryAttendance ||
                        "—"}
                    </td>
                    <td className="p-3 text-xs">{s.religion || "—"}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setViewingSoldier(s)}
                          title="عرض"
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        {!isViewingArchived && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => openEditSoldier(s)}
                            title="تعديل"
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
              {!loading && displayedSoldiers.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="p-8 text-center text-muted-foreground"
                  >
                    لا يوجد جنود
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {(() => {
          return (
            <div className="flex items-center justify-between px-4 py-3 border-t border-border">
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">
                  صفحة {currentPage} من {totalPages || 1}
                </span>
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setSoldiersPage(1);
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
              {totalPages > 1 && (
                <div className="flex items-center gap-1">
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 w-8 p-0"
                    disabled={currentPage <= 1}
                    onClick={() => setSoldiersPage(currentPage - 1)}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                  {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                    const start = Math.max(
                      1,
                      Math.min(currentPage - 2, totalPages - 4),
                    );
                    const p = start + i;
                    if (p > totalPages) return null;
                    return (
                      <Button
                        key={p}
                        size="sm"
                        variant={p === currentPage ? "default" : "outline"}
                        className="h-8 w-8 p-0 text-xs"
                        onClick={() => setSoldiersPage(p)}
                      >
                        {p}
                      </Button>
                    );
                  })}
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 w-8 p-0"
                    disabled={currentPage >= totalPages}
                    onClick={() => setSoldiersPage(currentPage + 1)}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </div>
          );
        })()}
      </div>

      <Dialog
        open={!!editingSoldier}
        onOpenChange={() => setEditingSoldierState(null)}
      >
        <DialogContent dir="rtl" className="max-w-2xl p-0 overflow-hidden">
          {editingSoldier &&
            (() => {
              const mainAttType = editingSoldier.attendanceTypeId
                ? attendanceTypes.find(
                    (a) =>
                      a.id === String(editingSoldier.attendanceTypeId) &&
                      !a.parentId,
                  )
                : undefined;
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
                        {editingSoldier.name} — {editingSoldier.militaryNumber}
                      </p>
                    </DialogHeader>
                  </div>
                  <div className="px-6 py-4 max-h-[70vh] overflow-y-auto space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className={fieldWrap}>
                        <label className={fieldLabel}>الجناح/الكتيبة</label>
                        <select
                          value={editingSoldier.subUnitId || ""}
                          onChange={(e) =>
                            setEditingSoldierState({
                              ...editingSoldier,
                              subUnitId: e.target.value,
                              barracksId: "",
                            })
                          }
                          className={selectClass}
                        >
                          <option value="">اختر</option>
                          {unitSubUnits.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className={fieldWrap}>
                        <label className={fieldLabel}>العنبر</label>
                        <select
                          value={editingSoldier.barracksId || ""}
                          onChange={(e) =>
                            setEditingSoldierState({
                              ...editingSoldier,
                              barracksId: e.target.value,
                            })
                          }
                          className={selectClass}
                          disabled={!editingSoldier.subUnitId}
                        >
                          <option value="">
                            {editingSoldier.subUnitId
                              ? "اختر"
                              : "اختر الجناح/الكتيبة أولاً"}
                          </option>
                          {unitBarracks
                            .filter(
                              (b) =>
                                !editingSoldier.subUnitId ||
                                String(b.subUnitId) ===
                                  String(editingSoldier.subUnitId),
                            )
                            .map((b) => (
                              <option key={b.id} value={b.id}>
                                {b.name} (متاح: {getBarracksAvailable(b)})
                              </option>
                            ))}
                        </select>
                      </div>
                      <div className={fieldWrap}>
                        <label className={fieldLabel}>التمام الرئيسي</label>
                        <select
                          value={editingSoldier.attendanceTypeId ?? ""}
                          onChange={(e) =>
                            setEditingSoldierState({
                              ...editingSoldier,
                              attendanceTypeId: e.target.value
                                ? Number(e.target.value)
                                : undefined,
                              subAttendanceTypeId: undefined,
                              subAttendanceType: undefined,
                              secondaryAttendance: "",
                            })
                          }
                          className={selectClass}
                        >
                          <option value="">اختر التمام الرئيسي</option>
                          {attendanceTypes
                            .filter((a) => !a.parentId)
                            .map((a) => (
                              <option key={a.id} value={String(a.id)}>
                                {a.name}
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
                          value={String(
                            editingSoldier.subAttendanceTypeId ?? "",
                          )}
                          onChange={(e) => {
                            const selectedSubAttendance = subAttOptions.find(
                              (a) => String(a.id) === e.target.value,
                            );

                            setEditingSoldierState({
                              ...editingSoldier,
                              subAttendanceTypeId: e.target.value
                                ? Number(e.target.value)
                                : null,
                              subAttendanceType: selectedSubAttendance
                                ? {
                                    id: String(selectedSubAttendance.id),
                                    name: selectedSubAttendance.name,
                                  }
                                : undefined,
                              secondaryAttendance:
                                selectedSubAttendance?.name || "",
                            });
                          }}
                          className={selectClass}
                          disabled={!mainAttType || subAttOptions.length === 0}
                        >
                          <option value="">اختر التمام الفرعي</option>
                          {subAttOptions.map((a) => (
                            <option key={a.id} value={String(a.id)}>
                              {a.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className={fieldWrap}>
                        <label className={fieldLabel}>الديانة</label>
                        <select
                          value={editingSoldier.religion}
                          onChange={(e) =>
                            setEditingSoldierState({
                              ...editingSoldier,
                              religion: e.target.value,
                            })
                          }
                          className={selectClass}
                        >
                          <option value="مسلم">مسلم</option>
                          <option value="مسيحى">مسيحى</option>
                        </select>
                      </div>
                      <div className={fieldWrap}>
                        <label className={fieldLabel}>الحالة الاجتماعية</label>
                        <select
                          value={editingSoldier.maritalStatus || ""}
                          onChange={(e) =>
                            setEditingSoldierState({
                              ...editingSoldier,
                              maritalStatus: e.target.value,
                            })
                          }
                          className={selectClass}
                        >
                          {MARITAL.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className={fieldWrap}>
                        <label className={fieldLabel}>الحالة الاقتصادية</label>
                        <select
                          value={editingSoldier.economicStatus || ""}
                          onChange={(e) =>
                            setEditingSoldierState({
                              ...editingSoldier,
                              economicStatus: e.target.value,
                            })
                          }
                          className={selectClass}
                        >
                          <option value="">—</option>
                          {ECONOMIC_STATUSES.map((es) => (
                            <option key={es} value={es}>
                              {es}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className={fieldWrap}>
                        <label className={fieldLabel}>التخصص</label>
                        <select
                          value={editingSoldier.specialization || ""}
                          onChange={(e) =>
                            setEditingSoldierState({
                              ...editingSoldier,
                              specialization: e.target.value,
                            })
                          }
                          className={selectClass}
                        >
                          <option value="">—</option>
                          {specializations.map((sp) => (
                            <option key={sp} value={sp}>
                              {sp}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                  <div className="border-t border-border bg-muted/20 px-6 py-3 flex gap-2 justify-end">
                    <Button
                      variant="outline"
                      onClick={() => setEditingSoldierState(null)}
                    >
                      إلغاء
                    </Button>
                    <Button
                      onClick={async () => {
                        if (
                          !editingSoldier.attendanceTypeId ||
                          !editingSoldier.subAttendanceTypeId
                        ) {
                          toast({
                            title: "اختر التمام الرئيسي والفرعي",
                            variant: "destructive",
                          });
                          return;
                        }

                        const result = await updateSoldier(editingSoldier.id, {
                          subUnitId: editingSoldier.subUnitId,
                          barracksId: editingSoldier.barracksId,
                          attendanceTypeId: editingSoldier.attendanceTypeId,
                          subAttendanceTypeId:
                            editingSoldier.subAttendanceTypeId,
                          religion: editingSoldier.religion,
                          maritalStatus: maritalStatusToApi(
                            editingSoldier.maritalStatus,
                          ),
                          economicStatus: editingSoldier.economicStatus,
                          specialization: editingSoldier.specialization,
                        });
                        if (!result.success) {
                          await reloadBarracks();
                          toast({
                            title: "خطأ",
                            description:
                              result.error || "فشل تحديث بيانات الجندي",
                            variant: "destructive",
                          });
                          return;
                        }
                        await reloadBarracks();
                        await fetchSoldiers();
                        toast({ title: "تم التعديل" });
                        setEditingSoldierState(null);
                      }}
                    >
                      حفظ التعديلات
                    </Button>
                  </div>
                </>
              );
            })()}
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!viewingSoldier}
        onOpenChange={() => setViewingSoldierState(null)}
      >
        <DialogContent className="w-fit min-w-[700px] max-w-[90vw]" dir="rtl">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl">
              بيانات الجندي
            </DialogTitle>
          </DialogHeader>
          {viewingSoldier && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  { label: "الاسم", value: viewingSoldier.name },
                  {
                    label: "الرقم العسكري",
                    value: viewingSoldier.militaryNumber,
                  },
                  { label: "رقم السجل", value: viewingSoldier.registryNumber },
                  {
                    label: "الجناح/الكتيبة",
                    value:
                      viewingSoldier.subUnit?.name || viewingSoldier.subUnitId
                        ? viewingSoldier.subUnit?.name ||
                          getSubUnitName(viewingSoldier.subUnitId)
                        : "—",
                  },
                  {
                    label: "العنبر",
                    value:
                      viewingSoldier.barracks?.name || viewingSoldier.barracksId
                        ? viewingSoldier.barracks?.name ||
                          getBarracksName(viewingSoldier.barracksId)
                        : "—",
                  },
                  { label: "السلاح", value: viewingSoldier.weapon || "—" },
                  {
                    label: "التخصص",
                    value: viewingSoldier.specialization || "—",
                  },
                  { label: "الديانة", value: viewingSoldier.religion },
                  {
                    label: "المحافظة",
                    value: apiToGovernorate(viewingSoldier.governorate) || "—",
                  },
                  {
                    label: "الحالة الاجتماعية",
                    value: viewingSoldier.maritalStatus,
                  },
                  {
                    label: "الحالة الاقتصادية",
                    value: viewingSoldier.economicStatus || "—",
                  },
                  {
                    label: "التمام",
                    value: getAttName(viewingSoldier.attendanceTypeId) || "—",
                  },
                  {
                    label: "تاريخ التسجيل",
                    value: new Date(
                      viewingSoldier.createdAt,
                    ).toLocaleDateString("ar-EG", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    }),
                  },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between gap-3 bg-muted/30 border border-border/50 rounded-xl px-3 py-2.5"
                  >
                    <span className="text-xs text-primary font-medium shrink-0">
                      {row.label}
                    </span>
                    <span
                      className="text-sm font-semibold text-foreground text-left truncate"
                      title={String(row.value)}
                    >
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>
              <div className="flex gap-2 pt-2 border-t border-border/50">
                {!isViewingArchived && (
                  <Button
                    variant="outline"
                    className="flex-1 rounded-xl"
                    onClick={() => {
                      setViewingSoldierState(null);
                      setEditingSoldierState(viewingSoldier);
                    }}
                  >
                    <Edit2 className="w-4 h-4 ml-2" /> تعديل
                  </Button>
                )}
                <Button
                  variant="ghost"
                  className="flex-1 rounded-xl"
                  onClick={() => setViewingSoldierState(null)}
                >
                  إغلاق
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default UnitSoldiersTab;
