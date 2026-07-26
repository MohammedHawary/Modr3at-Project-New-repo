import type { RefObject } from "react";
import { AlertTriangle, ChevronLeft, ChevronRight, Download, Eye, FileSpreadsheet, Plus, Search, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type {
  FitnessSoldierSummaryMeta,
  FitnessSoldierSummaryRow,
  FitnessSoldierSummaryStats,
} from "@/services/Fitness/FitnessSoldersService";
import { FITNESS_MAIN_UNITS, selectClass, type FitnessTestedStatusFilter } from "./fitness.shared";

interface FitnessSoldiersTabProps {
  rows: FitnessSoldierSummaryRow[];
  meta: FitnessSoldierSummaryMeta;
  summaryStats: FitnessSoldierSummaryStats;
  summaryLoading: boolean;
  summaryError: string | null;
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  filterUnit: string;
  setFilterUnit: (value: string) => void;
  filterLevel: string;
  setFilterLevel: (value: string) => void;
  filterTestedStatus: FitnessTestedStatusFilter;
  setFilterTestedStatus: (value: FitnessTestedStatusFilter) => void;
  filterMinPct: string;
  setFilterMinPct: (value: string) => void;
  filterMaxPct: string;
  setFilterMaxPct: (value: string) => void;
  pageSize: number;
  setPageSize: (value: number) => void;
  setPage: (value: number | ((current: number) => number)) => void;
  fileInputRef: RefObject<HTMLInputElement>;
  handleFitnessImport: (event: React.ChangeEvent<HTMLInputElement>) => void;
  downloadFitnessTemplate: () => void;
  exportFitnessToExcel: () => void;
  importResult: {
    created: number;
    updated: number;
    ignored: number;
    errors: Array<{
      rowNumber: number;
      registryNumber: string;
      error: string;
    }>;
  } | null;
  downloadImportErrors: () => void;
  clearImportResult: () => void;
  setShowAddTest: (value: boolean) => void;
  setDetailSoldierId: (value: string | null) => void;
  setTestSoldierId: (value: string) => void;
  setTestSoldierSearch: (value: string) => void;
}

const FitnessSoldiersTab = ({
  rows,
  meta,
  summaryStats,
  summaryLoading,
  summaryError,
  searchQuery,
  setSearchQuery,
  filterUnit,
  setFilterUnit,
  filterLevel,
  setFilterLevel,
  filterTestedStatus,
  setFilterTestedStatus,
  filterMinPct,
  setFilterMinPct,
  filterMaxPct,
  setFilterMaxPct,
  pageSize,
  setPageSize,
  setPage,
  fileInputRef,
  handleFitnessImport,
  downloadFitnessTemplate,
  exportFitnessToExcel,
  importResult,
  downloadImportErrors,
  clearImportResult,
  setShowAddTest,
  setDetailSoldierId,
  setTestSoldierId,
  setTestSoldierSearch,
}: FitnessSoldiersTabProps) => {
  const resetFilters = () => {
    setFilterUnit("");
    setFilterLevel("");
    setFilterTestedStatus("");
    setFilterMinPct("");
    setFilterMaxPct("");
    setPage(1);
  };

  return (
    <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-end gap-2">
          <input
            type="file"
            ref={fileInputRef}
            accept=".xlsx,.xls"
            className="hidden"
            onChange={handleFitnessImport}
          />
          <Button
            size="sm"
            variant="outline"
            className="h-9 text-xs gap-1"
            onClick={downloadFitnessTemplate}
          >
            <FileSpreadsheet className="w-3.5 h-3.5" /> تحميل نموذج
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="h-9 text-xs gap-1"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="w-3.5 h-3.5" /> استيراد Excel
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="h-9 text-xs gap-1"
            onClick={exportFitnessToExcel}
          >
            <Download className="w-3.5 h-3.5" /> تصدير Excel
          </Button>
          <Button onClick={() => setShowAddTest(true)}>
            <Plus className="w-4 h-4 ml-2" />
            تسجيل نتيجة
          </Button>
        </div>

      {importResult && (
        <div
          className={`rounded-xl border p-4 space-y-3 ${
            importResult.errors.length > 0
              ? "bg-destructive/5 border-destructive/20"
              : "bg-primary/5 border-primary/20"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-3 text-sm font-medium">
                <span className="text-primary">تم إضافة {importResult.created} نتيجة</span>
                <span className="text-primary">تم تحديث {importResult.updated} نتيجة</span>
                <span className="text-muted-foreground">تم تجاهل {importResult.ignored} مكرر</span>
                {importResult.errors.length > 0 && (
                  <span className="text-destructive">فشل {importResult.errors.length} صف</span>
                )}
              </div>
              {importResult.errors[0] && (
                <p className="text-xs text-destructive flex items-start gap-1">
                  <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                  <span>
                    أول خطأ: صف {importResult.errors[0].rowNumber} - {importResult.errors[0].error}
                  </span>
                </p>
              )}
            </div>
            <div className="flex items-center gap-2">
              {importResult.errors.length > 0 && (
                <Button size="sm" variant="outline" className="h-8" onClick={downloadImportErrors}>
                  <Download className="w-4 h-4 ml-1" />
                  تحميل ملف الأخطاء
                </Button>
              )}
              <button
                type="button"
                onClick={clearImportResult}
                className="text-xs text-muted-foreground hover:underline"
              >
                إخفاء
              </button>
            </div>
          </div>
          {importResult.errors.length > 0 && (
            <div className="max-h-36 overflow-y-auto space-y-1">
              {importResult.errors.slice(0, 5).map((row) => (
                <div
                  key={`${row.rowNumber}-${row.error}`}
                  className="text-xs bg-background rounded-lg px-3 py-2"
                >
                  صف {row.rowNumber} ({row.registryNumber || "بدون رقم سجل"}): {row.error}
                </div>
              ))}
              {importResult.errors.length > 5 && (
                <p className="text-xs text-muted-foreground">
                  يوجد {importResult.errors.length - 5} خطأ إضافي داخل ملف الأخطاء.
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* {summaryLoading && (
        <div className="rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm text-primary">
          جاري تحميل ملخص اختبارات اللياقة...
        </div>
      )} */}

      {summaryError && (
        <div className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {summaryError}
        </div>
      )}

      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(event) => {
              setSearchQuery(event.target.value);
              setPage(1);
            }}
            placeholder="بحث بالاسم أو الرقم العسكري..."
            className="pr-10"
          />
        </div>
        <select
          value={filterUnit}
          onChange={(event) => {
            setFilterUnit(event.target.value);
            setPage(1);
          }}
          className={`${selectClass} max-w-[180px]`}
        >
          <option value="">الوحدات</option>
          {FITNESS_MAIN_UNITS.map((unit) => (
            <option key={unit.id} value={String(unit.id)}>
              {unit.name}
            </option>
          ))}
        </select>
        <select
          value={filterLevel}
          onChange={(event) => {
            setFilterLevel(event.target.value);
            setPage(1);
          }}
          className={`${selectClass} max-w-[150px]`}
        >
          <option value="">المستويات</option>
          <option value="أ">مستوى أ (≥70%)</option>
          <option value="ب">مستوى ب (50-69%)</option>
          <option value="ج">مستوى ج (&lt;50%)</option>
        </select>
        <select
          value={filterTestedStatus}
          onChange={(event) => {
            setFilterTestedStatus(event.target.value as FitnessTestedStatusFilter);
            setPage(1);
          }}
          className={`${selectClass} max-w-[150px]`}
        >
          <option value="">حالة الاختبار</option>
          <option value="tested">اختبر</option>
          <option value="untested">لم يختبر</option>
        </select>
        <div className="flex items-center gap-1.5">
          <Input
            type="number"
            placeholder="من %"
            className="h-10 w-20 text-sm"
            value={filterMinPct}
            onChange={(event) => {
              setFilterMinPct(event.target.value);
              setPage(1);
            }}
          />
          <span className="text-xs text-muted-foreground">إلى</span>
          <Input
            type="number"
            placeholder="إلى %"
            className="h-10 w-20 text-sm"
            value={filterMaxPct}
            onChange={(event) => {
              setFilterMaxPct(event.target.value);
              setPage(1);
            }}
          />
        </div>
        {(filterUnit || filterLevel || filterTestedStatus || filterMinPct || filterMaxPct) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={resetFilters}
            className="text-xs gap-1 h-8"
          >
            <X className="w-3 h-3" />
            مسح الفلاتر
          </Button>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-card border border-border rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-primary">
            {summaryStats.totalSoldiers}
          </p>
          <p className="text-xs text-muted-foreground">إجمالي جنود المرحلة</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-emerald-500">
            {summaryStats.testedSoldiers}
          </p>
          <p className="text-xs text-muted-foreground">تم اختبارهم</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-foreground">
            {summaryStats.totalTests}
          </p>
          <p className="text-xs text-muted-foreground">إجمالي الاختبارات</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-foreground">
            {summaryStats.untestedSoldiers}
          </p>
          <p className="text-xs text-muted-foreground">لم يتم اختبارهم</p>
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-right p-3 font-medium text-muted-foreground">الاسم</th>
                <th className="text-right p-3 font-medium text-muted-foreground">الرقم العسكري</th>
                <th className="text-right p-3 font-medium text-muted-foreground">الوحدة</th>
                <th className="text-center p-3 font-medium text-muted-foreground">عدد الاختبارات</th>
                <th className="text-center p-3 font-medium text-muted-foreground">آخر ضغط</th>
                <th className="text-center p-3 font-medium text-muted-foreground">آخر بطن</th>
                <th className="text-center p-3 font-medium text-muted-foreground">آخر عقلة</th>
                <th className="text-center p-3 font-medium text-muted-foreground">آخر ضاحية</th>
                <th className="text-center p-3 font-medium text-muted-foreground">النسبة الإجمالية</th>
                <th className="text-center p-3 font-medium text-muted-foreground">المستوى</th>
                <th className="text-center p-3 font-medium text-muted-foreground">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-border/50 hover:bg-muted/20">
                  <td className="p-3 font-medium text-foreground">{row.name}</td>
                  <td className="p-3 text-muted-foreground font-mono text-xs">{row.militaryNumber}</td>
                  <td className="p-3 text-foreground">{row.unit?.name ?? "—"}</td>
                  <td className="p-3 text-center">
                    <span className={`text-xs px-2 py-1 rounded-lg font-medium ${row.testsCount > 0 ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}>
                      {row.testsCount}
                    </span>
                  </td>
                  <td className="p-3 text-center text-foreground">{row.lastPushUps ?? "—"}</td>
                  <td className="p-3 text-center text-foreground">{row.lastSitUps ?? "—"}</td>
                  <td className="p-3 text-center text-foreground">{row.lastPullUps ?? "—"}</td>
                  <td className="p-3 text-center text-foreground">{row.lastRunTimeFormatted ?? "—"}</td>
                  <td className="p-3 text-center">
                    {row.overallPercent != null ? (
                      <span className={`text-xs px-2 py-1 rounded-lg font-bold ${row.overallPercent >= 70 ? "bg-emerald-500/15 text-emerald-500" : row.overallPercent >= 50 ? "bg-yellow-500/15 text-yellow-500" : "bg-destructive/15 text-destructive"}`}>
                        {row.overallPercent}%
                      </span>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="p-3 text-center">
                    {row.level ? (
                      <span className={`text-xs font-bold ${row.level === "أ" ? "text-emerald-600" : row.level === "ب" ? "text-yellow-600" : "text-destructive"}`}>
                        {row.level}
                      </span>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="p-3 text-center">
                    <div className="flex justify-center gap-1">
                      <Button size="sm" variant="ghost" onClick={() => setDetailSoldierId(String(row.id))}>
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setTestSoldierId(String(row.id));
                          setTestSoldierSearch(row.name);
                          setShowAddTest(true);
                        }}
                      >
                        <Plus className="w-4 h-4 text-primary" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={11} className="p-8 text-center text-muted-foreground">
                    لا يوجد جنود
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between p-3 border-t border-border bg-muted/10">
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">عرض</span>
            <select
              value={pageSize}
              onChange={(event) => {
                setPageSize(Number(event.target.value));
                setPage(1);
              }}
              className={`${selectClass} w-20`}
            >
              {[10, 25, 50, 100].map((count) => (
                <option key={count} value={count}>{count}</option>
              ))}
            </select>
            <span className="text-xs text-muted-foreground">من {meta.total}</span>
          </div>
          <div className="flex items-center gap-1">
            <Button size="sm" variant="ghost" disabled={!meta.hasPreviousPage} onClick={() => setPage((current) => current - 1)}>
              <ChevronRight className="w-4 h-4" />
            </Button>
            <span className="text-sm text-muted-foreground px-2">
              {meta.page} / {meta.totalPages || 1}
            </span>
            <Button size="sm" variant="ghost" disabled={!meta.hasNextPage} onClick={() => setPage((current) => current + 1)}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FitnessSoldiersTab;
