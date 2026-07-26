import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { usePhases } from "@/contexts/PhasesContext";
import { useUnits } from "@/contexts/UnitsContext";
import { shootingService, type ShootingSummarySoldier, type ShootingType, type SoldierHistoryResponse } from "@/services/Shooting/ShootingService";
import * as XLSX from "xlsx";
import {
  Search, Target, Plus, Trash2, Eye, X, ChevronLeft, ChevronRight,
  TrendingUp, TrendingDown, Minus, Download, Upload, FileSpreadsheet, AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useConfirm } from "@/components/ConfirmDialog";

const selectClass = "h-10 rounded-xl border border-input bg-background px-3 py-2 text-sm";
const GRADE_OPTIONS = ["ممتاز", "جيد جدًا", "جيد جداً", "جيد", "مقبول", "ضعيف"];

const gradeColors: Record<string, string> = {
  "ممتاز": "bg-emerald-500/15 text-emerald-500",
  "جيد جداً": "bg-blue-500/15 text-blue-500",
  "جيد جدًا": "bg-blue-500/15 text-blue-500",
  "جيد": "bg-yellow-500/15 text-yellow-600",
  "مقبول": "bg-orange-500/15 text-orange-500",
  "ضعيف": "bg-destructive/15 text-destructive",
};

const getGradeColor = (grade?: string | null): string => {
  if (!grade) return "bg-muted text-muted-foreground";
  return gradeColors[grade] || "bg-muted text-muted-foreground";
};

const STATIC_UNITS = [
  { id: "1", name: "الاساس" },
  { id: "2", name: "المدرعات" },
  { id: "3", name: "المجنزرات" },
];

const IMPORT_HEADERS = {
  registryNumber: ["registry_number", "registary_number", "رقم التسجيل", "رقم السجل"],
  militaryNumber: ["military_number", "الرقم العسكري"],
  name: ["name", "الاسم"],
  score: ["degree", "dgree", "score", "الدرجة"],
  shootingType: ["shooting type", "shooting_type", "نوع الرماية"],
  date: ["date", "التاريخ"],
  notes: ["notes", "ملاحظات"],
};

const formatDate = (d: string): string => {
  if (!d) return "—";
  const date = new Date(d);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getImportValue = (row: Record<string, unknown>, keys: string[]) => {
  for (const key of keys) {
    const value = row[key];
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      return String(value).trim();
    }
  }
  return "";
};

const formatImportDateValue = (value: unknown) => {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }
  if (typeof value === "number") {
    const parsed = XLSX.SSF.parse_date_code(value);
    if (parsed) {
      const month = String(parsed.m).padStart(2, "0");
      const day = String(parsed.d).padStart(2, "0");
      return `${parsed.y}-${month}-${day}`;
    }
  }
  return String(value ?? "").trim();
};

type ImportErrorRow = {
  rowNumber: number;
  registryNumber: string;
  militaryNumber?: string;
  name?: string;
  score: string;
  shootingTypeName: string;
  date: string;
  notes?: string;
  error: string;
};

type ImportResult = {
  created: number;
  updated: number;
  ignored: number;
  errors: ImportErrorRow[];
};

const SoldiersComponent = () => {
  const { currentUnitId } = useAuth();
  const { selectedPhaseId } = usePhases();
  const { toast } = useToast();
  const confirm = useConfirm();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [filterUnit, setFilterUnit] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterGrade, setFilterGrade] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [summaryData, setSummaryData] = useState<{
    statistics: { totalSoldiers: number; testedSoldiers: number; totalTests: number; shootingTypes: number };
    meta: { total: number; page: number; limit: number; totalPages: number; hasPreviousPage: boolean; hasNextPage: boolean };
    data: ShootingSummarySoldier[];
  } | null>(null);
  const [types, setTypes] = useState<ShootingType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [templateLoading, setTemplateLoading] = useState(false);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);

  // Add test dialog
  const [showAddTest, setShowAddTest] = useState(false);
  const [testSoldierId, setTestSoldierId] = useState("");
  const [testSoldierSearch, setTestSoldierSearch] = useState("");
  const [testSoldierSearchResults, setTestSoldierSearchResults] = useState<ShootingSummarySoldier[]>([]);
  const [testSoldierSearchLoading, setTestSoldierSearchLoading] = useState(false);
  const [testTypeId, setTestTypeId] = useState("");
  const [testScore, setTestScore] = useState("");
  const [testDate, setTestDate] = useState(new Date().toISOString().split("T")[0]);
  const [testNotes, setTestNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Detail dialog
  const [detailSoldier, setDetailSoldier] = useState<ShootingSummarySoldier | null>(null);
  const [deletingTestId, setDeletingTestId] = useState<string | null>(null);
  const [historyData, setHistoryData] = useState<SoldierHistoryResponse | null>(null);
  const [historyLoading, setHistoryLoading] = useState(false);

  const debounceRef = useRef<ReturnType<typeof setTimeout>>();
  const searchIdRef = useRef(0);

  const effectiveUnitId = currentUnitId || filterUnit || undefined;

  // Fetch summary
  const fetchSummary = useCallback(async () => {
    if (!selectedPhaseId) {
      setSummaryData(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await shootingService.getShootingSummary({
        phaseId: selectedPhaseId,
        unitId: effectiveUnitId,
        shootingTypeId: filterType || undefined,
        grade: filterGrade || undefined,
        search: searchQuery || undefined,
        page,
        limit: Math.min(pageSize, 100),
      });
      setSummaryData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ في تحميل البيانات");
      setSummaryData(null);
    } finally {
      setLoading(false);
    }
  }, [selectedPhaseId, effectiveUnitId, filterType, filterGrade, searchQuery, page, pageSize]);

  // Fetch types
  const fetchTypes = useCallback(async () => {
    try {
      const data = await shootingService.getShootingTypes();
      setTypes(data);
    } catch {
      // Silently fail - types are secondary
    }
  }, []);

  useEffect(() => {
    fetchTypes();
  }, [fetchTypes]);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  // Fetch history when detail dialog opens
  const fetchHistory = useCallback(async (soldierId: string) => {
    setHistoryLoading(true);
    try {
      const data = await shootingService.getSoldierHistory(soldierId);
      setHistoryData(data);
    } catch {
      setHistoryData(null);
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    if (detailSoldier) {
      fetchHistory(detailSoldier.soldierId);
    } else {
      setHistoryData(null);
    }
  }, [detailSoldier, fetchHistory]);

  const resetForm = () => {
    setTestSoldierId("");
    setTestSoldierSearch("");
    setTestTypeId("");
    setTestScore("");
    setTestDate(new Date().toISOString().split("T")[0]);
    setTestNotes("");
    setTestSoldierSearchResults([]);
  };

  // Debounced soldier search
  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    const q = testSoldierSearch.trim();

    if (!q || q.length < 2 || testSoldierId) {
      setTestSoldierSearchResults([]);
      setTestSoldierSearchLoading(false);
      return;
    }

    setTestSoldierSearchLoading(true);

    const currentId = ++searchIdRef.current;

    debounceRef.current = setTimeout(async () => {
      try {
        const data = await shootingService.getShootingSummary({
          phaseId: selectedPhaseId,
          unitId: currentUnitId || undefined,
          search: q,
          limit: 10,
          page: 1,
        });

        if (currentId === searchIdRef.current) {
          setTestSoldierSearchResults(data.data);
        }
      } catch {
        if (currentId === searchIdRef.current) {
          setTestSoldierSearchResults([]);
        }
      } finally {
        if (currentId === searchIdRef.current) {
          setTestSoldierSearchLoading(false);
        }
      }
    }, 300);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [testSoldierSearch, selectedPhaseId, testSoldierId]);

  const selectedType = types.find(t => t.id === testTypeId);

  const fetchAllUnitSoldiers = async () => {
    if (!selectedPhaseId) return [];

    const allSoldiers: ShootingSummarySoldier[] = [];
    let nextPage = 1;
    let totalPages = 1;

    do {
      const result = await shootingService.getShootingSummary({
        phaseId: selectedPhaseId,
        unitId: effectiveUnitId,
        page: nextPage,
        limit: 100,
      });
      allSoldiers.push(...result.data);
      totalPages = result.meta?.totalPages || 1;
      nextPage += 1;
    } while (nextPage <= totalPages);

    return allSoldiers;
  };

  const handleAddTest = async () => {
    if (!testSoldierId) { toast({ title: "اختر جندي", variant: "destructive" }); return; }
    if (!testTypeId) { toast({ title: "اختر نوع الرماية", variant: "destructive" }); return; }
    const score = parseInt(testScore || "0");
    if (isNaN(score) || score < 0) { toast({ title: "أدخل درجة صحيحة", variant: "destructive" }); return; }
    if (selectedType && score > selectedType.maxScore) {
      toast({ title: `الدرجة يجب أن لا تتجاوز ${selectedType.maxScore}`, variant: "destructive" });
      return;
    }
    if (!testDate) { toast({ title: "اختر التاريخ", variant: "destructive" }); return; }

    setSubmitting(true);
    try {
      await shootingService.createShootingTest({
        soldierId: testSoldierId,
        shootingTypeId: testTypeId,
        score,
        date: testDate,
        notes: testNotes || undefined,
      });
      toast({ title: "تم تسجيل النتيجة بنجاح" });
      resetForm();
      setShowAddTest(false);
      fetchSummary();
      if (detailSoldier && detailSoldier.soldierId === testSoldierId) {
        fetchHistory(detailSoldier.soldierId);
      }
    } catch (err) {
      toast({
        title: "فشل تسجيل النتيجة",
        description: err instanceof Error ? err.message : "حدث خطأ",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteTest = async (testId: string) => {
    if (deletingTestId) return;
    setDeletingTestId(String(testId));
    try {
      await shootingService.deleteShootingTest(testId);
      toast({ title: "تم حذف النتيجة" });
      await fetchSummary();
      if (detailSoldier) {
        await fetchHistory(detailSoldier.soldierId);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "حدث خطأ";
      if (msg.includes("404") || msg.includes("NotFound") || msg.includes("غير موجود")) {
        toast({ title: "تم حذف النتيجة بالفعل أو لم تعد موجودة" });
        await fetchSummary();
        if (detailSoldier) {
          await fetchHistory(detailSoldier.soldierId);
        }
      } else {
        toast({
          title: "فشل الحذف",
          description: msg,
          variant: "destructive",
        });
      }
    } finally {
      setDeletingTestId(null);
    }
  };

  // Get latest test for a soldier by type
  const getLatestTest = (soldier: ShootingSummarySoldier, typeId: string) => {
    return soldier.shootingTests.find(t => String(t.shootingTypeId) === String(typeId)) || null;
  };

  // Improvement display
  const renderImprovement = (soldier: ShootingSummarySoldier, typeId: string) => {
    const test = getLatestTest(soldier, typeId);
    if (!test || test.improvement === null || test.improvement === undefined) return null;

    const imp = test.improvement;
    if (imp === 0) {
      return (
        <span className="inline-flex items-center gap-0.5 text-xs text-muted-foreground mx-0.5">
          <Minus className="w-3 h-3" />ثابت
        </span>
      );
    }
    return imp > 0 ? (
      <span className="inline-flex items-center gap-0.5 text-xs text-emerald-500 mx-0.5">
        <TrendingUp className="w-3 h-3" />+{imp}
      </span>
    ) : (
      <span className="inline-flex items-center gap-0.5 text-xs text-destructive mx-0.5">
        <TrendingDown className="w-3 h-3" />{imp}
      </span>
    );
  };

  // Group tests by type for detail dialog
  const detailTestsByType = useMemo(() => {
    if (!historyData) return [];
    return historyData.shootingTypes.map(group => {
      const type = types.find(t => t.id === group.shootingTypeId);
      return {
        type: type || {
          id: group.shootingTypeId,
          name: group.shootingTypeName,
          isTrainingAuthority: group.isTrainingAuthority,
          maxScore: group.maxScore,
          scoreRanges: [],
        },
        tests: group.tests,
      };
    });
  }, [historyData, types]);

  // Excel export (current page only)
  const exportToExcel = () => {
    if (!summaryData || summaryData.data.length === 0) {
      toast({ title: "لا يوجد بيانات للتصدير" });
      return;
    }

    const dataToExport = summaryData.data.map(s => {
      const row: Record<string, string | number | undefined> = {
        "الاسم": s.name,
        "الرقم العسكري": s.militaryNumber,
        "الوحدة": s.unitName || "—",
      };
      types.forEach(type => {
        const last = getLatestTest(s, type.id);
        row[`${type.name} - الدرجة`] = last?.score ?? "";
        row[`${type.name} - التقدير`] = last?.grade ?? "";
      });
      return row;
    });

    const ws = XLSX.utils.json_to_sheet(dataToExport);
    ws["!cols"] = Object.keys(dataToExport[0]).map(() => ({ wch: 18 }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "الرماية");
    XLSX.writeFile(wb, `الرماية_${new Date().toISOString().slice(0, 10)}.xlsx`);
    toast({ title: "تم التصدير" });
  };

  const downloadTemplate = async () => {
    if (!selectedPhaseId) {
      toast({ title: "اختر المرحلة أولاً", variant: "destructive" });
      return;
    }

    setTemplateLoading(true);
    try {
      const soldiersForTemplate = await fetchAllUnitSoldiers();
      const headers = ["رقم التسجيل", "الرقم العسكري", "الاسم", "الدرجة", "نوع الرماية", "التاريخ", "ملاحظات"];
      const templateRows = soldiersForTemplate.map((soldier) => [
        soldier.registryNumber || "",
        soldier.militaryNumber || "",
        soldier.name || "",
        "",
        "",
        new Date().toISOString().split("T")[0],
        "",
      ]);

      const ws = XLSX.utils.aoa_to_sheet([headers, ...templateRows]);
      ws["!cols"] = headers.map(() => ({ wch: 20 }));
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "نموذج الرماية");

      if (types.length > 0) {
        const typesData = types.map(t => ({
          "نوع الرماية": t.name,
          "النوع": t.isTrainingAuthority ? "هيئة تدريب (0-4)" : `مخصص (0-${t.maxScore})`,
        }));
        const ws2 = XLSX.utils.json_to_sheet(typesData);
        ws2["!cols"] = [{ wch: 25 }, { wch: 25 }];
        XLSX.utils.book_append_sheet(wb, ws2, "أنواع الرماية المتاحة");
      }

      XLSX.writeFile(wb, "نموذج_درجات_الرماية.xlsx");
    } catch (err) {
      toast({
        title: "فشل تحميل النموذج",
        description: err instanceof Error ? err.message : "حدث خطأ",
        variant: "destructive",
      });
    } finally {
      setTemplateLoading(false);
    }
  };

  const downloadImportErrors = () => {
    if (!importResult || importResult.errors.length === 0) {
      toast({ title: "لا توجد أخطاء للتحميل" });
      return;
    }

    const errorRows = importResult.errors.map(row => ({
      "رقم الصف": row.rowNumber,
      "رقم التسجيل": row.registryNumber,
      "الرقم العسكري": row.militaryNumber || "",
      "الاسم": row.name || "",
      "الدرجة": row.score,
      "نوع الرماية": row.shootingTypeName,
      "التاريخ": row.date,
      "ملاحظات": row.notes || "",
      "سبب الخطأ": row.error,
    }));

    const ws = XLSX.utils.json_to_sheet(errorRows);
    ws["!cols"] = Object.keys(errorRows[0]).map(() => ({ wch: 22 }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "أخطاء الرماية");
    XLSX.writeFile(wb, `اخطاء_استيراد_الرماية_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  const clearImportResult = () => setImportResult(null);

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!selectedPhaseId) {
      toast({ title: "اختر المرحلة أولاً", variant: "destructive" });
      e.target.value = "";
      return;
    }

    try {
      const buffer = await file.arrayBuffer();
      const wb = XLSX.read(buffer, { type: "array", cellDates: true });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, { defval: "" });
      const importRows = rows.flatMap((row) => {
        const registryNum = getImportValue(row, IMPORT_HEADERS.registryNumber);
        const milNum = getImportValue(row, IMPORT_HEADERS.militaryNumber);
        const name = getImportValue(row, IMPORT_HEADERS.name);
        const typeName = getImportValue(row, IMPORT_HEADERS.shootingType);
        const scoreText = getImportValue(row, IMPORT_HEADERS.score);
        const rawDate = IMPORT_HEADERS.date.map((key) => row[key]).find((value) => value !== undefined && value !== "");
        const date = formatImportDateValue(rawDate);
        const notes = getImportValue(row, IMPORT_HEADERS.notes);

        if (!typeName && !scoreText && !notes) return [];
        return [{
          registryNumber: registryNum,
          militaryNumber: milNum,
          name,
          score: scoreText,
          shootingTypeName: typeName,
          date,
          notes,
        }];
      });

      if (importRows.length === 0) {
        toast({ title: "لا توجد صفوف مكتملة للاستيراد" });
        e.target.value = "";
        return;
      }

      const result = await shootingService.bulkUpdateShootingTests({
        phaseId: selectedPhaseId,
        rows: importRows,
      });
      const failedImportRows = result.rows
        .filter(row => row.status === "failed")
        .map(row => ({
          rowNumber: row.rowNumber,
          ...importRows[row.rowNumber - 2],
          error: row.message,
        }))
        .filter((row): row is ImportErrorRow => row.registryNumber !== undefined && row.rowNumber !== undefined);
      setImportResult({
        created: result.created,
        updated: result.updated,
        ignored: result.ignored,
        errors: failedImportRows,
      });
      const failedMessages = result.rows
        .filter(row => row.status === "failed")
        .slice(0, 3)
        .map(row => `سطر ${row.rowNumber}: ${row.message}`);

      toast({
        title: "تمت معالجة الملف",
        description: `إضافة ${result.created} | تحديث ${result.updated} | تجاهل ${result.ignored} | أخطاء ${result.failed}${
          failedMessages.length > 0 ? `\n${failedMessages.join("\n")}` : ""
        }`,
        variant: result.failed > 0 ? "destructive" : undefined,
      });

      if (result.created > 0 || result.updated > 0) fetchSummary();
    } catch (err) {
      setImportResult(null);
      toast({
        title: "خطأ",
        description: err instanceof Error ? err.message : "تعذر قراءة الملف",
        variant: "destructive",
      });
    }

    e.target.value = "";
  };
  const displayTypes = useMemo(() => {
    if (filterType) return types.filter(t => String(t.id) === String(filterType));
    return types;
  }, [types, filterType]);

  const statistics = summaryData?.statistics;
  const meta = summaryData?.meta;

  return (
    <div className="space-y-6">
      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-end gap-2">
          <input
            type="file"
            ref={fileInputRef}
            accept=".xlsx,.xls"
            className="hidden"
            onChange={handleImport}
          />
          <Button size="sm" variant="outline" className="h-9 text-xs gap-1" onClick={downloadTemplate} disabled={templateLoading}>
            <FileSpreadsheet className="w-3.5 h-3.5" /> {templateLoading ? "جاري التحميل..." : "تحميل نموذج"}
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="h-9 text-xs gap-1"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="w-3.5 h-3.5" /> استيراد Excel
          </Button>
          <Button size="sm" variant="outline" className="h-9 text-xs gap-1" onClick={exportToExcel}>
            <Download className="w-3.5 h-3.5" /> تصدير Excel
          </Button>
          <Button onClick={() => setShowAddTest(true)}>
            <Plus className="w-4 h-4 ml-2" />تسجيل درجة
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
                  صف {row.rowNumber} ({row.registryNumber || "بدون رقم تسجيل"}): {row.error}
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

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={e => { setSearchQuery(e.target.value); setPage(1); }}
            placeholder="بحث بالاسم أو الرقم العسكري..."
            className="pr-10"
          />
        </div>
        {!currentUnitId && (
          <select
            value={filterUnit}
            onChange={e => { setFilterUnit(e.target.value); setPage(1); }}
            className={selectClass}
          >
            <option value="">الوحدات</option>
            {STATIC_UNITS.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        )}
        <select
          value={filterType}
          onChange={e => { setFilterType(e.target.value); setPage(1); }}
          className={selectClass}
        >
          <option value="">أنواع الرماية</option>
          {types.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
        <select
          value={filterGrade}
          onChange={e => { setFilterGrade(e.target.value); setPage(1); }}
          className={selectClass}
        >
          <option value="">الدرجة</option>
          {GRADE_OPTIONS.map(grade => <option key={grade} value={grade}>{grade}</option>)}
        </select>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-card border border-border rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-primary">
            {statistics?.totalSoldiers ?? "—"}
          </p>
          <p className="text-xs text-muted-foreground">إجمالي الجنود</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-emerald-500">
            {statistics?.testedSoldiers ?? "—"}
          </p>
          <p className="text-xs text-muted-foreground">تم اختبارهم</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-foreground">
            {statistics?.totalTests ?? "—"}
          </p>
          <p className="text-xs text-muted-foreground">إجمالي الاختبارات</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-foreground">
            {statistics?.shootingTypes ?? "—"}
          </p>
          <p className="text-xs text-muted-foreground">أنواع الرماية</p>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="bg-card border border-border rounded-2xl p-12 text-center text-muted-foreground">
          جاري التحميل...
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="bg-card border border-destructive/30 rounded-2xl p-12 text-center">
          <p className="text-destructive font-bold mb-2">حدث خطأ</p>
          <p className="text-sm text-muted-foreground mb-4">{error}</p>
          <Button size="sm" variant="outline" onClick={fetchSummary}>إعادة المحاولة</Button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && (!summaryData || summaryData.data.length === 0) && (
        <div className="bg-card border border-border rounded-2xl p-12 text-center text-muted-foreground">
          لا يوجد جنود
        </div>
      )}

      {/* Table */}
      {!loading && !error && summaryData && summaryData.data.length > 0 && (
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="text-right p-3 font-medium text-muted-foreground">الاسم</th>
                  <th className="text-right p-3 font-medium text-muted-foreground">الرقم العسكري</th>
                  <th className="text-right p-3 font-medium text-muted-foreground">الوحدة</th>
                  {displayTypes.map(type => (
                    <th key={type.id} className="text-center p-3 font-medium text-muted-foreground">{type.name}</th>
                  ))}
                  <th className="text-center p-3 font-medium text-muted-foreground">التحسن</th>
                  <th className="text-center p-3 font-medium text-muted-foreground">تفاصيل</th>
                </tr>
              </thead>
              <tbody>
                {summaryData.data.map(s => (
                  <tr key={s.soldierId} className="border-b border-border/50 hover:bg-muted/20">
                    <td className="p-3 font-medium text-foreground">{s.name}</td>
                    <td className="p-3 text-muted-foreground">{s.militaryNumber}</td>
                    <td className="p-3 text-muted-foreground">{s.unitName || "—"}</td>
                    {displayTypes.map(type => {
                      const test = getLatestTest(s, type.id);
                      return (
                        <td key={type.id} className="p-3 text-center">
                          {test ? (
                            <div>
                              <span className="font-bold text-foreground">{test.score}</span>
                              <span className={`mr-1 text-xs px-1.5 py-0.5 rounded ${getGradeColor(test.grade)}`}>
                                {test.grade || "—"}
                              </span>
                            </div>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </td>
                      );
                    })}
                    <td className="p-3 text-center">
                      {displayTypes.map(type => {
                        const imp = renderImprovement(s, type.id);
                        return imp ? <span key={type.id}>{imp}</span> : null;
                      })}
                      {displayTypes.every(t => renderImprovement(s, t.id) === null) && (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="p-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setDetailSoldier(s)}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setTestSoldierId(s.soldierId);
                            setTestSoldierSearch(s.name);
                            setShowAddTest(true);
                          }}
                          title="تسجيل درجة"
                        >
                          <Plus className="w-4 h-4 text-primary" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {meta && meta.totalPages > 1 && (
            <div className="flex items-center justify-between p-3 border-t border-border">
              <span className="text-xs text-muted-foreground">
                صفحة {meta.page} من {meta.totalPages} ({meta.total} جندي)
              </span>
              <div className="flex items-center gap-1">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={!meta.hasPreviousPage}
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setPage(p => Math.min(meta.totalPages, p + 1))}
                  disabled={!meta.hasNextPage}
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Add Test Dialog */}
      <Dialog open={showAddTest} onOpenChange={v => { if (!v) resetForm(); setShowAddTest(v); }}>
        <DialogContent dir="rtl" className="max-w-md">
          <DialogHeader><DialogTitle>تسجيل درجة رماية</DialogTitle></DialogHeader>
          <div className="space-y-4">
            {/* Soldier search */}
            <div>
              <label className="text-sm text-muted-foreground">الجندي</label>
              {testSoldierId ? (
                <div className="flex items-center gap-2 bg-primary/10 rounded-xl px-3 py-2">
                  <span className="text-sm font-medium flex-1">
                    {summaryData?.data.find(s => s.soldierId === testSoldierId)?.name ||
                     testSoldierSearch} ({summaryData?.data.find(s => s.soldierId === testSoldierId)?.militaryNumber || ""})
                  </span>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => { setTestSoldierId(""); setTestSoldierSearch(""); }}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <div className="relative">
                  <Input
                    value={testSoldierSearch}
                    onChange={e => setTestSoldierSearch(e.target.value)}
                    placeholder="ابحث بالاسم أو الرقم العسكري..."
                  />
                  {testSoldierSearchLoading && (
                    <div className="absolute z-10 w-full mt-1 bg-card border border-border rounded-xl shadow-lg p-3 text-center text-sm text-muted-foreground">
                      جاري البحث...
                    </div>
                  )}
                  {!testSoldierSearchLoading && testSoldierSearchResults.length > 0 && (
                    <div className="absolute z-10 w-full mt-1 bg-card border border-border rounded-xl shadow-lg max-h-48 overflow-auto">
                      {testSoldierSearchResults.map(s => (
                        <button
                          key={s.soldierId}
                          onClick={() => { setTestSoldierId(s.soldierId); setTestSoldierSearch(s.name); setTestSoldierSearchResults([]); }}
                          className="w-full text-right px-3 py-2 hover:bg-muted/50 text-sm"
                        >
                          {s.name} ({s.militaryNumber})
                        </button>
                      ))}
                    </div>
                  )}
                  {!testSoldierSearchLoading && testSoldierSearch.trim().length >= 2 && testSoldierSearchResults.length === 0 && (
                    <div className="absolute z-10 w-full mt-1 bg-card border border-border rounded-xl shadow-lg p-3 text-center text-sm text-muted-foreground">
                      لا توجد نتائج
                    </div>
                  )}
                </div>
              )}
            </div>
            <div>
              <label className="text-sm text-muted-foreground">نوع الرماية</label>
              <select
                value={testTypeId}
                onChange={e => setTestTypeId(e.target.value)}
                className={selectClass + " w-full"}
              >
                <option value="">اختر النوع</option>
                {types.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm text-muted-foreground">
                الدرجة {selectedType && (selectedType.isTrainingAuthority ? "(0-4 طلقات)" : `(0-${selectedType.maxScore})`)}
              </label>
              <Input
                type="number"
                value={testScore}
                onChange={e => setTestScore(e.target.value)}
                min="0"
                max={selectedType?.maxScore || 999}
                placeholder="الدرجة"
              />
            </div>
            <div>
              <label className="text-sm text-muted-foreground">التاريخ</label>
              <Input
                type="date"
                value={testDate}
                onChange={e => setTestDate(e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm text-muted-foreground">ملاحظات</label>
              <Input
                value={testNotes}
                onChange={e => setTestNotes(e.target.value)}
                placeholder="ملاحظات..."
              />
            </div>
            <Button onClick={handleAddTest} className="w-full" disabled={submitting}>
              {submitting ? "جاري التسجيل..." : "تسجيل"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Soldier Detail Dialog */}
      <Dialog open={!!detailSoldier} onOpenChange={() => setDetailSoldier(null)}>
        <DialogContent dir="rtl" className="max-w-2xl max-h-[85vh] overflow-auto">
          <DialogHeader>
            <DialogTitle>سجل الرماية: {historyData?.soldier.name || detailSoldier?.name}</DialogTitle>
          </DialogHeader>
          {historyLoading && (
            <div className="flex items-center justify-center p-8">
              <span className="text-muted-foreground">جاري التحميل...</span>
            </div>
          )}
          {!historyLoading && detailSoldier && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-muted-foreground">الرقم العسكري:</span>
                  <span className="font-medium mr-1">{historyData?.soldier.militaryNumber || detailSoldier.militaryNumber}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">الوحدة:</span>
                  <span className="font-medium mr-1">{historyData?.soldier.unit?.name || detailSoldier.unitName || "—"}</span>
                </div>
              </div>

              {detailTestsByType.length === 0 && (
                <div className="text-center text-muted-foreground p-6">لا توجد اختبارات مسجلة لهذا الجندي</div>
              )}

              {detailTestsByType.map(({ type, tests }) => (
                <div key={type.id} className="bg-muted/30 rounded-xl p-4 space-y-3">
                  <h4 className="font-bold text-foreground flex items-center gap-2">
                    <Target className="w-4 h-4 text-primary" />
                    {type.name}
                  </h4>
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-right p-2 text-muted-foreground">التاريخ</th>
                        <th className="text-center p-2 text-muted-foreground">الدرجة</th>
                        <th className="text-center p-2 text-muted-foreground">التقدير</th>
                        <th className="text-center p-2 text-muted-foreground">التحسن</th>
                        <th className="text-right p-2 text-muted-foreground">ملاحظات</th>
                        <th className="p-2"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {tests.map((t) => {
                        const diff = t.improvement;
                        return (
                          <tr key={t.id} className="border-b border-border/30">
                            <td className="p-2">{formatDate(t.date)}</td>
                            <td className="p-2 text-center font-bold">{t.score}</td>
                            <td className="p-2 text-center">
                              <span className={`text-xs px-1.5 py-0.5 rounded ${getGradeColor(t.grade)}`}>
                                {t.grade || "—"}
                              </span>
                            </td>
                            <td className="p-2 text-center">
                              {diff !== null ? (
                                <span className={`text-xs ${
                                  diff > 0 ? "text-emerald-500" : diff < 0 ? "text-destructive" : "text-muted-foreground"
                                }`}>
                                  {diff > 0 ? `+${diff}` : diff === 0 ? "—" : diff}
                                </span>
                              ) : "—"}
                            </td>
                            <td className="p-2 text-xs text-muted-foreground">{t.notes || "—"}</td>
                            <td className="p-2">
                              <Button
                                size="sm"
                                variant="ghost"
                                disabled={deletingTestId === String(t.id)}
                                onClick={() => confirm({
                                  description: "هل أنت متأكد من حذف هذه النتيجة؟",
                                  onConfirm: () => handleDeleteTest(t.id),
                                })}
                              >
                                <Trash2 className={`w-3 h-3 ${deletingTestId === String(t.id) ? "text-muted-foreground" : "text-destructive"}`} />
                              </Button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>

                  {/* Mini chart */}
                  {tests.length > 1 && (
                    <div className="flex items-end gap-1 h-16">
                      {tests.map((t, i) => {
                        const max = type.maxScore || 4;
                        const pct = Math.max(5, (t.score / max) * 100);
                        return (
                          <div key={i} className="flex-1 flex flex-col items-center gap-0.5">
                            <div
                              className="w-full bg-primary/80 rounded-t"
                              style={{ height: `${pct}%` }}
                              title={`${formatDate(t.date)}: ${t.score}`}
                            />
                            <span className="text-[9px] text-muted-foreground">{t.score}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SoldiersComponent;
