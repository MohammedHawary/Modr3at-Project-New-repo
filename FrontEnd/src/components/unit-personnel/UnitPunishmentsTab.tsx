// @ts-nocheck
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Settings2,
  Plus,
  Edit2,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  Eye,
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
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from "@/components/ui/command";
import { selectClass } from "./unitPersonnel.shared";
import { soldiersService } from "@/services/Personnel/SoldiersService";
import { unitsPunishmentService } from "@/services/Units/UnitsPunishmentService";

const UnitPunishmentsTab = ({
  setShowPunishmentSettings,
  setPunishmentForm,
  setShowAddPunishment,
  punishmentSearch,
  setPunishmentSearch,
  setPunishmentPage,
  filteredPunishments,
  punishmentPage,
  unitSoldiers,
  setEditPunishment,
  confirm,
  deletePunishmentRecord,
  toast,
  showAddPunishment,
  punishmentForm,
  soldierComboOpen,
  setSoldierComboOpen,
  soldierComboSearch,
  setSoldierComboSearch,
  punishmentTypes,
  addPunishmentRecord,
  editPunishment,
  updatePunishmentRecord,
  showPunishmentSettings,
  newPunishmentTypeName,
  setNewPunishmentTypeName,
  addPunishmentType,
  editPunishmentType,
  setEditPunishmentType,
  updatePunishmentType,
  deletePunishmentType,
  currentUnitId,
  selectedPhaseId,
}) => {
  const pageSize = 10;
  const [pagedPunishments, setPagedPunishments] = useState([]);
  const [punishmentsMeta, setPunishmentsMeta] = useState(null);
  const [isLoadingPunishments, setIsLoadingPunishments] = useState(false);
  const [punishmentsError, setPunishmentsError] = useState("");
  const [viewPunishmentGroup, setViewPunishmentGroup] = useState(null);
  const totalRecords = punishmentsMeta?.total ?? 0;
  const totalPages = Math.max(1, punishmentsMeta?.totalPages ?? 1);
  const currentPage = Math.min(punishmentPage, totalPages);

  const getPunishmentTypeName = (typeId) =>
    punishmentTypes.find((type) => type.id === String(typeId))?.name || "";

  const emptyPunishmentForm = {
    soldierId: "",
    punishmentTypeId: "",
    reason: "",
    notes: "",
    date: new Date().toISOString().split("T")[0],
  };

  const [soldierOptions, setSoldierOptions] = useState([]);
  const [isLoadingSoldiers, setIsLoadingSoldiers] = useState(false);

  const mapPunishmentRecord = (record) => ({
    id: String(record.id),
    soldierId: String(record.soldierId),
    soldierName: record.soldierName,
    militaryNumber: record.militaryNumber,
    punishmentTypeId: String(record.punishmentTypeId),
    punishmentType: record.punishmentTypeName,
    reason: record.reason,
    notes: record.notes ?? undefined,
    date: typeof record.date === "string" ? record.date.split("T")[0] : "",
    createdAt: record.createdAt,
  });

  const loadPunishments = useCallback(async () => {
    if (!currentUnitId) {
      setPagedPunishments([]);
      setPunishmentsMeta(null);
      return;
    }

    setIsLoadingPunishments(true);
    setPunishmentsError("");

    try {
      const response = await unitsPunishmentService.getPunishmentRecords({
        page: punishmentPage,
        limit: pageSize,
        unitId: currentUnitId,
        phaseId: selectedPhaseId || undefined,
        search: punishmentSearch.trim() || undefined,
      });

      setPagedPunishments(response.data.map(mapPunishmentRecord));
      setPunishmentsMeta(response.meta);
    } catch (error) {
      setPagedPunishments([]);
      setPunishmentsMeta(null);
      setPunishmentsError(error instanceof Error ? error.message : "فشل تحميل العقوبات");
    } finally {
      setIsLoadingPunishments(false);
    }
  }, [currentUnitId, punishmentPage, punishmentSearch, selectedPhaseId]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadPunishments();
    }, 250);

    return () => window.clearTimeout(timeoutId);
  }, [loadPunishments]);

  useEffect(() => {
    if (!soldierComboOpen || !currentUnitId) {
      return;
    }

    let cancelled = false;

    const timeoutId = window.setTimeout(async () => {
      setIsLoadingSoldiers(true);

      try {
        const response = await soldiersService.getSoldiers({
          unitId: currentUnitId,
          phaseId: selectedPhaseId || undefined,
          search: soldierComboSearch.trim() || undefined,
          limit: 50,
          page: 1,
          sortBy: "createdAt",
          sortOrder: "desc",
        });

        if (!cancelled) {
          setSoldierOptions(response.data);
        }
      } catch {
        if (!cancelled) {
          setSoldierOptions([]);
        }
      } finally {
        if (!cancelled) {
          setIsLoadingSoldiers(false);
        }
      }
    }, 250);

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
    };
  }, [soldierComboOpen, soldierComboSearch, currentUnitId, selectedPhaseId]);

  const selectedSoldier =
    soldierOptions.find(
      (candidate) => String(candidate.id) === String(punishmentForm.soldierId),
    ) ||
    unitSoldiers.find(
      (candidate) => String(candidate.id) === String(punishmentForm.soldierId),
    );

  const handleSoldierSelect = (soldierId) => {
    setPunishmentForm({
      ...punishmentForm,
      soldierId: String(soldierId),
    });
    setSoldierComboOpen(false);
    setSoldierComboSearch("");
  };

  const normalizeDateForRequest = (value) => {
    if (!value) {
      return new Date().toISOString().split("T")[0];
    }

    return String(value).split("T")[0];
  };

  const groupedPunishments = useMemo(() => {
    const rowsBySoldier = new Map();

    pagedPunishments.forEach((record) => {
      const soldierKey = record.soldierId || record.militaryNumber || record.soldierName || record.id;
      const existingRow = rowsBySoldier.get(soldierKey);

      if (!existingRow) {
        rowsBySoldier.set(soldierKey, {
          ...record,
          punishmentCount: 1,
          punishmentTypes: [record.punishmentType].filter(Boolean),
          reasons: [record.reason].filter(Boolean),
          dates: [record.date].filter(Boolean),
          notesList: [record.notes].filter(Boolean),
          records: [record],
        });
        return;
      }

      existingRow.punishmentCount += 1;
      existingRow.records.push(record);
      if (record.punishmentType) existingRow.punishmentTypes.push(record.punishmentType);
      if (record.reason) existingRow.reasons.push(record.reason);
      if (record.date) existingRow.dates.push(record.date);
      if (record.notes) existingRow.notesList.push(record.notes);
    });

    return Array.from(rowsBySoldier.values());
  }, [pagedPunishments]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="font-heading text-lg font-bold flex items-center gap-2">
          العقوبات
        </h3>

        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setShowPunishmentSettings(true)}
          >
            <Settings2 className="w-4 h-4 ml-2" />
            إعدادات العقوبات
          </Button>

          <Button
            onClick={() => {
              setPunishmentForm(emptyPunishmentForm);
              setShowAddPunishment(true);
            }}
          >
            <Plus className="w-4 h-4 ml-2" />
            تسجيل عقوبة
          </Button>
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl p-4">
        <div className="relative mb-4">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={punishmentSearch}
            onChange={(e) => {
              setPunishmentSearch(e.target.value);
              setPunishmentPage(1);
            }}
            placeholder="بحث بالاسم أو الرقم العسكري أو نوع العقوبة..."
            className="rounded-xl pr-9"
          />
        </div>

        <div className="text-sm text-muted-foreground mb-3">
          {totalRecords} سجل
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-right p-3 font-medium text-muted-foreground">
                  الجندي
                </th>
                <th className="text-right p-3 font-medium text-muted-foreground">
                  الرقم العسكري
                </th>
                <th className="text-right p-3 font-medium text-muted-foreground">
                  العقوبة
                </th>
                <th className="text-right p-3 font-medium text-muted-foreground">
                  السبب
                </th>
                <th className="text-right p-3 font-medium text-muted-foreground">
                  التاريخ
                </th>
                <th className="text-right p-3 font-medium text-muted-foreground">
                  ملاحظات
                </th>
                <th className="text-right p-3 font-medium text-muted-foreground">
                  عدد الجزاءات
                </th>
                <th className="text-right p-3 font-medium text-muted-foreground">
                  إجراءات
                </th>
              </tr>
            </thead>

            <tbody>
              {groupedPunishments.map((record) => {
                const soldier = unitSoldiers.find(
                  (candidate) => String(candidate.id) === String(record.soldierId),
                );
                return (
                  <tr
                    key={record.id}
                    className="border-b border-border/50 hover:bg-muted/20"
                  >
                    <td className="p-3 font-medium">
                      {soldier?.name || record.soldierName || "—"}
                    </td>
                    <td className="p-3 text-muted-foreground">
                      {soldier?.militaryNumber || record.militaryNumber || "—"}
                    </td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-1">
                        {record.punishmentTypes.map((type, index) => (
                          <span key={`${type}-${index}`} className="px-2 py-0.5 rounded-full text-xs bg-destructive/10 text-destructive">
                            {type}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="p-3">{record.reasons.join("، ") || "—"}</td>
                    <td className="p-3 text-muted-foreground">{record.dates.join("، ") || "—"}</td>
                    <td className="p-3 text-muted-foreground text-xs">
                      {record.notesList.join("، ") || "—"}
                    </td>
                    <td className="p-3 font-bold">{record.punishmentCount}</td>
                    <td className="p-3">
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 w-8 p-0"
                          onClick={() => setViewPunishmentGroup(record)}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {punishmentsError && (
          <div className="mt-4 text-sm text-destructive bg-destructive/10 rounded-xl px-3 py-2">
            {punishmentsError}
          </div>
        )}

        {isLoadingPunishments && (
          <div className="text-center text-muted-foreground py-8">
            جاري تحميل العقوبات...
          </div>
        )}

        {!isLoadingPunishments && totalRecords > pageSize && (
          <div className="flex items-center justify-center gap-2 mt-4">
            <Button
              size="sm"
              variant="outline"
              disabled={currentPage <= 1}
              onClick={() => setPunishmentPage((page) => page - 1)}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>

            <span className="text-sm text-muted-foreground">
              {currentPage} / {totalPages}
            </span>

            <Button
              size="sm"
              variant="outline"
              disabled={currentPage >= totalPages}
              onClick={() => setPunishmentPage((page) => page + 1)}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
          </div>
        )}

        {!isLoadingPunishments && totalRecords === 0 && (
          <div className="text-center text-muted-foreground py-8">
            لا توجد عقوبات مسجلة
          </div>
        )}
      </div>

      <Dialog open={showAddPunishment} onOpenChange={setShowAddPunishment}>
        <DialogContent dir="rtl" className="max-w-md">
          <DialogHeader>
            <DialogTitle>تسجيل عقوبة جديدة</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="text-sm text-muted-foreground">الجندي</label>

              <Popover open={soldierComboOpen} onOpenChange={setSoldierComboOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    className="w-full justify-between font-normal"
                  >
                    {punishmentForm.soldierId
                      ? selectedSoldier
                        ? `${selectedSoldier.name} - ${selectedSoldier.militaryNumber}`
                        : "اختر الجندي"
                      : "اختر الجندي"}
                    <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>

                <PopoverContent
                  className="w-full min-w-[350px] p-0"
                  dir="rtl"
                  align="start"
                >
                  <Command shouldFilter={false}>
                    <CommandInput
                      placeholder="ابحث بالاسم أو الرقم العسكري..."
                      value={soldierComboSearch}
                      onValueChange={setSoldierComboSearch}
                    />

                    <CommandList>
                      <CommandEmpty>
                        {isLoadingSoldiers ? "جاري تحميل الجنود..." : "لا يوجد نتائج"}
                      </CommandEmpty>

                      <CommandGroup>
                        {soldierOptions
                          .slice(0, 50)
                          .map((soldier) => (
                            <CommandItem
                              key={soldier.id}
                              value={`${soldier.name} ${soldier.militaryNumber}`}
                              keywords={[soldier.name, soldier.militaryNumber]}
                              onMouseDown={(event) => {
                                event.preventDefault();
                                handleSoldierSelect(soldier.id);
                              }}
                              onSelect={() => {
                                handleSoldierSelect(soldier.id);
                              }}
                            >
                              <Check
                                className={`ml-2 h-4 w-4 ${
                                  String(punishmentForm.soldierId) === String(soldier.id)
                                    ? "opacity-100"
                                    : "opacity-0"
                                }`}
                              />
                              {soldier.name} - {soldier.militaryNumber}
                            </CommandItem>
                          ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>

            <div>
              <label className="text-sm text-muted-foreground">نوع العقوبة</label>
              <select
                value={punishmentForm.punishmentTypeId}
                onChange={(e) =>
                  setPunishmentForm({
                    ...punishmentForm,
                    punishmentTypeId: e.target.value,
                  })
                }
                className={selectClass}
              >
                <option value="">اختر نوع العقوبة</option>
                {punishmentTypes.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm text-muted-foreground">السبب</label>
              <Input
                value={punishmentForm.reason}
                onChange={(e) =>
                  setPunishmentForm({ ...punishmentForm, reason: e.target.value })
                }
              />
            </div>

            <div>
              <label className="text-sm text-muted-foreground">التاريخ</label>
              <Input
                type="date"
                value={punishmentForm.date}
                onChange={(e) =>
                  setPunishmentForm({ ...punishmentForm, date: e.target.value })
                }
              />
            </div>

            <div>
              <label className="text-sm text-muted-foreground">ملاحظات</label>
              <Input
                value={punishmentForm.notes}
                onChange={(e) =>
                  setPunishmentForm({ ...punishmentForm, notes: e.target.value })
                }
              />
            </div>

            <Button
              className="w-full"
              onClick={async () => {
                const requestDate = normalizeDateForRequest(punishmentForm.date);

                if (
                  !punishmentForm.soldierId ||
                  !punishmentForm.punishmentTypeId ||
                  !punishmentForm.reason ||
                  !requestDate
                ) {
                  toast({
                    title: "أكمل البيانات المطلوبة",
                    variant: "destructive",
                  });
                  return;
                }

                try {
                  await addPunishmentRecord({
                    soldierId: punishmentForm.soldierId,
                    punishmentTypeId: punishmentForm.punishmentTypeId,
                    reason: punishmentForm.reason,
                    notes: punishmentForm.notes,
                    date: requestDate,
                  });
                  await loadPunishments();
                  toast({ title: "تم التسجيل" });
                  setPunishmentForm(emptyPunishmentForm);
                  setShowAddPunishment(false);
                } catch (error) {
                  toast({
                    title: "فشل تسجيل العقوبة",
                    description:
                      error instanceof Error
                        ? error.message
                        : "حدث خطأ غير متوقع",
                    variant: "destructive",
                  });
                }
              }}
            >
              حفظ
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!viewPunishmentGroup} onOpenChange={() => setViewPunishmentGroup(null)}>
        <DialogContent dir="rtl" className="max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>سجل عقوبات {viewPunishmentGroup?.soldierName || "الجندي"}</DialogTitle>
          </DialogHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="text-right p-3 font-medium text-muted-foreground">#</th>
                  <th className="text-right p-3 font-medium text-muted-foreground">العقوبة</th>
                  <th className="text-right p-3 font-medium text-muted-foreground">السبب</th>
                  <th className="text-right p-3 font-medium text-muted-foreground">التاريخ</th>
                  <th className="text-right p-3 font-medium text-muted-foreground">ملاحظات</th>
                  <th className="text-right p-3 font-medium text-muted-foreground">إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {(viewPunishmentGroup?.records || []).map((record, index) => (
                  <tr key={record.id} className="border-b border-border/50">
                    <td className="p-3 text-xs text-muted-foreground">{index + 1}</td>
                    <td className="p-3"><span className="px-2 py-0.5 rounded-full text-xs bg-destructive/10 text-destructive">{record.punishmentType}</span></td>
                    <td className="p-3">{record.reason || "—"}</td>
                    <td className="p-3 text-muted-foreground">{record.date || "—"}</td>
                    <td className="p-3 text-muted-foreground text-xs">{record.notes || "—"}</td>
                    <td className="p-3">
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 w-8 p-0"
                          onClick={() => {
                            setEditPunishment(record);
                            setViewPunishmentGroup(null);
                          }}
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 w-8 p-0"
                          onClick={() =>
                            confirm({
                              description: "هل أنت متأكد من حذف هذه العقوبة؟",
                              onConfirm: async () => {
                                await deletePunishmentRecord(record.id);
                                await loadPunishments();
                                setViewPunishmentGroup(null);
                                toast({ title: "تم الحذف" });
                              },
                            })
                          }
                        >
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!editPunishment} onOpenChange={() => setEditPunishment(null)}>
        <DialogContent dir="rtl" className="max-w-md">
          <DialogHeader>
            <DialogTitle>تعديل العقوبة</DialogTitle>
          </DialogHeader>

          {editPunishment && (
            <div className="space-y-4">
              <div>
                <label className="text-sm text-muted-foreground">نوع العقوبة</label>
                <select
                  value={editPunishment.punishmentTypeId}
                  onChange={(e) =>
                    setEditPunishment({
                      ...editPunishment,
                      punishmentTypeId: e.target.value,
                      punishmentType: getPunishmentTypeName(e.target.value),
                    })
                  }
                  className={selectClass}
                >
                  <option value="">اختر نوع العقوبة</option>
                  {punishmentTypes.map((type) => (
                    <option key={type.id} value={type.id}>
                      {type.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm text-muted-foreground">السبب</label>
                <Input
                  value={editPunishment.reason}
                  onChange={(e) =>
                    setEditPunishment({
                      ...editPunishment,
                      reason: e.target.value,
                    })
                  }
                />
              </div>

              <div>
                <label className="text-sm text-muted-foreground">التاريخ</label>
                <Input
                  type="date"
                  value={editPunishment.date}
                  onChange={(e) =>
                    setEditPunishment({ ...editPunishment, date: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="text-sm text-muted-foreground">ملاحظات</label>
                <Input
                  value={editPunishment.notes || ""}
                  onChange={(e) =>
                    setEditPunishment({
                      ...editPunishment,
                      notes: e.target.value,
                    })
                  }
                />
              </div>

              <Button
                className="w-full"
                onClick={async () => {
                  try {
                    await updatePunishmentRecord(editPunishment.id, {
                      punishmentTypeId: editPunishment.punishmentTypeId,
                      reason: editPunishment.reason,
                      date: editPunishment.date,
                      notes: editPunishment.notes,
                    });
                    await loadPunishments();
                    toast({ title: "تم التعديل" });
                    setEditPunishment(null);
                  } catch (error) {
                    toast({
                      title: "فشل تعديل العقوبة",
                      description:
                        error instanceof Error
                          ? error.message
                          : "حدث خطأ غير متوقع",
                      variant: "destructive",
                    });
                  }
                }}
              >
                حفظ
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={showPunishmentSettings}
        onOpenChange={setShowPunishmentSettings}
      >
        <DialogContent dir="rtl" className="max-w-md">
          <DialogHeader>
            <DialogTitle>إعدادات أنواع العقوبات</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="flex gap-2">
              <Input
                value={newPunishmentTypeName}
                onChange={(e) => setNewPunishmentTypeName(e.target.value)}
                placeholder="اسم نوع العقوبة الجديد"
                className="flex-1"
              />

              <Button
                onClick={async () => {
                  if (!newPunishmentTypeName.trim()) {
                    toast({
                      title: "أدخل اسم العقوبة",
                      variant: "destructive",
                    });
                    return;
                  }

                  try {
                    await addPunishmentType(newPunishmentTypeName.trim());
                    setNewPunishmentTypeName("");
                    toast({ title: "تم الإضافة" });
                  } catch (error) {
                    toast({
                      title: "فشل إضافة نوع العقوبة",
                      description:
                        error instanceof Error
                          ? error.message
                          : "حدث خطأ غير متوقع",
                      variant: "destructive",
                    });
                  }
                }}
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>

            <div className="space-y-2 max-h-64 overflow-y-auto">
              {punishmentTypes.map((type) => (
                <div
                  key={type.id}
                  className="flex items-center justify-between p-3 border border-border rounded-xl"
                >
                  {editPunishmentType?.id === type.id ? (
                    <div className="flex items-center gap-2 flex-1">
                      <Input
                        value={editPunishmentType.name}
                        onChange={(e) =>
                          setEditPunishmentType({
                            ...editPunishmentType,
                            name: e.target.value,
                          })
                        }
                        className="flex-1 h-8"
                      />

                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={async () => {
                          try {
                            await updatePunishmentType(type.id, editPunishmentType.name);
                            setEditPunishmentType(null);
                            toast({ title: "تم التعديل" });
                          } catch (error) {
                            toast({
                              title: "فشل تعديل نوع العقوبة",
                              description:
                                error instanceof Error
                                  ? error.message
                                  : "حدث خطأ غير متوقع",
                              variant: "destructive",
                            });
                          }
                        }}
                      >
                        <Check className="w-4 h-4 text-primary" />
                      </Button>

                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setEditPunishmentType(null)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ) : (
                    <>
                      <span className="font-medium text-foreground">{type.name}</span>

                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() =>
                            setEditPunishmentType({ id: type.id, name: type.name })
                          }
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>

                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() =>
                            confirm({
                              description: `هل أنت متأكد من حذف نوع العقوبة "${type.name}"؟`,
                              onConfirm: async () => {
                                await deletePunishmentType(type.id);
                                toast({ title: "تم الحذف" });
                              },
                            })
                          }
                        >
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              ))}

              {punishmentTypes.length === 0 && (
                <p className="text-sm text-center text-muted-foreground py-6">
                  لا توجد أنواع عقوبات
                </p>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default UnitPunishmentsTab;
