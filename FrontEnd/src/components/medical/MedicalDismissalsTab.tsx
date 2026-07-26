import { CalendarDays, ChevronLeft, ChevronRight, ClipboardList, Clock, Download, FileSpreadsheet, History, Plus, Search, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const MedicalDismissalsTab = ({ searchQuery, setSearchQuery, setPage, setDismissalForm, setDismissalSoldierSearch, setShowAddDismissal, exportDismissals, filteredDismissals, downloadDismissalTemplate, dismissalFileRef, handleDismissalImport, dismissals, dismissalFilter, setDismissalFilter, committeeCounts, pagedList, setHistorySoldierId, getSoldierName, getSoldierMilNum, getUnitName, setDismissalResultId, setDismissalResultValue, setDismissalResultNotes, setCommitteeResultVisitId, setCommitteeResultValue, setCommitteeResultNotes, confirm, deleteDismissal, clearCommitteeReferral, toast, safePage, totalPages, pageSize, setPageSize }: any) => {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[260px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input value={searchQuery} onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }} placeholder="بحث بالاسم أو الرقم العسكري أو السبب..." className="rounded-xl pl-9" />
        </div>
        <Button size="sm" className="h-9 text-xs gap-1 bg-cyan-500 text-slate-950 hover:bg-cyan-400" onClick={() => { setDismissalForm({ soldierId: "", scheduledDate: "", reason: "", notes: "" }); setDismissalSoldierSearch(""); setShowAddDismissal(true); }}>
          <Plus className="w-3.5 h-3.5" /> <ClipboardList className="w-3.5 h-3.5" /> تحديد موعد لجنة
        </Button>
        <Button size="sm" variant="outline" className="h-9 text-xs gap-1" onClick={() => exportDismissals(filteredDismissals, "لجان_الرفت")}><Download className="w-3.5 h-3.5" /> تصدير Excel</Button>
        <Button size="sm" variant="outline" className="h-9 text-xs gap-1" onClick={downloadDismissalTemplate}><FileSpreadsheet className="w-3.5 h-3.5" /> نموذج</Button>
        <Button size="sm" variant="outline" className="h-9 text-xs gap-1" onClick={() => dismissalFileRef.current?.click()}><Upload className="w-3.5 h-3.5" /> رفع Excel</Button>
        <input ref={dismissalFileRef} type="file" accept=".xlsx,.xls" className="hidden" onChange={handleDismissalImport} />
      </div>

      <div className="flex items-center justify-end gap-2">
        {([ ["pending", "مُجدول"], ["done", "تم البت"], ["all", "الكل"] ] as const).map(([key, label]) => {
          const count = committeeCounts?.[key] ?? (key === dismissalFilter ? dismissals.length : 0);
          return <button key={key} onClick={() => { setDismissalFilter(key); setPage(1); }} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${dismissalFilter === key ? "bg-cyan-500 text-slate-950" : "bg-muted text-muted-foreground hover:bg-accent"}`}>{label} ({count})</button>;
        })}
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-right p-3 font-medium text-muted-foreground">الجندي</th>
                <th className="text-right p-3 font-medium text-muted-foreground">الرقم العسكري</th>
                <th className="text-right p-3 font-medium text-muted-foreground">الوحدة</th>
                <th className="text-right p-3 font-medium text-muted-foreground">موعد اللجنة</th>
                <th className="text-right p-3 font-medium text-muted-foreground">السبب</th>
                <th className="text-right p-3 font-medium text-muted-foreground">النتيجة</th>
                <th className="text-right p-3 font-medium text-muted-foreground">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {(pagedList as any[]).map((dismissal) => {
                const isReferralVisit = dismissal.source === "visit";
                const isPast = new Date(dismissal.scheduledDate) <= new Date();
                const statusBadge = isReferralVisit && !dismissal.result
                  ? <span className="px-2 py-0.5 rounded-full text-xs bg-amber-500/10 text-amber-500 border border-amber-500/20">بانتظار النتيجة</span>
                  : isReferralVisit && dismissal.result
                    ? dismissal.result === "غير لائق"
                      ? <span className="px-2 py-0.5 rounded-full text-xs bg-destructive/10 text-destructive border border-destructive/20">غير لائق (رفت)</span>
                      : <span className="px-2 py-0.5 rounded-full text-xs bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">{dismissal.result}</span>
                  : !dismissal.result || dismissal.result === "pending"
                  ? isPast
                    ? <span className="px-2 py-0.5 rounded-full text-xs bg-amber-500/10 text-amber-500 border border-amber-500/20">بانتظار النتيجة</span>
                    : <span className="px-2 py-0.5 rounded-full text-xs bg-muted text-muted-foreground border border-border"><Clock className="w-3 h-3 inline ml-1" />لم يحن الموعد</span>
                  : dismissal.result === "غير لائق"
                    ? <span className="px-2 py-0.5 rounded-full text-xs bg-destructive/10 text-destructive border border-destructive/20">غير لائق (رفت)</span>
                    : dismissal.result === "لائق"
                      ? <span className="px-2 py-0.5 rounded-full text-xs bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">لائق</span>
                      : <span className="px-2 py-0.5 rounded-full text-xs bg-muted text-foreground border border-border">{dismissal.result}</span>;

                return (
                  <tr key={`${dismissal.source || "dismissal"}-${dismissal.id}`} className={`border-b border-border/50 hover:bg-muted/20 ${isPast && !isReferralVisit && (!dismissal.result || dismissal.result === "pending") ? "bg-amber-500/5" : ""}`}>
                    <td className="p-3 font-medium"><button onClick={() => setHistorySoldierId(dismissal.soldierId)} className="hover:text-primary hover:underline transition-colors flex items-center gap-1">{getSoldierName(dismissal.soldierId)}<History className="w-3 h-3 opacity-40" /></button></td>
                    <td className="p-3 text-muted-foreground text-xs">{getSoldierMilNum(dismissal.soldierId)}</td>
                    <td className="p-3 text-xs">{getUnitName(dismissal.soldierId)}</td>
                    <td className="p-3 text-xs">{dismissal.scheduledDate}</td>
                    <td className="p-3 text-xs">{dismissal.reason}</td>
                    <td className="p-3 text-xs">{statusBadge}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-1">
                        {isReferralVisit ? (
                          <>
                            <Button size="sm" variant="outline" className="h-7 px-2 text-[11px] gap-1" onClick={() => { setCommitteeResultVisitId(dismissal.originalVisit.id); setCommitteeResultValue(dismissal.result || "غير لائق"); setCommitteeResultNotes(dismissal.notes || ""); }}><ClipboardList className="w-3 h-3" /> نتيجة</Button>
                            <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => confirm({ description: "هل تريد حذف تحويل الجندي إلى اللجنة؟", onConfirm: () => clearCommitteeReferral(dismissal.originalVisit) })}><Trash2 className="w-3.5 h-3.5 text-destructive" /></Button>
                          </>
                        ) : (
                          <>
                            <Button size="sm" variant="outline" className="h-7 px-2 text-[11px] gap-1" onClick={() => { setDismissalResultId(dismissal.id); setDismissalResultValue(dismissal.result || "غير لائق"); setDismissalResultNotes(dismissal.notes || ""); }}><CalendarDays className="w-3 h-3" /> نتيجة</Button>
                            <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => confirm({ description: "هل أنت متأكد من حذف موعد اللجنة؟", onConfirm: async () => { await deleteDismissal(dismissal.id); toast({ title: "تم الحذف" }); } })}><Trash2 className="w-3.5 h-3.5 text-destructive" /></Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {(pagedList as any[]).length === 0 && <tr><td colSpan={7} className="p-8 text-center text-muted-foreground">لا توجد مواعيد لجنة</td></tr>}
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
          {totalPages > 1 && <div className="flex items-center gap-1"><Button size="sm" variant="outline" className="h-8 w-8 p-0" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}><ChevronRight className="w-4 h-4" /></Button>{Array.from({ length: Math.min(totalPages, 5) }, (_, index) => { const start = Math.max(1, Math.min(safePage - 2, totalPages - 4)); const nextPage = start + index; if (nextPage > totalPages) return null; return <Button key={nextPage} size="sm" variant={nextPage === safePage ? "default" : "outline"} className="h-8 w-8 p-0 text-xs" onClick={() => setPage(nextPage)}>{nextPage}</Button>; })}<Button size="sm" variant="outline" className="h-8 w-8 p-0" disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)}><ChevronLeft className="w-4 h-4" /></Button></div>}
        </div>
      </div>
    </div>
  );
};

export default MedicalDismissalsTab;
