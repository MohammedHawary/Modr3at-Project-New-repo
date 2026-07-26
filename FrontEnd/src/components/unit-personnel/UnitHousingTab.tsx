// @ts-nocheck
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  UserCheck,
  ArrowDownUp,
  Repeat,
  Search,
  X,
  UserMinus,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { soldiersService } from "@/services/Personnel/SoldiersService";
import { selectClass } from "./unitPersonnel.shared";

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
});

const matchesId = (left, right) => String(left) === String(right);

const UnitHousingTab = ({
  unitSoldiers,
  unassignedSoldiers,
  isViewingArchived,
  housingMode,
  setHousingMode,
  autoSubUnitId,
  setAutoSubUnitId,
  subUnits,
  unitBarracks,
  getSubUnitName,
  getBarracksAvailable,
  getBarracksUsable,
  handleAutoHousing,
  transferSubUnitId,
  setTransferSubUnitId,
  transferSourceBarracks,
  setTransferSourceBarracks,
  transferSelectedIds,
  setTransferSelectedIds,
  transferSearch,
  setTransferSearch,
  getBarracksName,
  transferTargetSubUnitId,
  setTransferTargetSubUnitId,
  transferTargetBarracksId,
  setTransferTargetBarracksId,
  handleTransfer,
  handleUnhouse,
  housingSubUnitId,
  setHousingSubUnitId,
  targetBarracksId,
  setTargetBarracksId,
  selectedSoldierIds,
  setSelectedSoldierIds,
  housingSearch,
  setHousingSearch,
  currentUnitId,
  selectedPhaseId,
  reloadSoldiers,
  reloadBarracks,
  toast,
}) => {
  const [manualPage, setManualPage] = useState(1);
  const [manualPageSize, setManualPageSize] = useState(10);
  const [manualLoading, setManualLoading] = useState(false);
  const [manualError, setManualError] = useState(null);
  const [manualSubmitting, setManualSubmitting] = useState(false);
  const [unhousedSoldiers, setUnhousedSoldiers] = useState([]);
  const [transferSoldiers, setTransferSoldiers] = useState([]);
  const [housingTotalCount, setHousingTotalCount] = useState(0);
  const [transferLoading, setTransferLoading] = useState(false);
  const [transferError, setTransferError] = useState(null);
  const selectAllRef = useRef<HTMLInputElement>(null);

  const unhousedCount = unhousedSoldiers.length;
  const housedCount = Math.max(0, housingTotalCount - unhousedCount);

  const fetchHousingData = useCallback(async () => {
    if (!currentUnitId) {
      setUnhousedSoldiers([]);
      setHousingTotalCount(0);
      setManualError(null);
      return;
    }

    setManualLoading(true);
    setManualError(null);

    try {
      const [unhousedResponse, totalResponse] = await Promise.all([
        soldiersService.getUnhousedSoldiers({
          unitId: currentUnitId,
          phaseId: selectedPhaseId || undefined,
        }),
        soldiersService.getSoldiers({
          unitId: currentUnitId,
          phaseId: selectedPhaseId || undefined,
          limit: 1,
          page: 1,
          sortBy: "createdAt",
          sortOrder: "desc",
        }),
      ]);

      setUnhousedSoldiers(unhousedResponse.map(normalizeSoldier));
      setHousingTotalCount(totalResponse?.meta?.total ?? 0);
    } catch (error) {
      setUnhousedSoldiers([]);
      setHousingTotalCount(0);
      setManualError(error instanceof Error ? error.message : "فشل تحميل الجنود");
    } finally {
      setManualLoading(false);
    }
  }, [currentUnitId, selectedPhaseId]);

  useEffect(() => {
    fetchHousingData();
  }, [fetchHousingData]);

  const fetchTransferData = useCallback(async () => {
    if (!currentUnitId) {
      setTransferSoldiers([]);
      setTransferError(null);
      return;
    }

    setTransferLoading(true);
    setTransferError(null);

    try {
      const firstPage = await soldiersService.getSoldiers({
        unitId: currentUnitId,
        phaseId: selectedPhaseId || undefined,
        subUnitId: transferSubUnitId || undefined,
        barracksId: transferSourceBarracks || undefined,
        housingStatus: "housed",
        search: transferSearch || undefined,
        limit: 500,
        page: 1,
        sortBy: "createdAt",
        sortOrder: "desc",
      });

      const allSoldiers = [...firstPage.data];
      const totalPages = firstPage.meta?.totalPages ?? 1;

      for (let page = 2; page <= totalPages; page += 1) {
        const response = await soldiersService.getSoldiers({
          unitId: currentUnitId,
          phaseId: selectedPhaseId || undefined,
          subUnitId: transferSubUnitId || undefined,
          barracksId: transferSourceBarracks || undefined,
          housingStatus: "housed",
          search: transferSearch || undefined,
          limit: 500,
          page,
          sortBy: "createdAt",
          sortOrder: "desc",
        });
        allSoldiers.push(...response.data);
      }

      setTransferSoldiers(allSoldiers.map(normalizeSoldier));
    } catch (error) {
      setTransferSoldiers([]);
      setTransferError(error instanceof Error ? error.message : "فشل تحميل الجنود المسكنين");
    } finally {
      setTransferLoading(false);
    }
  }, [currentUnitId, selectedPhaseId, transferSubUnitId, transferSourceBarracks, transferSearch]);

  useEffect(() => {
    fetchTransferData();
  }, [fetchTransferData]);

  useEffect(() => {
    setManualPage(1);
  }, [housingSearch, manualPageSize]);

  useEffect(() => {
    const availableIds = new Set(unhousedSoldiers.map((soldier) => soldier.id));
    setSelectedSoldierIds((previous) => previous.filter((id) => availableIds.has(id)));
  }, [setSelectedSoldierIds, unhousedSoldiers]);

  useEffect(() => {
    const availableIds = new Set(transferSoldiers.map((soldier) => soldier.id));
    setTransferSelectedIds((previous) => previous.filter((id) => availableIds.has(String(id))));
  }, [setTransferSelectedIds, transferSoldiers]);

  const handleTransferSubmit = useCallback(async () => {
    await handleTransfer();
    await fetchTransferData();
  }, [fetchTransferData, handleTransfer]);

  const handleUnhouseSubmit = useCallback(async () => {
    await handleUnhouse();
    await fetchTransferData();
    await fetchHousingData();
  }, [fetchHousingData, fetchTransferData, handleUnhouse]);

  const filteredManualSoldiers = useMemo(
    () =>
      unhousedSoldiers.filter(
        (soldier) =>
          !housingSearch ||
          soldier.name.includes(housingSearch) ||
          soldier.militaryNumber.includes(housingSearch) ||
          soldier.registryNumber.includes(housingSearch),
      ),
    [housingSearch, unhousedSoldiers],
  );

  const manualTotal = filteredManualSoldiers.length;
  const manualTotalPages = Math.max(1, Math.ceil(manualTotal / manualPageSize));
  const safeManualPage = Math.min(manualPage, manualTotalPages);

  useEffect(() => {
    if (manualPage !== safeManualPage) {
      setManualPage(safeManualPage);
    }
  }, [manualPage, safeManualPage]);

  const pagedManualSoldiers = useMemo(() => {
    const start = (safeManualPage - 1) * manualPageSize;
    return filteredManualSoldiers.slice(start, start + manualPageSize);
  }, [filteredManualSoldiers, manualPageSize, safeManualPage]);

  const allManualSelected =
    pagedManualSoldiers.length > 0 &&
    pagedManualSoldiers.every((soldier) => selectedSoldierIds.includes(soldier.id));
  const someManualSelected = pagedManualSoldiers.some((soldier) =>
    selectedSoldierIds.includes(soldier.id),
  );

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someManualSelected && !allManualSelected;
    }
  }, [allManualSelected, someManualSelected]);

  const selectedManualSoldiers = useMemo(() => {
    const byId = new Map(
      [...unhousedSoldiers, ...unitSoldiers].map((soldier) => [String(soldier.id), soldier]),
    );
    return selectedSoldierIds
      .map((id) => byId.get(String(id)))
      .filter(Boolean);
  }, [selectedSoldierIds, unitSoldiers, unhousedSoldiers]);

  const manualTargetBarracks = useMemo(
    () =>
      unitBarracks.find(
        (barracks) =>
          matchesId(barracks.id, targetBarracksId) &&
          (!housingSubUnitId || matchesId(barracks.subUnitId, housingSubUnitId)),
      ) ?? null,
    [housingSubUnitId, targetBarracksId, unitBarracks],
  );

  const handleManualHousingSubmit = useCallback(async () => {
    if (!housingSubUnitId || !targetBarracksId || selectedSoldierIds.length === 0) {
      toast({
        title: "خطأ",
        description: "اختر الجناح والعنبر والجنود",
        variant: "destructive",
      });
      return;
    }

    if (!manualTargetBarracks) {
      toast({
        title: "خطأ",
        description: "العنبر غير موجود",
        variant: "destructive",
      });
      return;
    }

    const availableCapacity = getBarracksAvailable(manualTargetBarracks);
    if (selectedSoldierIds.length > availableCapacity) {
      toast({
        title: "خطأ",
        description: `العنبر متاح لـ ${availableCapacity} فقط`,
        variant: "destructive",
      });
      return;
    }

    setManualSubmitting(true);

    try {
      const response = await soldiersService.bulkHousing({
        soldierIds: selectedSoldierIds.map((id) => Number(id)),
        subUnitId: Number(housingSubUnitId),
        barracksId: Number(targetBarracksId),
      });
      const updatedCount =
        typeof response?.updated === "number"
          ? response.updated
          : typeof response?.data?.updated === "number"
            ? response.data.updated
            : selectedSoldierIds.length;

      await reloadSoldiers();
      await reloadBarracks();
      await fetchHousingData();

      toast({
        title: "تم التسكين",
        description: `تم تسكين ${updatedCount} جندي`,
      });

      setSelectedSoldierIds([]);
      setTargetBarracksId("");
    } catch (error) {
      toast({
        title: "تعذر التسكين",
        description: error instanceof Error ? error.message : "فشل تحديث التسكين",
        variant: "destructive",
      });
    } finally {
      setManualSubmitting(false);
    }
  }, [
    fetchHousingData,
    getBarracksAvailable,
    housingSubUnitId,
    manualTargetBarracks,
    reloadBarracks,
    reloadSoldiers,
    selectedSoldierIds,
    setSelectedSoldierIds,
    setTargetBarracksId,
    targetBarracksId,
    toast,
  ]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-card border border-border rounded-2xl p-5 text-center">
          <p className="text-3xl font-bold text-primary">{housingTotalCount}</p>
          <p className="text-sm text-muted-foreground">إجمالي الجنود</p>
        </div>
        <div className="bg-card border border-border rounded-2xl p-5 text-center">
          <p className="text-3xl font-bold text-green-500">{housedCount}</p>
          <p className="text-sm text-muted-foreground">تم تسكينهم</p>
        </div>
        <div className="bg-card border border-border rounded-2xl p-5 text-center">
          <p className="text-3xl font-bold text-destructive">{unhousedCount}</p>
          <p className="text-sm text-muted-foreground">بدون تسكين</p>
        </div>
      </div>

      {isViewingArchived ? (
        <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-4 text-center text-sm text-muted-foreground">
          المرحلة منتهية - لا يمكن تعديل التسكين
        </div>
      ) : (
        <>
          <div className="flex gap-3 flex-wrap">
            <Button variant={housingMode === "manual" ? "default" : "outline"} onClick={() => setHousingMode("manual")}>
              <UserCheck className="w-4 h-4 ml-2" />تسكين يدوي
            </Button>
            <Button variant={housingMode === "auto" ? "default" : "outline"} onClick={() => setHousingMode("auto")}>
              <ArrowDownUp className="w-4 h-4 ml-2" />تسكين تلقائي
            </Button>
            <Button variant={housingMode === "transfer" ? "default" : "outline"} onClick={() => setHousingMode("transfer")}>
              <Repeat className="w-4 h-4 ml-2" />نقل / إلغاء تسكين
            </Button>
          </div>

          {housingMode === "auto" ? (
            <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
              <h3 className="font-heading text-lg font-bold">التسكين التلقائي</h3>
              <p className="text-sm text-muted-foreground">اختر الجناح / الكتيبة المستهدف وسيتم توزيع {unhousedSoldiers.length} جندي بدون تسكين على العنابر المتاحة داخله بالترتيب حتى تمتلئ.</p>
              <div>
                <label className="text-sm text-muted-foreground mb-2 block">اختر الجناح / الكتيبة</label>
                <select value={autoSubUnitId} onChange={(e) => setAutoSubUnitId(e.target.value)} className={selectClass}>
                  <option value="">اختر الجناح / الكتيبة</option>
                  {subUnits.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.type})</option>)}
                </select>
              </div>
              <div className="space-y-2">
                {unitBarracks.filter((b) => autoSubUnitId && matchesId(b.subUnitId, autoSubUnitId)).map((b) => {
                  const occ = b.occupiedCount;
                  const avail = getBarracksAvailable(b);
                  const usable = getBarracksUsable(b);
                  return (
                    <div key={b.id} className="flex items-center justify-between bg-muted/30 rounded-xl p-3">
                      <span className="text-sm font-medium">{b.name} ({getSubUnitName(b.subUnitId)})</span>
                      <span className="text-xs text-muted-foreground">مشغول {occ}/{usable} | متاح {avail}</span>
                    </div>
                  );
                })}
                {unitBarracks.filter((b) => autoSubUnitId && matchesId(b.subUnitId, autoSubUnitId)).length === 0 && (
                  <p className="text-center text-sm text-muted-foreground py-4">{autoSubUnitId ? "لا توجد عنابر في هذا الجناح" : "اختر الجناح / الكتيبة لعرض العنابر"}</p>
                )}
              </div>
              <Button onClick={() => handleAutoHousing(unhousedSoldiers)} disabled={!autoSubUnitId || unhousedSoldiers.length === 0} className="w-full">
                بدء التسكين التلقائي داخل الجناح ({unhousedSoldiers.length} جندي)
              </Button>
            </div>
          ) : housingMode === "transfer" ? (
            <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
              <h3 className="font-heading text-lg font-bold">نقل / إلغاء تسكين</h3>
              <p className="text-sm text-muted-foreground">اختر الجنود المسكنين لنقلهم لعنبر تاني أو إلغاء تسكينهم.</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="text-sm text-muted-foreground mb-2 block">تصفية حسب الجناح / الكتيبة</label>
                  <select value={transferSubUnitId} onChange={(e) => { setTransferSubUnitId(e.target.value); setTransferSourceBarracks(""); setTransferSelectedIds([]); }} className={selectClass}>
                    <option value="">الأجنحة/الكتائب</option>
                    {subUnits.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.type})</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-2 block">تصفية حسب العنبر</label>
                  <select value={transferSourceBarracks} onChange={(e) => { setTransferSourceBarracks(e.target.value); setTransferSelectedIds([]); }} className={selectClass}>
                    <option value="">العنابر</option>
                    {unitBarracks.filter((b) => !transferSubUnitId || matchesId(b.subUnitId, transferSubUnitId)).map((b) => (
                      <option key={b.id} value={b.id}>{b.name} ({getSubUnitName(b.subUnitId)})</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm text-muted-foreground">اختر الجنود ({transferSelectedIds.length} محدد)</label>
                  {transferSoldiers.length > 0 && (
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" className="text-xs h-7" onClick={() => setTransferSelectedIds(transferSoldiers.map((s) => s.id))}>تحديد الكل</Button>
                      <Button size="sm" variant="outline" className="text-xs h-7" onClick={() => setTransferSelectedIds([])}>إلغاء الكل</Button>
                    </div>
                  )}
                </div>
                <div className="relative mb-2">
                  <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input value={transferSearch} onChange={(e) => setTransferSearch(e.target.value)} placeholder="بحث بالاسم أو الرقم العسكري أو رقم السجل..." className="rounded-xl pr-9" />
                </div>
                {transferSelectedIds.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-2 max-h-20 overflow-y-auto p-2 bg-primary/5 border border-primary/20 rounded-xl">
                    {transferSelectedIds.map((id) => {
                      const s = [...transferSoldiers, ...unitSoldiers].find((sol) => matchesId(sol.id, id));
                      return s ? (
                        <span key={id} className="inline-flex items-center gap-1 bg-primary/10 text-primary text-xs px-2 py-1 rounded-lg">
                          {s.name} <span className="text-muted-foreground">({getBarracksName(s.barracksId || "")})</span>
                          <button onClick={() => setTransferSelectedIds((prev) => prev.filter((i) => i !== id))} className="hover:text-destructive">
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ) : null;
                    })}
                  </div>
                )}
                <div className="max-h-64 overflow-y-auto border border-border rounded-xl p-2 space-y-1">
                  {transferLoading ? (
                    <p className="text-center text-sm text-muted-foreground py-4">جاري تحميل الجنود...</p>
                  ) : transferSoldiers.length === 0 ? (
                    <p className="text-center text-sm text-muted-foreground py-4">لا يوجد جنود</p>
                  ) : transferSoldiers.map((s) => (
                    <label key={s.id} className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors ${transferSelectedIds.some((id) => matchesId(id, s.id)) ? "bg-primary/10 border border-primary/20" : "hover:bg-muted/30"}`}>
                      <input type="checkbox" checked={transferSelectedIds.some((id) => matchesId(id, s.id))} onChange={(e) => {
                        if (e.target.checked) setTransferSelectedIds([...transferSelectedIds, String(s.id)]);
                        else setTransferSelectedIds(transferSelectedIds.filter((id) => !matchesId(id, s.id)));
                      }} className="rounded" />
                      <span className="text-sm font-medium">{s.name}</span>
                      <span className="text-xs text-muted-foreground">{s.militaryNumber}</span>
                      <span className="text-xs text-muted-foreground mr-auto">{getBarracksName(s.barracksId || "")}</span>
                    </label>
                  ))}
                </div>
                {transferError && <div className="mt-2 text-sm text-destructive">{transferError}</div>}
              </div>
              {transferSelectedIds.length > 0 && (
                <div className="border-t border-border pt-4 space-y-3">
                  <h4 className="text-sm font-bold text-foreground">نقل إلى عنبر جديد (اختياري)</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="text-sm text-muted-foreground mb-1 block">الجناح / الكتيبة</label>
                      <select value={transferTargetSubUnitId} onChange={(e) => { setTransferTargetSubUnitId(e.target.value); setTransferTargetBarracksId(""); }} className={selectClass}>
                        <option value="">اختر</option>
                        {subUnits.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.type})</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-sm text-muted-foreground mb-1 block">العنبر</label>
                      <select value={transferTargetBarracksId} onChange={(e) => setTransferTargetBarracksId(e.target.value)} className={selectClass} disabled={!transferTargetSubUnitId}>
                        <option value="">{transferTargetSubUnitId ? "اختر العنبر" : "اختر الجناح أولاً"}</option>
                        {unitBarracks.filter((b) => matchesId(b.subUnitId, transferTargetSubUnitId)).map((b) => (
                          <option key={b.id} value={b.id}>{b.name} - متاح: {getBarracksAvailable(b)}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Button onClick={handleTransferSubmit} disabled={!transferTargetBarracksId} className="flex-1">
                      <Repeat className="w-4 h-4 ml-2" />نقل {transferSelectedIds.length} جندي
                    </Button>
                    <Button onClick={handleUnhouseSubmit} variant="destructive" className="flex-1">
                      <UserMinus className="w-4 h-4 ml-2" />إلغاء تسكين {transferSelectedIds.length} جندي
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
              <h3 className="font-heading text-lg font-bold">التسكين اليدوي</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="text-sm text-muted-foreground mb-2 block">اختر الجناح / الكتيبة</label>
                  <select value={housingSubUnitId} onChange={(e) => { setHousingSubUnitId(e.target.value); setTargetBarracksId(""); }} className={selectClass}>
                    <option value="">اختر الجناح / الكتيبة</option>
                    {subUnits.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-2 block">اختر العنبر</label>
                    <select value={targetBarracksId} onChange={(e) => setTargetBarracksId(e.target.value)} className={selectClass} disabled={!housingSubUnitId}>
                      <option value="">{housingSubUnitId ? "اختر العنبر" : "اختر الجناح أولاً"}</option>
                      {unitBarracks.filter((b) => matchesId(b.subUnitId, housingSubUnitId)).map((b) => (
                        <option key={b.id} value={b.id}>{b.name} - متاح: {getBarracksAvailable(b)}</option>
                      ))}
                    </select>
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm text-muted-foreground">اختر الجنود ({selectedSoldierIds.length} محدد)</label>
                  {pagedManualSoldiers.length > 0 && (
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" className="text-xs h-7" onClick={() => {
                        const ids = pagedManualSoldiers.map((soldier) => soldier.id);
                        setSelectedSoldierIds((previous) => Array.from(new Set([...previous, ...ids])));
                      }}>تحديد الصفحة</Button>
                      <Button size="sm" variant="outline" className="text-xs h-7" onClick={() => setSelectedSoldierIds([])}>إلغاء الكل</Button>
                    </div>
                  )}
                </div>
                <div className="relative mb-2">
                  <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input value={housingSearch} onChange={(e) => setHousingSearch(e.target.value)} placeholder="بحث بالاسم أو الرقم العسكري..." className="rounded-xl pr-9" />
                </div>
                {selectedSoldierIds.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-2 max-h-20 overflow-y-auto p-2 bg-primary/5 border border-primary/20 rounded-xl">
                    {selectedManualSoldiers.map((soldier) => (
                      <span key={soldier.id} className="inline-flex items-center gap-1 bg-primary/10 text-primary text-xs px-2 py-1 rounded-lg">
                        {soldier.name}
                        <button onClick={() => setSelectedSoldierIds((prev) => prev.filter((id) => id !== soldier.id))} className="hover:text-destructive">
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
                <div className="bg-card border border-border rounded-xl overflow-hidden">
                  <div className="px-4 py-3 border-b border-border flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">{selectedSoldierIds.length} محدد من {manualTotal}</span>
                    <span className="text-xs text-muted-foreground">بدون تسكين فقط</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-muted/30 border-b border-border">
                          <th className="w-10 text-center py-3 px-2">
                            <input
                              type="checkbox"
                              ref={selectAllRef}
                              checked={allManualSelected}
                              onChange={() => {
                                const pageIds = pagedManualSoldiers.map((soldier) => soldier.id);
                                if (allManualSelected) {
                                  setSelectedSoldierIds((previous) => previous.filter((id) => !pageIds.includes(id)));
                                } else {
                                  setSelectedSoldierIds((previous) => Array.from(new Set([...previous, ...pageIds])));
                                }
                              }}
                              className="rounded"
                            />
                          </th>
                          <th className="text-right py-3 px-4 text-muted-foreground font-medium">الاسم</th>
                          <th className="text-right py-3 px-4 text-muted-foreground font-medium">الرقم العسكري</th>
                          <th className="text-right py-3 px-4 text-muted-foreground font-medium">الجناح الحالي</th>
                        </tr>
                      </thead>
                      <tbody>
                        {manualLoading ? (
                          <tr><td colSpan={4} className="text-center py-8 text-muted-foreground">جاري تحميل الجنود...</td></tr>
                        ) : pagedManualSoldiers.length === 0 ? (
                          <tr><td colSpan={4} className="text-center py-8 text-muted-foreground">{manualTotal === 0 ? "كل الجنود مسكنين" : "لا يوجد نتائج"}</td></tr>
                        ) : pagedManualSoldiers.map((soldier) => (
                          <tr key={soldier.id} className={`border-b border-border/50 hover:bg-muted/20 transition-colors ${selectedSoldierIds.includes(soldier.id) ? "bg-primary/5" : ""}`}>
                            <td className="text-center py-3 px-2">
                              <input
                                type="checkbox"
                                checked={selectedSoldierIds.includes(soldier.id)}
                                onChange={(e) => {
                                  if (e.target.checked) setSelectedSoldierIds((previous) => [...previous, soldier.id]);
                                  else setSelectedSoldierIds((previous) => previous.filter((id) => id !== soldier.id));
                                }}
                                className="rounded"
                              />
                            </td>
                            <td className="py-3 px-4 text-foreground font-medium">{soldier.name}</td>
                            <td className="py-3 px-4 text-foreground font-mono text-xs">{soldier.militaryNumber}</td>
                            <td className="py-3 px-4 text-foreground">{soldier.subUnitId ? getSubUnitName(soldier.subUnitId) : "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {manualError && <div className="px-4 py-3 border-t border-border text-sm text-destructive">{manualError}</div>}
                  <div className="flex items-center justify-between px-4 py-3 border-t border-border">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">{manualTotal} جندي بدون تسكين</span>
                      <select value={manualPageSize} onChange={(e) => setManualPageSize(Number(e.target.value))} className="h-7 rounded-lg border border-input bg-background px-2 text-xs">
                        {[10, 20, 50, 100].map((size) => <option key={size} value={size}>{size} صف</option>)}
                      </select>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button size="icon" variant="outline" className="h-7 w-7" disabled={safeManualPage <= 1} onClick={() => setManualPage((previous) => Math.max(1, previous - 1))}>
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                      <span className="text-xs text-muted-foreground">صفحة {safeManualPage} / {manualTotalPages}</span>
                      <Button size="icon" variant="outline" className="h-7 w-7" disabled={safeManualPage >= manualTotalPages} onClick={() => setManualPage((previous) => Math.min(manualTotalPages, previous + 1))}>
                        <ChevronLeft className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
              <Button onClick={handleManualHousingSubmit} disabled={!targetBarracksId || !housingSubUnitId || selectedSoldierIds.length === 0 || manualSubmitting} className="w-full">
                {manualSubmitting ? "جاري التسكين..." : `تسكين ${selectedSoldierIds.length} جندي`}
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default UnitHousingTab;
