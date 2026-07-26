import { useEffect, useState } from "react";
import { Check, CheckSquare, ChevronLeft, ChevronRight, Download, Eye, History, Plus, Search, Square, Syringe, Trash2, Upload, Users, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePhases } from "@/contexts/PhasesContext";
import { soldiersService } from "@/services/Personnel/SoldiersService";
import { selectClass } from "./medical.shared";

const MedicalSerumTab = ({
  downloadSerumTemplate,
  serumFileRef,
  handleSerumImport,
  serumType,
  setSerumType,
  serumDate,
  setSerumDate,
  serumNotes,
  setSerumNotes,
  serumStarted,
  handleSerumSelectAll,
  phaseSoldiers,
  handleSerumDeselectAll,
  serumSelectedIds,
  serumUnitFilter,
  setSerumUnitFilter,
  units,
  serumSearchQuery,
  setSerumSearchQuery,
  filteredSerumSoldiers,
  handleSerumToggle,
  handleSerumSave,
  setSerumStarted,
  setSerumSelectedIds,
  serumRecords,
  setViewSerumId,
  confirm,
  deleteSerumRecord,
  toast,
  serumTypes,
  addSerumType,
  deleteSerumType,
}: any) => {
  const [showAddType, setShowAddType] = useState(false);
  const [newTypeName, setNewTypeName] = useState("");
  const [addingType, setAddingType] = useState(false);
  const [serumStatusFilter, setSerumStatusFilter] = useState<"not_taken" | "taken" | "all">("not_taken");
  const [apiSoldiers, setApiSoldiers] = useState<any[]>([]);
  const [apiMeta, setApiMeta] = useState<any | null>(null);
  const [apiLoading, setApiLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [apiPage, setApiPage] = useState(1);
  const { selectedPhaseId } = usePhases();

  useEffect(() => {
    if (serumType && !serumStarted) {
      setSerumStarted(true);
    }
    if (!serumType && serumStarted) {
      setSerumStarted(false);
      setSerumSelectedIds(new Set());
    }
  }, [serumStarted, serumType, setSerumSelectedIds, setSerumStarted]);

  useEffect(() => {
    if (!serumType || !selectedPhaseId) {
      setApiSoldiers([]);
      setApiError("");
      return;
    }

    let cancelled = false;

    const loadSoldiers = async () => {
      setApiLoading(true);
      setApiError("");
      try {
        const response = await soldiersService.getSoldiers({
          phaseId: selectedPhaseId,
          unitId: serumUnitFilter || undefined,
          search: serumSearchQuery || undefined,
          serumType,
          serumStatus: serumStatusFilter,
          limit: 500,
          page: apiPage,
          sortBy: "createdAt",
          sortOrder: "desc",
        });

        if (!cancelled) {
          setApiSoldiers(response.data);
          setApiMeta(response.meta);
        }
      } catch (error) {
        if (!cancelled) {
          setApiSoldiers([]);
          setApiMeta(null);
          setApiError(error instanceof Error ? error.message : "فشل تحميل الجنود");
        }
      } finally {
        if (!cancelled) {
          setApiLoading(false);
        }
      }
    };

    void loadSoldiers();

    return () => {
      cancelled = true;
    };
  }, [apiPage, selectedPhaseId, serumSearchQuery, serumStatusFilter, serumType, serumUnitFilter]);

  useEffect(() => {
    setApiPage(1);
  }, [selectedPhaseId, serumSearchQuery, serumStatusFilter, serumType, serumUnitFilter]);

  const displayedSoldiers = apiSoldiers;
  const displayedCount = displayedSoldiers.length;
  const currentPage = apiMeta?.page ?? apiPage;
  const totalPages = apiMeta?.totalPages ?? 1;
  const totalCount = apiMeta?.total ?? displayedCount;

  useEffect(() => {
    setSerumSelectedIds((prev: Set<string>) => {
      const next = new Set(
        [...prev].filter((id) => displayedSoldiers.some((soldier) => String(soldier.id) === String(id))),
      );
      return next.size === prev.size ? prev : next;
    });
  }, [displayedSoldiers, setSerumSelectedIds]);

  const handleSelectDisplayed = () => {
    setSerumSelectedIds(new Set(displayedSoldiers.map((soldier) => soldier.id)));
  };

  const handleAddType = async () => {
    if (!newTypeName.trim()) return;
    setAddingType(true);
    try {
      await addSerumType(newTypeName.trim());
      setNewTypeName("");
      setShowAddType(false);
      toast({ title: "تم إضافة نوع المصل بنجاح" });
    } catch (err: any) {
      toast({ title: "خطأ", description: err.message || "فشل إضافة نوع المصل", variant: "destructive" });
    } finally {
      setAddingType(false);
    }
  };

  const handleDeleteType = async (typeId: number, typeName: string) => {
    confirm({
      description: `هل أنت متأكد من حذف نوع المصل "${typeName}"؟`,
      onConfirm: async () => {
        try {
          await deleteSerumType(typeId);
          if (serumType === typeName) setSerumType("");
          toast({ title: "تم حذف نوع المصل" });
        } catch (err: any) {
          toast({ title: "خطأ", description: err.message || "فشل حذف نوع المصل", variant: "destructive" });
        }
      },
    });
  };

  return (
    <div className="space-y-4">
      <div className="bg-card border-2 border-purple-500/30 rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2 text-purple-500 text-sm font-bold"><Syringe className="w-4 h-4" /><span>تسجيل مصل جديد</span></div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" onClick={downloadSerumTemplate} className="text-xs h-8"><Download className="w-3.5 h-3.5 ml-1" />تحميل نموذج</Button>
            <Button size="sm" variant="outline" onClick={() => serumFileRef.current?.click()} className="text-xs h-8"><Upload className="w-3.5 h-3.5 ml-1" />رفع نموذج</Button>
            <input ref={serumFileRef} type="file" accept=".xlsx,.xls" className="hidden" onChange={handleSerumImport} />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr_2fr] gap-3">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <select value={serumType} onChange={(e) => setSerumType(e.target.value)} className={`${selectClass} flex-1`}>
                <option value="">نوع المصل *</option>
                {(serumTypes || []).map((type: any) => (
                  <option key={type.id} value={type.name}>{type.name}</option>
                ))}
              </select>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setShowAddType(!showAddType)}
                className="h-9 w-9 p-0 shrink-0 border-purple-500/30 hover:bg-purple-500/10"
                title="إضافة نوع مصل جديد"
              >
                <Plus className="w-4 h-4 text-purple-500" />
              </Button>
            </div>
            {showAddType && (
              <div className="flex items-center gap-2 p-2 bg-muted/30 rounded-xl border border-purple-500/20 animate-in fade-in slide-in-from-top-1">
                <Input
                  value={newTypeName}
                  onChange={(e) => setNewTypeName(e.target.value)}
                  placeholder="اسم نوع المصل الجديد..."
                  className="rounded-lg h-8 text-sm flex-1"
                  onKeyDown={(e) => e.key === "Enter" && handleAddType()}
                />
                <Button size="sm" onClick={handleAddType} disabled={!newTypeName.trim() || addingType} className="h-8 bg-purple-600 hover:bg-purple-700 text-xs px-3">
                  {addingType ? "..." : "إضافة"}
                </Button>
                <Button size="sm" variant="ghost" onClick={() => { setShowAddType(false); setNewTypeName(""); }} className="h-8 px-2">
                  <X className="w-3.5 h-3.5" />
                </Button>
              </div>
            )}
            {showAddType && serumTypes && serumTypes.length > 0 && (
              <div className="flex flex-wrap gap-1.5 p-2 bg-muted/20 rounded-xl border border-border">
                {serumTypes.map((type: any) => (
                  <span key={type.id} className="inline-flex items-center gap-1 px-2 py-1 bg-purple-500/10 border border-purple-500/20 rounded-lg text-xs text-foreground">
                    {type.name}
                    <button
                      onClick={() => handleDeleteType(type.id, type.name)}
                      className="text-muted-foreground hover:text-destructive transition-colors"
                      title="حذف"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
          <Input type="date" value={serumDate} onChange={(e) => setSerumDate(e.target.value)} className="rounded-xl" />
          <Input value={serumNotes} onChange={(e) => setSerumNotes(e.target.value)} placeholder="ملاحظات (اختياري)..." className="rounded-xl" />
        </div>
        {!serumType ? (
          <div className="rounded-2xl border border-dashed border-purple-500/30 bg-purple-500/5 px-4 py-6 text-center text-sm text-muted-foreground">
            اختر نوع المصل أولاً ثم حدد الجنود الذين أخذوه
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-2 bg-muted/50 rounded-xl p-1"><Button size="sm" variant="ghost" onClick={handleSelectDisplayed} className="text-xs h-8"><CheckSquare className="w-3.5 h-3.5 ml-1" />تحديد الكل</Button><Button size="sm" variant="ghost" onClick={handleSerumDeselectAll} className="text-xs h-8"><Square className="w-3.5 h-3.5 ml-1" />إلغاء الكل</Button></div>
              <div className="flex items-center gap-2 text-sm"><span className="text-emerald-500 font-bold">{serumSelectedIds.size}</span><span className="text-muted-foreground">أخذوا المصل</span><span className="text-destructive font-bold">{Math.max(0, displayedCount - serumSelectedIds.size)}</span><span className="text-muted-foreground">لم يأخذوا من المعروض</span></div>
              <select value={serumUnitFilter} onChange={(e) => setSerumUnitFilter(e.target.value)} className="h-8 rounded-lg border border-input bg-background px-3 text-xs"><option value="">الوحدات</option>{units.map((unit: any) => <option key={unit.id} value={unit.id}>{unit.name}</option>)}</select>
              <select value={serumStatusFilter} onChange={(e) => setSerumStatusFilter(e.target.value as "not_taken" | "taken" | "all")} className="h-8 rounded-lg border border-input bg-background px-3 text-xs">
                <option value="not_taken">لم يأخذوا</option>
                <option value="taken">أخذوا</option>
                <option value="all">الكل</option>
              </select>
              <div className="relative flex-1 min-w-[150px]"><Search className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" /><Input value={serumSearchQuery} onChange={(e) => setSerumSearchQuery(e.target.value)} placeholder="بحث بالاسم أو الرقم..." className="rounded-xl pr-8 h-8 text-xs" /></div>
            </div>
            <div className="text-xs text-muted-foreground px-1">
              {serumStatusFilter === "taken"
                ? <>يعرض فقط الجنود الذين أخذوا <span className="font-medium text-foreground">{serumType}</span></>
                : serumStatusFilter === "all"
                  ? <>يعرض كل الجنود بالنسبة إلى <span className="font-medium text-foreground">{serumType}</span></>
                  : <>يعرض فقط الجنود الذين لم يأخذوا <span className="font-medium text-foreground">{serumType}</span></>}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-1.5 max-h-[400px] overflow-y-auto border border-border rounded-xl p-2 bg-muted/10">
              {apiLoading && <div className="col-span-full py-8 text-center text-sm text-muted-foreground">جاري تحميل الجنود...</div>}
              {!apiLoading && apiError && <div className="col-span-full py-8 text-center text-sm text-destructive">{apiError}</div>}
              {!apiLoading && !apiError && displayedSoldiers.map((soldier: any) => {
                const isSelected = serumSelectedIds.has(soldier.id);
                return <button key={soldier.id} onClick={() => handleSerumToggle(soldier.id)} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all border ${isSelected ? "bg-emerald-500/10 border-emerald-500/30 text-foreground" : "bg-destructive/5 border-destructive/20 text-muted-foreground line-through"}`}>{isSelected ? <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> : <X className="w-3.5 h-3.5 text-destructive shrink-0" />}<span className="truncate font-medium">{soldier.name}</span><span className="text-[10px] mr-auto opacity-60">{soldier.militaryNumber}</span></button>;
              })}
              {!apiLoading && !apiError && displayedSoldiers.length === 0 && <div className="col-span-full py-8 text-center text-sm text-muted-foreground">لا يوجد جنود مطابقون للفلاتر الحالية</div>}
            </div>
            <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
              <span>صفحة {currentPage} من {totalPages} | إجمالي {totalCount} جندي</span>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="outline" className="h-8 px-3" disabled={currentPage <= 1 || apiLoading} onClick={() => setApiPage((prev: number) => Math.max(1, prev - 1))}>
                  <ChevronRight className="w-4 h-4 ml-1" />السابق
                </Button>
                <Button size="sm" variant="outline" className="h-8 px-3" disabled={!apiMeta?.hasNextPage || apiLoading} onClick={() => setApiPage((prev: number) => prev + 1)}>
                  التالي<ChevronLeft className="w-4 h-4 mr-1" />
                </Button>
              </div>
            </div>
            <div className="flex gap-2"><Button onClick={handleSerumSave} disabled={serumSelectedIds.size === 0} className="bg-purple-600 hover:bg-purple-700"><Check className="w-4 h-4 ml-1" />حفظ ({serumSelectedIds.size} جندي)</Button><Button variant="outline" onClick={() => { setSerumStarted(false); setSerumSelectedIds(new Set()); }}>إلغاء</Button></div>
          </div>
        )}
      </div>
      <h4 className="text-sm font-bold text-foreground flex items-center gap-2 pt-2"><History className="w-4 h-4 text-primary" />سجلات الأمصال السابقة</h4>
      {serumRecords.length === 0 ? <p className="text-center text-muted-foreground py-8">لا توجد سجلات أمصال</p> : <div className="space-y-2">{serumRecords.sort((left: any, right: any) => new Date(right.date).getTime() - new Date(left.date).getTime()).map((record: any) => <div key={record.id} className="bg-card border border-border rounded-2xl p-4 flex items-center gap-4 hover:bg-muted/20 transition-colors"><div className="bg-purple-500/10 text-purple-500 p-2 rounded-xl"><Syringe className="w-5 h-5" /></div><div className="flex-1 min-w-0"><div className="flex items-center gap-2 flex-wrap"><span className="font-bold text-foreground">{record.serumType}</span><span className="text-xs text-muted-foreground">{record.date}</span><span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">{record.soldierIds.length} جندي</span>{record.notes && <span className="text-xs text-muted-foreground truncate">📝 {record.notes}</span>}</div></div><div className="flex items-center gap-1"><Button size="sm" variant="ghost" onClick={() => setViewSerumId(record.id)}><Eye className="w-4 h-4" /></Button><Button size="sm" variant="ghost" onClick={() => confirm({ description: "هل أنت متأكد من حذف سجل الأمصال؟", onConfirm: async () => { await deleteSerumRecord(record.id); toast({ title: "تم الحذف" }); } })}><Trash2 className="w-4 h-4 text-destructive" /></Button></div></div>)}</div>}
    </div>
  );
};

export default MedicalSerumTab;
