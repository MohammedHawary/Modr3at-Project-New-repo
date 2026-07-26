import {
  ChevronLeft,
  ChevronRight,
  Download,
  FileSpreadsheet,
  History,
  Plus,
  Search,
  Stethoscope,
  Trash2,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const MedicalInternalTab = ({
  searchQuery,
  setSearchQuery,
  setPage,
  setQuickDialogOpen,
  exportVisits,
  clinicVisits,
  downloadVisitTemplate,
  visitFileRef,
  handleVisitImport,
  pagedList,
  setHistorySoldierId,
  getSoldierName,
  clinicVisitCounts,
  getSoldierMilNum,
  getUnitName,
  confirm,
  deleteVisit,
  toast,
  safePage,
  totalPages,
  pageSize,
  setPageSize,
}: any) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(event) => {
              setSearchQuery(event.target.value);
              setPage(1);
            }}
            placeholder="بحث في الكشوفات..."
            className="rounded-xl pr-9"
          />
        </div>
        <Button size="sm" onClick={() => setQuickDialogOpen(true)} className="h-9 text-xs gap-1">
          <Plus className="w-3.5 h-3.5" />
          <Stethoscope className="w-3.5 h-3.5" />
          تسجيل كشف
        </Button>
        <Button
          size="sm"
          variant="outline"
          className="h-9 text-xs gap-1"
          onClick={() => exportVisits(clinicVisits, "كشوفات_داخلية")}
        >
          <Download className="w-3.5 h-3.5" />
          تصدير Excel
        </Button>
        <Button size="sm" variant="outline" className="h-9 text-xs gap-1" onClick={downloadVisitTemplate}>
          <FileSpreadsheet className="w-3.5 h-3.5" />
          تحميل نموذج
        </Button>
        <Button
          size="sm"
          variant="outline"
          className="h-9 text-xs gap-1"
          onClick={() => visitFileRef.current?.click()}
        >
          <Upload className="w-3.5 h-3.5" />
          رفع Excel
        </Button>
        <input ref={visitFileRef} type="file" accept=".xlsx,.xls" className="hidden" onChange={handleVisitImport} />
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-right p-3 font-medium text-muted-foreground">الجندي</th>
                <th className="text-right p-3 font-medium text-muted-foreground">الرقم</th>
                <th className="text-right p-3 font-medium text-muted-foreground">الوحدة</th>
                <th className="text-right p-3 font-medium text-muted-foreground">التاريخ</th>
                <th className="text-right p-3 font-medium text-muted-foreground">العيادة</th>
                <th className="text-right p-3 font-medium text-muted-foreground">النتيجة</th>
                <th className="text-right p-3 font-medium text-muted-foreground">الإجراء المتخذ</th>
                <th className="text-right p-3 font-medium text-muted-foreground">ملاحظات</th>
                <th className="text-right p-3 font-medium text-muted-foreground w-12" />
              </tr>
            </thead>
            <tbody>
              {(pagedList as any[]).map((visit) => (
                <tr key={visit.id} className="border-b border-border/50 hover:bg-muted/20">
                  <td className="p-2.5 font-medium">
                    <button
                      onClick={() => setHistorySoldierId(visit.soldierId)}
                      className="hover:text-primary hover:underline transition-colors flex items-center gap-1 text-sm"
                    >
                      {getSoldierName(visit.soldierId)}
                      <History className="w-3 h-3 opacity-40" />
                      {(clinicVisitCounts.get(visit.soldierId) || 0) > 1 && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-primary/15 text-primary border border-primary/20 font-bold">
                          +{(clinicVisitCounts.get(visit.soldierId) || 0) - 1}
                        </span>
                      )}
                    </button>
                  </td>
                  <td className="p-2.5 text-muted-foreground text-xs">{getSoldierMilNum(visit.soldierId)}</td>
                  <td className="p-2.5 text-xs">{getUnitName(visit.soldierId)}</td>
                  <td className="p-2.5 text-xs">{visit.date}</td>
                  <td className="p-2.5 text-xs">{visit.diagnosis}</td>
                  <td className="p-2.5 text-xs">{visit.treatment || "—"}</td>
                  <td className="p-2.5 text-xs max-w-[150px] truncate">{visit.procedure || "—"}</td>
                  <td className="p-2.5 text-xs max-w-[150px] truncate">{visit.notes || "—"}</td>
                  <td className="p-2.5">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-7 w-7 p-0"
                      onClick={() =>
                        confirm({
                          description: "هل أنت متأكد من حذف هذه الزيارة؟",
                          onConfirm: async () => {
                            await deleteVisit(visit.id);
                            toast({ title: "تم الحذف" });
                          },
                        })
                      }
                    >
                      <Trash2 className="w-3.5 h-3.5 text-destructive" />
                    </Button>
                  </td>
                </tr>
              ))}
              {clinicVisits.length === 0 && (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-muted-foreground">
                    لا توجد كشوفات
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between px-4 py-2 border-t border-border">
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">
              صفحة {safePage} من {totalPages}
            </span>
            <select
              value={pageSize}
              onChange={(event) => {
                setPageSize(Number(event.target.value));
                setPage(1);
              }}
              className="h-7 rounded-lg border border-input bg-background px-2 text-xs"
            >
              {[10].map((count) => (
                <option key={count} value={count}>
                  {count} صف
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
                disabled={safePage <= 1}
                onClick={() => setPage(safePage - 1)}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
              {Array.from({ length: Math.min(totalPages, 5) }, (_, index) => {
                const start = Math.max(1, Math.min(safePage - 2, totalPages - 4));
                const nextPage = start + index;
                if (nextPage > totalPages) return null;
                return (
                  <Button
                    key={nextPage}
                    size="sm"
                    variant={nextPage === safePage ? "default" : "outline"}
                    className="h-8 w-8 p-0 text-xs"
                    onClick={() => setPage(nextPage)}
                  >
                    {nextPage}
                  </Button>
                );
              })}
              <Button
                size="sm"
                variant="outline"
                className="h-8 w-8 p-0"
                disabled={safePage >= totalPages}
                onClick={() => setPage(safePage + 1)}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MedicalInternalTab;
