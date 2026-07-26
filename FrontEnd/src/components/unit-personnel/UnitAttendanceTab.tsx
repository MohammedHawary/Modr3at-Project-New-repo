// @ts-nocheck
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Search, Plus, Edit2, Trash2, Check, ClipboardList, ChevronLeft, ChevronRight, ChevronsUpDown, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { ECONOMIC_STATUSES, economicStatusToApi, selectClass } from "./unitPersonnel.shared";
import { soldiersService } from "@/services/Personnel/SoldiersService";
import { personnelStatsService } from "@/services/Personnel/PersonnelStatsService";
import { EGYPTIAN_GOVERNORATES } from "@/enums";
import { governorateToApi, MARITAL, maritalStatusToApi } from "@/components/personnel/personnel.utils";

const normalizeSoldier = (soldier) => ({
  ...soldier,
  id: String(soldier.id),
  subUnitId:
    soldier.subUnit?.id !== undefined && soldier.subUnit?.id !== null
      ? String(soldier.subUnit.id)
      : soldier.subUnitId !== undefined && soldier.subUnitId !== null
        ? String(soldier.subUnitId)
        : "",
  barracksId:
    soldier.barracks?.id !== undefined && soldier.barracks?.id !== null
      ? String(soldier.barracks.id)
      : soldier.barracksId !== undefined && soldier.barracksId !== null
        ? String(soldier.barracksId)
        : "",
  attendanceTypeId:
    soldier.attendanceTypeId ??
    (soldier.attendanceType?.id ? Number(soldier.attendanceType.id) : undefined),
  subAttendanceTypeId: soldier.subAttendanceType?.id
    ? Number(soldier.subAttendanceType.id)
    : null,
  secondaryAttendance:
    soldier.secondaryAttendance || soldier.subAttendanceType?.name || "",
});

const UnitAttendanceTab = ({
  bulkSubUnit,
  setBulkSubUnit,
  bulkBarracksFilter,
  setBulkBarracksFilter,
  bulkSearch,
  setBulkSearch,
  bulkMainAttendanceTypeId,
  setBulkMainAttendanceTypeId,
  bulkSubAttendanceTypeId,
  setBulkSubAttendanceTypeId,
  bulkReligion,
  setBulkReligion,
  bulkMaritalStatus,
  setBulkMaritalStatus,
  bulkGovernorate,
  setBulkGovernorate,
  bulkEconomicStatus,
  setBulkEconomicStatus,
  bulkHousingStatus,
  setBulkHousingStatus,
  bulkTransferUnit,
  setBulkTransferUnit,
  transferUnits = [],
  subUnits,
  unitBarracks,
  bulkSelectedIds,
  setBulkSelectedIds,
  bulkFiltered,
  getAttName,
  getAttColor,
  attendanceTypes,
  bulkAttendance,
  setBulkAttendance,
  bulkSecondaryAttendance,
  setBulkSecondaryAttendance,
  attNameToId,
  bulkUpdateSoldiers,
  toast,
  unitSoldiers,
  showAddAttType,
  setShowAddAttType,
  attTypeForm,
  setAttTypeForm,
  editAttType,
  setEditAttType,
  addAttendanceType,
  updateAttendanceType,
  deleteAttendanceType,
  confirm,
  statsData,
  currentUnitId,
  selectedPhaseId,
  reloadSoldiers,
}) => {
  const [bulkUpdating, setBulkUpdating] = useState(false);
  const [bulkPage, setBulkPage] = useState(1);
  const [bulkPageSize, setBulkPageSize] = useState(10);
  const selectAllRef = useRef<HTMLInputElement>(null);

  const [apiBulkSoldiers, setApiBulkSoldiers] = useState([]);
  const [apiBulkMeta, setApiBulkMeta] = useState(null);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [bulkError, setBulkError] = useState(null);
  const [apiStats, setApiStats] = useState(null);

  const showErrorToast = (title, error) => {
    toast({
      title,
      description: error instanceof Error ? error.message : "حدث خطأ غير متوقع",
      variant: "destructive",
    });
  };

  const handleDeleteAttendanceType = async (id, isSubType = false) => {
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

  const fetchUnitApiStats = useCallback(async () => {
    if (!selectedPhaseId || !currentUnitId) {
      setApiStats(null);
      return;
    }

    try {
      const stats = await personnelStatsService.getUnitPhaseStats(selectedPhaseId, currentUnitId);
      setApiStats(stats);
    } catch {
      setApiStats(null);
    }
  }, [currentUnitId, selectedPhaseId]);

  const fetchBulkSoldiers = useCallback(async () => {
    if (!currentUnitId) {
      setApiBulkSoldiers([]);
      setApiBulkMeta(null);
      return;
    }

    setBulkLoading(true);
    setBulkError(null);
    try {
      const response = await soldiersService.getSoldiers({
        page: bulkPage,
        limit: bulkPageSize,
        phaseId: selectedPhaseId || undefined,
        unitId: currentUnitId,
        search: bulkSearch || undefined,
        subUnitId: bulkSubUnit || undefined,
        barracksId: bulkBarracksFilter || undefined,
        attendanceTypeId: bulkMainAttendanceTypeId
          ? Number(bulkMainAttendanceTypeId)
          : undefined,
        subAttendanceTypeId: bulkSubAttendanceTypeId
          ? Number(bulkSubAttendanceTypeId)
          : undefined,
        religion: bulkReligion || undefined,
        maritalStatus: bulkMaritalStatus || undefined,
        governorate: governorateToApi(bulkGovernorate),
        economicStatus: economicStatusToApi(bulkEconomicStatus),
        housingStatus: bulkHousingStatus || undefined,
        transferUnit: bulkTransferUnit || undefined,
        sortBy: "createdAt",
        sortOrder: "desc",
      });

      setApiBulkSoldiers(response.data.map(normalizeSoldier));
      setApiBulkMeta(response.meta);
    } catch (error) {
      setApiBulkSoldiers([]);
      setApiBulkMeta(null);
      setBulkError(error instanceof Error ? error.message : "فشل تحميل الجنود");
    } finally {
      setBulkLoading(false);
    }
  }, [bulkBarracksFilter, bulkEconomicStatus, bulkGovernorate, bulkHousingStatus, bulkMainAttendanceTypeId, bulkMaritalStatus, bulkPage, bulkPageSize, bulkReligion, bulkSearch, bulkSubAttendanceTypeId, bulkSubUnit, bulkTransferUnit, currentUnitId, selectedPhaseId]);

  useEffect(() => {
    fetchBulkSoldiers();
  }, [fetchBulkSoldiers]);

  useEffect(() => {
    void fetchUnitApiStats();
  }, [fetchUnitApiStats, unitSoldiers]);

  const displayedBulkSoldiers = useMemo(() => {
    return apiBulkSoldiers;
  }, [apiBulkSoldiers]);

  const unitSubUnits = useMemo(
    () => subUnits.filter((subUnit) => String(subUnit.unitId) === String(currentUnitId)),
    [currentUnitId, subUnits],
  );

  const bulkTotal = apiBulkMeta?.total ?? displayedBulkSoldiers.length;
  const bulkTotalPages = apiBulkMeta?.totalPages ?? 1;
  const safeBulkPage = apiBulkMeta?.page ?? bulkPage;
  const pagedBulkSoldiers = displayedBulkSoldiers;
  const isBulkFiltered = Boolean(
    bulkSubUnit ||
    bulkBarracksFilter ||
    bulkSearch ||
    bulkMainAttendanceTypeId ||
    bulkSubAttendanceTypeId ||
    bulkReligion ||
    bulkMaritalStatus ||
    bulkGovernorate ||
    bulkEconomicStatus ||
    bulkHousingStatus ||
    bulkTransferUnit,
  );

  const clearBulkFilters = () => {
    setBulkSubUnit("");
    setBulkBarracksFilter("");
    setBulkSearch("");
    setBulkMainAttendanceTypeId("");
    setBulkSubAttendanceTypeId("");
    setBulkReligion("");
    setBulkMaritalStatus("");
    setBulkGovernorate("");
    setBulkEconomicStatus("");
    setBulkHousingStatus("");
    setBulkTransferUnit("");
    setBulkSelectedIds([]);
  };

  const allBulkSelected = pagedBulkSoldiers.length > 0 && pagedBulkSoldiers.every((s) => bulkSelectedIds.includes(s.id));
  const someBulkSelected = pagedBulkSoldiers.some((s) => bulkSelectedIds.includes(s.id));

  useEffect(() => {
    setBulkPage(1);
  }, [bulkSubUnit, bulkBarracksFilter, bulkSearch, bulkMainAttendanceTypeId, bulkSubAttendanceTypeId, bulkReligion, bulkMaritalStatus, bulkGovernorate, bulkEconomicStatus, bulkHousingStatus, bulkTransferUnit, bulkPageSize]);

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someBulkSelected && !allBulkSelected;
    }
  }, [someBulkSelected, allBulkSelected]);

  const displayAttendanceStats = useMemo(() => {
    if (apiStats) {
      return {
        total: apiStats.totalSoldiers,
        effectiveStrength: apiStats.effectiveStrength,
        absentCount: apiStats.absentCount,
      };
    }

    return {
      total: statsData.totalSoldiers,
      effectiveStrength: statsData.effectiveStrength,
      absentCount: statsData.absentCount,
    };
  }, [apiStats, statsData]);

  return (
    <div className="space-y-6">
      <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
        <h3 className="font-heading text-lg font-bold flex items-center gap-2">
          <ClipboardList className="w-5 h-5 text-primary" />
          تحديث التمام الجماعي
        </h3>
        <p className="text-sm text-muted-foreground">اختر جنود الوحدة وحدد نوع التمام لتحديثهم دفعة واحدة</p>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input value={bulkSearch} onChange={(e) => setBulkSearch(e.target.value)} placeholder="بحث بالاسم أو الرقم العسكري..." className="rounded-xl pr-9" />
          </div>
          <select value={bulkSubUnit} onChange={(e) => { setBulkSubUnit(e.target.value); setBulkBarracksFilter(""); }} className={selectClass}>
            <option value="">الأجنحة/الكتائب</option>
            {unitSubUnits.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <select value={bulkBarracksFilter} onChange={(e) => setBulkBarracksFilter(e.target.value)} className={selectClass} disabled={!bulkSubUnit}>
            <option value="">{bulkSubUnit ? "كل العنابر" : "اختر الجناح/الكتيبة أولاً"}</option>
            {unitBarracks.filter((b) => !bulkSubUnit || String(b.subUnitId) === String(bulkSubUnit)).map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
          <select value={bulkMainAttendanceTypeId} onChange={(e) => { setBulkMainAttendanceTypeId(e.target.value); setBulkSubAttendanceTypeId(""); }} className={selectClass}>
            <option value="">التمام الرئيسي</option>
            {attendanceTypes.filter((a) => !a.parentId).map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
          <select value={bulkSubAttendanceTypeId} onChange={(e) => setBulkSubAttendanceTypeId(e.target.value)} className={selectClass} disabled={!bulkMainAttendanceTypeId}>
            <option value="">{bulkMainAttendanceTypeId ? "التمام الفرعي" : "اختر التمام الرئيسي أولاً"}</option>
            {attendanceTypes.filter((a) => String(a.parentId) === String(bulkMainAttendanceTypeId)).map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
          <select value={bulkReligion} onChange={(e) => setBulkReligion(e.target.value)} className={selectClass}>
            <option value="">الديانة</option>
            <option value="MUSLIM">مسلم</option>
            <option value="CHRISTIAN">مسيحى</option>
          </select>
          <select value={bulkMaritalStatus} onChange={(e) => setBulkMaritalStatus(e.target.value)} className={selectClass}>
            <option value="">الحالة الاجتماعية</option>
            {MARITAL.map((m) => <option key={m} value={maritalStatusToApi(m)}>{m}</option>)}
          </select>
          <select value={bulkGovernorate} onChange={(e) => setBulkGovernorate(e.target.value)} className={selectClass}>
            <option value="">المحافظات</option>
            {EGYPTIAN_GOVERNORATES.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
          <select value={bulkEconomicStatus} onChange={(e) => setBulkEconomicStatus(e.target.value)} className={selectClass}>
            <option value="">المستوى الاقتصادي</option>
            {ECONOMIC_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
          </select>
          <select value={bulkHousingStatus} onChange={(e) => setBulkHousingStatus(e.target.value)} className={selectClass}>
            <option value="">حالة التسكين</option>
            <option value="housed">مسكن</option>
            <option value="unhoused">غير مسكن</option>
          </select>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                role="combobox"
                className={`${selectClass} justify-between overflow-hidden ${!bulkTransferUnit ? "text-muted-foreground" : ""}`}
              >
                <span className="truncate">{bulkTransferUnit || "كل وحدات الترحيل"}</span>
                <ChevronsUpDown className="mr-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[250px] p-0" align="start">
              <Command>
                <CommandInput placeholder="بحث عن وحدة..." className="text-right" dir="rtl" />
                <CommandList>
                  <CommandEmpty>لا توجد نتائج</CommandEmpty>
                  <CommandGroup>
                    <CommandItem value="__all__" onSelect={() => setBulkTransferUnit("")}>
                      <Check className={`ml-2 h-4 w-4 ${!bulkTransferUnit ? "opacity-100" : "opacity-0"}`} />
                      كل وحدات الترحيل
                    </CommandItem>
                    {transferUnits.map((unit) => (
                      <CommandItem key={unit} value={unit} onSelect={() => setBulkTransferUnit(unit)}>
                        <Check className={`ml-2 h-4 w-4 ${bulkTransferUnit === unit ? "opacity-100" : "opacity-0"}`} />
                        {unit}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        </div>
        {isBulkFiltered && (
          <button
            type="button"
            onClick={clearBulkFilters}
            className="text-sm text-primary hover:underline flex items-center gap-1"
          >
            <X className="w-3 h-3" /> مسح الفلاتر
          </button>
        )}

        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-border flex items-center justify-between">
            <span className="text-sm text-muted-foreground">{bulkSelectedIds.length} محدد من {bulkTotal}</span>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => {
                const ids = pagedBulkSoldiers.map((s) => s.id);
                setBulkSelectedIds((prev) => Array.from(new Set([...prev, ...ids])));
              }}>تحديد الصفحة</Button>
              <Button size="sm" variant="outline" onClick={() => setBulkSelectedIds([])}>إلغاء الكل</Button>
            </div>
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
                        const pageIds = pagedBulkSoldiers.map((s) => s.id);
                        if (allBulkSelected) {
                          setBulkSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
                        } else {
                          setBulkSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
                        }
                      }}
                      className="rounded"
                    />
                  </th>
                  <th className="text-right py-3 px-4 text-muted-foreground font-medium">الاسم</th>
                  <th className="text-right py-3 px-4 text-muted-foreground font-medium">الرقم العسكري</th>
                  <th className="text-right py-3 px-4 text-muted-foreground font-medium">التمام الرئيسي</th>
                  <th className="text-right py-3 px-4 text-muted-foreground font-medium">التمام الفرعي</th>
                </tr>
              </thead>
              <tbody>
                {bulkLoading ? (
                  <tr><td colSpan={5} className="text-center py-8 text-muted-foreground">جاري تحميل الجنود...</td></tr>
                ) : pagedBulkSoldiers.length === 0 ? (
                  <tr><td colSpan={5} className="text-center py-8 text-muted-foreground">لا يوجد جنود مطابقين</td></tr>
                ) : pagedBulkSoldiers.map((s) => (
                  <tr key={s.id} className={`border-b border-border/50 hover:bg-muted/20 transition-colors ${bulkSelectedIds.includes(s.id) ? "bg-primary/5" : ""}`}>
                    <td className="text-center py-3 px-2">
                      <input
                        type="checkbox"
                        checked={bulkSelectedIds.includes(s.id)}
                        onChange={(e) => {
                          if (e.target.checked) setBulkSelectedIds((prev) => [...prev, s.id]);
                          else setBulkSelectedIds((prev) => prev.filter((i) => i !== s.id));
                        }}
                        className="rounded"
                      />
                    </td>
                    <td className="py-3 px-4 text-foreground font-medium">{s.name}</td>
                    <td className="py-3 px-4 text-foreground font-mono text-xs">{s.militaryNumber}</td>
                    <td className="py-3 px-4 text-foreground">
                      {s.attendanceType?.name || getAttName(s.attendanceTypeId) ? (
                        <span className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: getAttColor(s.attendanceTypeId) + "20", color: getAttColor(s.attendanceTypeId) }}>
                          {s.attendanceType?.name || getAttName(s.attendanceTypeId)}
                        </span>
                      ) : "—"}
                    </td>
                    <td className="py-3 px-4 text-foreground">{s.subAttendanceType?.name || s.secondaryAttendance || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {bulkError && <div className="px-4 py-3 border-t border-border text-sm text-destructive">{bulkError}</div>}

          <div className="flex items-center justify-between px-4 py-3 border-t border-border">
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">{bulkTotal} جندي</span>
              <select value={bulkPageSize} onChange={(e) => { setBulkPageSize(Number(e.target.value)); setBulkPage(1); }} className="h-7 rounded-lg border border-input bg-background px-2 text-xs">
                {[10, 20, 50, 100].map((n) => <option key={n} value={n}>{n} صف</option>)}
              </select>
            </div>
            {bulkTotalPages > 1 && (
              <div className="flex items-center gap-1">
                <Button size="sm" variant="outline" disabled={safeBulkPage <= 1} onClick={() => setBulkPage(safeBulkPage - 1)}>
                  <ChevronRight className="w-4 h-4 ml-1" /> السابق
                </Button>
                {Array.from({ length: Math.min(bulkTotalPages, 5) }, (_, i) => {
                  const start = Math.max(1, Math.min(safeBulkPage - 2, bulkTotalPages - 4));
                  const p = start + i;
                  if (p > bulkTotalPages) return null;
                  return (
                    <Button key={p} size="sm" variant={p === safeBulkPage ? "default" : "outline"} className="h-8 w-8 p-0 text-xs" onClick={() => setBulkPage(p)}>
                      {p}
                    </Button>
                  );
                })}
                <Button size="sm" variant="outline" disabled={safeBulkPage >= bulkTotalPages} onClick={() => setBulkPage(safeBulkPage + 1)}>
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
                <label className="block text-xs font-medium text-muted-foreground mb-1">التمام الرئيسي</label>
                <select value={bulkAttendance} onChange={(e) => { setBulkAttendance(e.target.value); setBulkSecondaryAttendance(""); }} className={selectClass}>
                  <option value="">اختر التمام الرئيسي</option>
                  {attendanceTypes.filter((a) => !a.parentId).map((a, index) => <option key={`bulk-parent-${a.id}-${a.name}-${index}`} value={a.name}>{a.name} {a.affectsStrength ? "(يؤثر على القوة)" : ""}</option>)}
                </select>
              </div>
              <div className="flex-1">
                <label className="block text-xs font-medium text-muted-foreground mb-1">التمام الفرعي</label>
                <select value={bulkSecondaryAttendance} onChange={(e) => setBulkSecondaryAttendance(e.target.value)} className={selectClass} disabled={!bulkAttendance}>
                  <option value="">{bulkAttendance ? "اختر التمام الفرعي" : "اختر التمام الرئيسي أولاً"}</option>
                  {(() => {
                    const parent = attendanceTypes.find((a) => a.name === bulkAttendance && !a.parentId);
                    const subs = parent ? attendanceTypes.filter((a) => a.parentId === parent.id) : [];
                    return subs.map((a, index) => <option key={`bulk-sub-${parent?.id ?? "none"}-${a.id}-${a.name}-${index}`} value={a.name}>{a.name}</option>);
                  })()}
                </select>
              </div>
            </div>
            <Button
              onClick={async () => {
                if (!bulkAttendance || !bulkSecondaryAttendance) {
                  toast({ title: "اختر التمام الرئيسي والفرعي", variant: "destructive" });
                  return;
                }
                if (bulkUpdating) return;

                setBulkUpdating(true);
                try {
                  const selectedSoldiers = displayedBulkSoldiers.filter((soldier) =>
                    bulkSelectedIds.includes(soldier.id),
                  );
                  const updates = selectedSoldiers.map((soldier) => {
                    const entry = {
                      registryNumber: soldier.registryNumber,
                      phaseId: selectedPhaseId ? Number(selectedPhaseId) : undefined,
                    };
                    if (bulkAttendance) {
                      entry.attendanceTypeId = attNameToId(bulkAttendance);
                    }
                    const parent = attendanceTypes.find((item) => item.name === bulkAttendance && !item.parentId);
                    const subAttendanceType = attendanceTypes.find(
                      (item) => item.name === bulkSecondaryAttendance && item.parentId === parent?.id,
                    );
                    entry.subAttendanceTypeId = subAttendanceType ? Number(subAttendanceType.id) : undefined;
                    return entry;
                  });

                  const result = await soldiersService.bulkUpdateByRegistry({ updates });
                  await reloadSoldiers();
                  await fetchBulkSoldiers();
                  await fetchUnitApiStats();

                  const parts = [];
                  if (bulkAttendance) parts.push(`الرئيسي: "${bulkAttendance}"`);
                  parts.push(`الفرعي: "${bulkSecondaryAttendance}"`);

                  const updatedCount =
                    typeof result?.updated === "number"
                      ? result.updated
                      : typeof result?.data?.updated === "number"
                        ? result.data.updated
                        : updates.length;

                  toast({ title: "تم التحديث", description: `تم تحديث ${updatedCount} جندي — ${parts.join(" / ")}` });
                  setBulkSelectedIds([]);
                  setBulkAttendance("");
                  setBulkSecondaryAttendance("");
                } catch (error) {
                  toast({
                    title: "خطأ",
                    description: error instanceof Error ? error.message : "فشل تحديث التمام",
                    variant: "destructive",
                  });
                } finally {
                  setBulkUpdating(false);
                }
              }}
              disabled={bulkUpdating || !bulkAttendance || !bulkSecondaryAttendance}
              className="w-full"
            >
              <Check className="w-4 h-4 ml-2" />{bulkUpdating ? "جارٍ التحديث..." : "تطبيق"}
            </Button>
          </div>
        )}
      </div>

      <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="font-heading text-lg font-bold">أنواع التمام</h3>
            <p className="text-sm text-muted-foreground">إضافة وتعديل أنواع التمامات وتحديد تأثيرها على القوة الفعلية</p>
          </div>
          <Button onClick={() => setShowAddAttType(true)}><Plus className="w-4 h-4 ml-2" />إضافة نوع</Button>
        </div>
        <div className="space-y-4">
          {attendanceTypes.filter((t) => !t.parentId).map((parent, parentIndex) => {
            const children = attendanceTypes.filter((c) => c.parentId === parent.id);
            return (
              <div key={`attendance-parent-${parent.id}-${parent.name}-${parentIndex}`} className="border border-border rounded-xl p-3 bg-muted/10">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full" style={{ backgroundColor: parent.color }} />
                    <span className="font-bold text-foreground">{parent.name}</span>
                    {parent.affectsStrength && <span className="text-[10px] bg-destructive/10 text-destructive px-1.5 py-0.5 rounded">يؤثر ⚡</span>}
                    <span className="text-xs text-muted-foreground">— {unitSoldiers.filter((s) => String(s.attendanceTypeId) === String(parent.id) || s.attendanceType?.id === String(parent.id) || getAttName(s.attendanceTypeId) === parent.name || s.attendanceType?.name === parent.name).length} جندي</span>
                  </div>
                  <div className="flex gap-1">
                    <Button size="sm" variant="ghost" onClick={() => setEditAttType(parent)}><Edit2 className="w-4 h-4" /></Button>
                    <Button size="sm" variant="ghost" onClick={() => confirm({ description: `هل أنت متأكد من حذف "${parent.name}"؟ سيتم حذف التمامات الفرعية التابعة له.`, onConfirm: () => handleDeleteAttendanceType(parent.id) })}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                  </div>
                </div>
                {children.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pr-4 border-r-2 border-dashed border-border/60">
                    {children.map((c, childIndex) => (
                      <div key={`attendance-child-${parent.id}-${c.id}-${c.name}-${childIndex}`} className="flex items-center justify-between border border-border/60 rounded-lg px-2 py-1.5 bg-card">
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: c.color }} />
                          <span className="text-sm text-foreground truncate">{c.name}</span>
                          {c.affectsStrength && <span className="text-[10px] text-destructive">⚡</span>}
                          <span className="text-xs text-muted-foreground shrink-0">({unitSoldiers.filter((s) => String(s.subAttendanceTypeId) === String(c.id) || s.subAttendanceType?.id === String(c.id) || s.subAttendanceType?.name === c.name || s.secondaryAttendance === c.name).length})</span>
                        </div>
                        <div className="flex gap-1">
                          <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => setEditAttType(c)}><Edit2 className="w-3.5 h-3.5" /></Button>
                          <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => confirm({ description: `حذف "${c.name}"؟`, onConfirm: () => handleDeleteAttendanceType(c.id, true) })}><Trash2 className="w-3.5 h-3.5 text-destructive" /></Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground pr-4">لا توجد تمامات فرعية تابعة لهذا التمام.</p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl p-6">
        <h3 className="font-heading text-lg font-bold mb-4">ملخص التمامات</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="text-center p-4 bg-primary/5 border border-primary/20 rounded-xl">
            <p className="text-3xl font-heading font-bold text-primary">{displayAttendanceStats.total}</p>
            <p className="text-sm text-muted-foreground">إجمالي القوة</p>
          </div>
          <div className="text-center p-4 bg-primary/5 border border-primary/20 rounded-xl">
            <p className="text-3xl font-heading font-bold text-primary">{displayAttendanceStats.effectiveStrength}</p>
            <p className="text-sm text-muted-foreground">القوة الفعلية</p>
          </div>
          <div className="text-center p-4 bg-destructive/5 border border-destructive/20 rounded-xl">
            <p className="text-3xl font-heading font-bold text-destructive">{displayAttendanceStats.absentCount}</p>
            <p className="text-sm text-muted-foreground">خارج القوة</p>
          </div>
          <div className="text-center p-4 bg-muted/30 border border-border rounded-xl">
            <p className="text-3xl font-heading font-bold text-foreground">
              {displayAttendanceStats.total > 0 ? Math.round((displayAttendanceStats.effectiveStrength / displayAttendanceStats.total) * 100) : 0}%
            </p>
            <p className="text-sm text-muted-foreground">نسبة التواجد</p>
          </div>
        </div>
        <div className="space-y-3">
          {(apiStats ? apiStats.byAttendance : attendanceTypes.filter((t) => !t.parentId).map((t) => ({
            name: t.name,
            count: unitSoldiers.filter((s) => String(s.attendanceTypeId) === String(t.id) || s.attendanceType?.id === String(t.id) || getAttName(s.attendanceTypeId) === t.name || s.attendanceType?.name === t.name).length,
            affectsStrength: t.affectsStrength,
            subAttendance: attendanceTypes
              .filter((a) => a.parentId === t.id)
              .map((a) => ({
                name: a.name,
                count: unitSoldiers.filter((s) => String(s.subAttendanceTypeId) === String(a.id) || s.subAttendanceType?.id === String(a.id) || s.subAttendanceType?.name === a.name || s.secondaryAttendance === a.name).length,
              })),
          }))).map((item, i) => {
            const color = attendanceTypes.find((t) => t.name === item.name)?.color || "#888";
            return (
              <div key={i}>
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: color }} />
                  <span className="text-sm text-foreground min-w-[100px]">{item.name}</span>
                  {item.affectsStrength && <span className="text-xs text-destructive">⚡</span>}
                  <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all" style={{ width: `${displayAttendanceStats.total > 0 ? (item.count / displayAttendanceStats.total) * 100 : 0}%`, backgroundColor: color }} />
                  </div>
                  <span className="text-sm font-bold text-foreground min-w-[40px] text-left">{item.count}</span>
                </div>
                {item.subAttendance && item.subAttendance.length > 0 && (
                  <div className="mr-6 mt-1 space-y-1">
                    {item.subAttendance.map((sub, j) => (
                      <div key={j} className="flex items-center gap-3 text-sm text-muted-foreground">
                        <span className="min-w-[100px]">{sub.name}</span>
                        <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${displayAttendanceStats.total > 0 ? (sub.count / displayAttendanceStats.total) * 100 : 0}%`, backgroundColor: color }} />
                        </div>
                        <span className="font-bold min-w-[40px] text-left">{sub.count}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <Dialog open={showAddAttType} onOpenChange={setShowAddAttType}>
        <DialogContent dir="rtl" className="max-w-md">
          <DialogHeader><DialogTitle>إضافة نوع تمام جديد</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><label className="text-sm text-muted-foreground">اسم التمام</label><Input value={attTypeForm.name} onChange={(e) => setAttTypeForm({ ...attTypeForm, name: e.target.value })} placeholder="مثال: إجازة عارضة" /></div>
            <div><label className="text-sm text-muted-foreground">تابع لتمام رئيسي <span className="text-muted-foreground/60 text-xs">(اختياري)</span></label><select value={attTypeForm.parentId || ""} onChange={(e) => setAttTypeForm({ ...attTypeForm, parentId: e.target.value || null })} className={selectClass}><option value="">— تمام رئيسي —</option>{attendanceTypes.filter((a) => !a.parentId).map((a, index) => <option key={`add-parent-${a.id}-${a.name}-${index}`} value={a.id}>{a.name}</option>)}</select></div>
            <div><label className="text-sm text-muted-foreground">اللون</label><div className="flex items-center gap-3"><input type="color" value={attTypeForm.color} onChange={(e) => setAttTypeForm({ ...attTypeForm, color: e.target.value })} className="w-10 h-10 rounded-lg border border-input cursor-pointer" /><span className="text-sm text-muted-foreground">{attTypeForm.color}</span></div></div>
            <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-xl"><input type="checkbox" id="affects-str" checked={attTypeForm.affectsStrength} onChange={(e) => setAttTypeForm({ ...attTypeForm, affectsStrength: e.target.checked })} className="rounded" /><label htmlFor="affects-str" className="text-sm cursor-pointer"><span className="font-medium text-foreground">يؤثر على القوة الفعلية</span><p className="text-xs text-muted-foreground mt-0.5">عند التفعيل، الجنود بهذا التمام لن يُحسبوا ضمن القوة الفعلية للوحدة</p></label></div>
            <Button onClick={async () => { if (!attTypeForm.name.trim()) { toast({ title: "أدخل اسم التمام", variant: "destructive" }); return; } await addAttendanceType({ name: attTypeForm.name, affectsStrength: attTypeForm.affectsStrength, color: attTypeForm.color, sortOrder: attendanceTypes.length, parentId: attTypeForm.parentId }); toast({ title: "تم إضافة نوع التمام" }); setAttTypeForm({ name: "", affectsStrength: false, color: "#6b7280", parentId: null }); setShowAddAttType(false); }} className="w-full">إضافة</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!editAttType} onOpenChange={() => setEditAttType(null)}>
        <DialogContent dir="rtl" className="max-w-md">
          <DialogHeader><DialogTitle>تعديل نوع التمام</DialogTitle></DialogHeader>
          {editAttType && <div className="space-y-4"><div><label className="text-sm text-muted-foreground">اسم التمام</label><Input value={editAttType.name} onChange={(e) => setEditAttType({ ...editAttType, name: e.target.value })} /></div><div><label className="text-sm text-muted-foreground">تابع لتمام رئيسي</label><select value={editAttType.parentId || ""} onChange={(e) => setEditAttType({ ...editAttType, parentId: e.target.value || null })} className={selectClass}><option value="">— تمام رئيسي —</option>{attendanceTypes.filter((a) => !a.parentId && a.id !== editAttType.id).map((a, index) => <option key={`edit-parent-${a.id}-${a.name}-${index}`} value={a.id}>{a.name}</option>)}</select></div><div><label className="text-sm text-muted-foreground">اللون</label><div className="flex items-center gap-3"><input type="color" value={editAttType.color} onChange={(e) => setEditAttType({ ...editAttType, color: e.target.value })} className="w-10 h-10 rounded-lg border border-input cursor-pointer" /><span className="text-sm text-muted-foreground">{editAttType.color}</span></div></div><div className="flex items-center gap-3 p-3 bg-muted/30 rounded-xl"><input type="checkbox" id="edit-affects-str" checked={editAttType.affectsStrength} onChange={(e) => setEditAttType({ ...editAttType, affectsStrength: e.target.checked })} className="rounded" /><label htmlFor="edit-affects-str" className="text-sm cursor-pointer"><span className="font-medium text-foreground">يؤثر على القوة الفعلية</span><p className="text-xs text-muted-foreground mt-0.5">عند التفعيل، الجنود بهذا التمام لن يُحسبوا ضمن القوة الفعلية</p></label></div><Button onClick={handleSaveAttendanceType} className="w-full">حفظ</Button></div>}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default UnitAttendanceTab;
