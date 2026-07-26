import { useEffect, useState } from "react";
import { Check, CheckSquare, ChevronLeft, ChevronRight, Download, Droplets, Eye, History, Search, Square, Trash2, Upload, Users, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePhases } from "@/contexts/PhasesContext";
import { soldiersService } from "@/services/Personnel/SoldiersService";

const MedicalBloodTab = ({
  downloadBloodTemplate,
  bloodFileRef,
  handleBloodImport,
  bloodDate,
  setBloodDate,
  bloodNotes,
  setBloodNotes,
  bloodStarted,
  handleBloodSelectAll,
  phaseSoldiers,
  handleBloodDeselectAll,
  bloodSelectedIds,
  bloodUnitFilter,
  setBloodUnitFilter,
  units,
  bloodSearchQuery,
  setBloodSearchQuery,
  filteredBloodSoldiers,
  handleBloodToggle,
  handleBloodSave,
  setBloodStarted,
  setBloodSelectedIds,
  bloodDonations,
  setViewBloodId,
  confirm,
  deleteBloodDonation,
  toast,
}: any) => {
  const [bloodStatusFilter, setBloodStatusFilter] = useState<"not_donated" | "donated" | "all">("not_donated");
  const [apiSoldiers, setApiSoldiers] = useState<any[]>([]);
  const [apiMeta, setApiMeta] = useState<any | null>(null);
  const [apiLoading, setApiLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [apiPage, setApiPage] = useState(1);
  const { selectedPhaseId } = usePhases();

  useEffect(() => {
    if (!bloodStarted) {
      return;
    }

    let cancelled = false;

    const loadSoldiers = async () => {
      setApiLoading(true);
      setApiError("");
      try {
        const response = await soldiersService.getSoldiers({
          phaseId: selectedPhaseId || undefined,
          unitId: bloodUnitFilter || undefined,
          search: bloodSearchQuery || undefined,
          bloodDonationStatus: bloodStatusFilter,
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
  }, [apiPage, bloodSearchQuery, bloodStarted, bloodStatusFilter, bloodUnitFilter, selectedPhaseId]);

  useEffect(() => {
    setApiPage(1);
  }, [bloodSearchQuery, bloodStatusFilter, bloodUnitFilter, selectedPhaseId]);

  const displayedSoldiers = apiSoldiers;
  const displayedCount = displayedSoldiers.length;
  const currentPage = apiMeta?.page ?? apiPage;
  const totalPages = apiMeta?.totalPages ?? 1;
  const totalCount = apiMeta?.total ?? displayedCount;

  useEffect(() => {
    setBloodSelectedIds((prev: Set<string>) => {
      const next = new Set(
        [...prev].filter((id) => displayedSoldiers.some((soldier) => String(soldier.id) === String(id))),
      );
      return next.size === prev.size ? prev : next;
    });
  }, [displayedSoldiers, setBloodSelectedIds]);

  const handleSelectDisplayed = () => {
    setBloodSelectedIds(new Set(displayedSoldiers.map((soldier) => soldier.id)));
  };

  return (
    <div className="space-y-4">
      <div className="bg-card border-2 border-red-500/30 rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2 text-red-500 text-sm font-bold"><Droplets className="w-4 h-4" /><span>تسجيل تبرع بالدم جديد</span></div>
          <div className="flex items-center gap-2"><Button size="sm" variant="outline" onClick={downloadBloodTemplate} className="text-xs h-8"><Download className="w-3.5 h-3.5 ml-1" />تحميل نموذج</Button><Button size="sm" variant="outline" onClick={() => bloodFileRef.current?.click()} className="text-xs h-8"><Upload className="w-3.5 h-3.5 ml-1" />رفع نموذج</Button><input ref={bloodFileRef} type="file" accept=".xlsx,.xls" className="hidden" onChange={handleBloodImport} /></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-[1fr_2fr] gap-3"><Input type="date" value={bloodDate} onChange={(e) => setBloodDate(e.target.value)} className="rounded-xl" /><Input value={bloodNotes} onChange={(e) => setBloodNotes(e.target.value)} placeholder="ملاحظات (اختياري)..." className="rounded-xl" /></div>
        {!bloodStarted ? (
          <Button onClick={handleBloodSelectAll} className="bg-red-600 hover:bg-red-700"><Users className="w-4 h-4 ml-2" />تحديد الكل ({phaseSoldiers.length} جندي) - ثم شيّل اللي متبرعش</Button>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-2 bg-muted/50 rounded-xl p-1"><Button size="sm" variant="ghost" onClick={handleSelectDisplayed} className="text-xs h-8"><CheckSquare className="w-3.5 h-3.5 ml-1" />تحديد الكل</Button><Button size="sm" variant="ghost" onClick={handleBloodDeselectAll} className="text-xs h-8"><Square className="w-3.5 h-3.5 ml-1" />إلغاء الكل</Button></div>
              <div className="flex items-center gap-2 text-sm"><span className="text-emerald-500 font-bold">{bloodSelectedIds.size}</span><span className="text-muted-foreground">تبرعوا</span><span className="text-destructive font-bold">{Math.max(0, displayedCount - bloodSelectedIds.size)}</span><span className="text-muted-foreground">لم يتبرعوا من المعروض</span></div>
              <select value={bloodUnitFilter} onChange={(e) => setBloodUnitFilter(e.target.value)} className="h-8 rounded-lg border border-input bg-background px-3 text-xs"><option value="">الوحدات</option>{units.map((unit: any) => <option key={unit.id} value={unit.id}>{unit.name}</option>)}</select>
              <select value={bloodStatusFilter} onChange={(e) => setBloodStatusFilter(e.target.value as "not_donated" | "donated" | "all")} className="h-8 rounded-lg border border-input bg-background px-3 text-xs"><option value="not_donated">لم يتبرعوا</option><option value="donated">تبرعوا</option><option value="all">الكل</option></select>
              <div className="relative flex-1 min-w-[150px]"><Search className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" /><Input value={bloodSearchQuery} onChange={(e) => setBloodSearchQuery(e.target.value)} placeholder="بحث بالاسم أو الرقم..." className="rounded-xl pr-8 h-8 text-xs" /></div>
            </div>
            <div className="text-xs text-muted-foreground px-1">{bloodStatusFilter === "donated" ? <>يعرض فقط الجنود الذين تبرعوا بالدم</> : bloodStatusFilter === "all" ? <>يعرض كل الجنود بالنسبة إلى التبرع بالدم</> : <>يعرض فقط الجنود الذين لم يتبرعوا بالدم</>}</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-1.5 max-h-[400px] overflow-y-auto border border-border rounded-xl p-2 bg-muted/10">{apiLoading && <div className="col-span-full py-8 text-center text-sm text-muted-foreground">جاري تحميل الجنود...</div>}{!apiLoading && apiError && <div className="col-span-full py-8 text-center text-sm text-destructive">{apiError}</div>}{!apiLoading && !apiError && displayedSoldiers.map((soldier: any) => { const isSelected = bloodSelectedIds.has(soldier.id); return <button key={soldier.id} onClick={() => handleBloodToggle(soldier.id)} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all border ${isSelected ? "bg-emerald-500/10 border-emerald-500/30 text-foreground" : "bg-destructive/5 border-destructive/20 text-muted-foreground line-through"}`}>{isSelected ? <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> : <X className="w-3.5 h-3.5 text-destructive shrink-0" />}<span className="truncate font-medium">{soldier.name}</span><span className="text-[10px] mr-auto opacity-60">{soldier.militaryNumber}</span></button>; })}{!apiLoading && !apiError && displayedSoldiers.length === 0 && <div className="col-span-full py-8 text-center text-sm text-muted-foreground">لا يوجد جنود مطابقون للفلاتر الحالية</div>}</div>
            <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground"><span>صفحة {currentPage} من {totalPages} | إجمالي {totalCount} جندي</span><div className="flex items-center gap-2"><Button size="sm" variant="outline" className="h-8 px-3" disabled={currentPage <= 1 || apiLoading} onClick={() => setApiPage((prev: number) => Math.max(1, prev - 1))}><ChevronRight className="w-4 h-4 ml-1" />السابق</Button><Button size="sm" variant="outline" className="h-8 px-3" disabled={!apiMeta?.hasNextPage || apiLoading} onClick={() => setApiPage((prev: number) => prev + 1)}>التالي<ChevronLeft className="w-4 h-4 mr-1" /></Button></div></div>
            <div className="flex gap-2"><Button onClick={handleBloodSave} disabled={bloodSelectedIds.size === 0} className="bg-red-600 hover:bg-red-700"><Check className="w-4 h-4 ml-1" />حفظ ({bloodSelectedIds.size} جندي)</Button><Button variant="outline" onClick={() => { setBloodStarted(false); setBloodSelectedIds(new Set()); }}>إلغاء</Button></div>
          </div>
        )}
      </div>
      <h4 className="text-sm font-bold text-foreground flex items-center gap-2 pt-2"><History className="w-4 h-4 text-primary" />سجلات التبرع بالدم السابقة</h4>
      {bloodDonations.length === 0 ? <p className="text-center text-muted-foreground py-8">لا توجد سجلات تبرع بالدم</p> : <div className="space-y-2">{bloodDonations.sort((left: any, right: any) => new Date(right.date).getTime() - new Date(left.date).getTime()).map((record: any) => <div key={record.id} className="bg-card border border-border rounded-2xl p-4 flex items-center gap-4 hover:bg-muted/20 transition-colors"><div className="bg-red-500/10 text-red-500 p-2 rounded-xl"><Droplets className="w-5 h-5" /></div><div className="flex-1 min-w-0"><div className="flex items-center gap-2 flex-wrap"><span className="font-bold text-foreground">تبرع بالدم</span><span className="text-xs text-muted-foreground">{record.date}</span><span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">{record.soldierIds.length} جندي</span>{record.notes && <span className="text-xs text-muted-foreground truncate">📝 {record.notes}</span>}</div></div><div className="flex items-center gap-1"><Button size="sm" variant="ghost" onClick={() => setViewBloodId(record.id)}><Eye className="w-4 h-4" /></Button><Button size="sm" variant="ghost" onClick={() => confirm({ description: "هل أنت متأكد من حذف سجل التبرع؟", onConfirm: async () => { await deleteBloodDonation(record.id); toast({ title: "تم الحذف" }); } })}><Trash2 className="w-4 h-4 text-destructive" /></Button></div></div>)}</div>}
    </div>
  );
};

export default MedicalBloodTab;
