import { Activity, Check, ChevronLeft, ChevronRight, Download, Eye, History, Plus, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const getVisitSpecialty = (visit: any) => visit.diagnosis?.includes(" | ") ? visit.diagnosis.split(" | ")[0] : visit.diagnosis || "-";
const getVisitHospital = (visit: any) => visit.hospital || (visit.diagnosis?.includes(" | ") ? visit.diagnosis.split(" | ")[1] : "");
const getReferralResult = (visit: any) => visit.resultTreatment || "";

const MedicalExternalTab = ({ searchQuery, setSearchQuery, setPage, setExtDialogOpen, exportVisits, extVisits, extAllVisits, extFilter, setExtFilter, pagedList, setHistorySoldierId, getSoldierName, extVisitCounts, getSoldierMilNum, getUnitName, setExtReturnVisitId, setExtReturnResult, setExtReturnNotes, setExtReturnProcedure, setExtReturnHospital, setExtReturnSpecialty, setViewVisit, confirm, deleteVisit, toast, safePage, totalPages, pageSize, setPageSize }: any) => {
  const countSource = extAllVisits || extVisits;
  const pendingCount = countSource.filter((visit: any) => !getReferralResult(visit)).length;
  const returnedCount = countSource.filter((visit: any) => !!getReferralResult(visit)).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input value={searchQuery} onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }} placeholder="بحث..." className="rounded-xl pr-9" />
        </div>
        <Button size="sm" onClick={() => setExtDialogOpen(true)} className="h-9 text-xs gap-1 bg-emerald-600 hover:bg-emerald-700">
          <Plus className="w-3.5 h-3.5" /> <Activity className="w-3.5 h-3.5" /> جدولة كشف
        </Button>
        <Button size="sm" variant="outline" className="h-9 text-xs gap-1" onClick={() => exportVisits(extVisits, "كشوفات_خارجية")}>
          <Download className="w-3.5 h-3.5" /> تصدير Excel
        </Button>
        <div className="flex items-center gap-1 bg-muted/50 rounded-xl p-1">
          {([ ["pending", "مُجدول", pendingCount], ["returned", "تم الكشف", returnedCount], ["all", "الكل", countSource.length] ] as const).map(([key, label, count]) => (
            <button key={key} onClick={() => { setExtFilter(key); setPage(1); }} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${extFilter === key ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
              {label}<span className="mr-1 text-[10px]">({count})</span>
            </button>
          ))}
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-right p-3 font-medium text-muted-foreground">الجندي</th>
                <th className="text-right p-3 font-medium text-muted-foreground">الرقم</th>
                <th className="text-right p-3 font-medium text-muted-foreground">الوحدة</th>
                <th className="text-right p-3 font-medium text-muted-foreground">العيادة</th>
                <th className="text-right p-3 font-medium text-muted-foreground">المستشفى</th>
                <th className="text-right p-3 font-medium text-muted-foreground">التاريخ</th>
                <th className="text-right p-3 font-medium text-muted-foreground">النتيجة</th>
                <th className="text-right p-3 font-medium text-muted-foreground">الإجراء المتخذ</th>
                <th className="text-right p-3 font-medium text-muted-foreground w-28">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {(pagedList as any[]).map((visit) => (
                <tr key={visit.id} className={`border-b border-border/50 hover:bg-muted/20 ${!getReferralResult(visit) ? "bg-amber-500/5" : ""}`}>
                  <td className="p-2.5 font-medium">
                    <button onClick={() => setHistorySoldierId(visit.soldierId)} className="hover:text-primary hover:underline transition-colors flex items-center gap-1 text-sm">
                      {getSoldierName(visit.soldierId)}
                      <History className="w-3 h-3 opacity-40" />
                      {(extVisitCounts.get(visit.soldierId) || 0) > 1 && <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-primary/15 text-primary border border-primary/20 font-bold">+{(extVisitCounts.get(visit.soldierId) || 0) - 1}</span>}
                    </button>
                  </td>
                  <td className="p-2.5 text-muted-foreground text-xs">{getSoldierMilNum(visit.soldierId)}</td>
                  <td className="p-2.5 text-xs">{getUnitName(visit.soldierId)}</td>
                  <td className="p-2.5 text-xs font-medium">{getVisitSpecialty(visit)}</td>
                  <td className="p-2.5 text-xs font-medium">{getVisitHospital(visit) || "-"}</td>
                  <td className="p-2.5 text-xs">{visit.referralDate || visit.date}</td>
                  <td className="p-2.5 text-xs">{getReferralResult(visit) || <span className="text-amber-600">بانتظار النتيجة</span>}</td>
                  <td className="p-2.5 text-xs max-w-[160px] truncate">{visit.resultProcedure || "-"}</td>
                  <td className="p-2.5">
                    <div className="flex items-center gap-1">
                      {!getReferralResult(visit) && (
                        <Button size="sm" variant="outline" className="h-7 px-2 text-[11px]" onClick={() => { setExtReturnVisitId(visit.id); setExtReturnResult(""); setExtReturnNotes(visit.externalNotes || visit.resultNotes || ""); setExtReturnProcedure(visit.resultProcedure || ""); setExtReturnHospital(getVisitHospital(visit) || ""); setExtReturnSpecialty(getVisitSpecialty(visit) === "-" ? "" : getVisitSpecialty(visit)); }}>
                          <Check className="w-3 h-3 ml-1" /> نتيجة
                        </Button>
                      )}
                      <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => setViewVisit({ ...visit, editClinic: "خارجية" })}><Eye className="w-3.5 h-3.5" /></Button>
                      <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => confirm({ description: "هل أنت متأكد من حذف هذا الكشف؟", onConfirm: async () => { await deleteVisit(visit.id); toast({ title: "تم الحذف" }); } })}><Trash2 className="w-3.5 h-3.5 text-destructive" /></Button>
                    </div>
                  </td>
                </tr>
              ))}
              {(pagedList as any[]).length === 0 && <tr><td colSpan={9} className="p-8 text-center text-muted-foreground">لا توجد كشوفات</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between px-4 py-2 border-t border-border">
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">صفحة {safePage} من {totalPages}</span>
            <select value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }} className="h-7 rounded-lg border border-input bg-background px-2 text-xs">
              {[10].map((count) => <option key={count} value={count}>{count} صف</option>)}
            </select>
          </div>
          {totalPages > 1 && (
            <div className="flex items-center gap-1">
              <Button size="sm" variant="outline" className="h-8 w-8 p-0" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}><ChevronRight className="w-4 h-4" /></Button>
              {Array.from({ length: Math.min(totalPages, 5) }, (_, index) => {
                const start = Math.max(1, Math.min(safePage - 2, totalPages - 4));
                const nextPage = start + index;
                if (nextPage > totalPages) return null;
                return <Button key={nextPage} size="sm" variant={nextPage === safePage ? "default" : "outline"} className="h-8 w-8 p-0 text-xs" onClick={() => setPage(nextPage)}>{nextPage}</Button>;
              })}
              <Button size="sm" variant="outline" className="h-8 w-8 p-0" disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)}><ChevronLeft className="w-4 h-4" /></Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MedicalExternalTab;
