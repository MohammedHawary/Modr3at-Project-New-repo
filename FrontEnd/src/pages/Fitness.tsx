import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import { useNavigate } from "react-router-dom";
import * as XLSX from "xlsx";
import { Activity } from "lucide-react";
import PhaseSelector from "@/components/PhaseSelector";
import SettingsPanel from "@/components/SettingsPanel";
import FitnessDialogs from "@/components/fitness/FitnessDialogs";
import FitnessSidebar from "@/components/fitness/FitnessSidebar";
import FitnessSoldiersTab from "@/components/fitness/FitnessSoldiersTab";
import StatsComponent from "@/components/fitness/StatsComponent";
import {
  FITNESS_MAIN_UNITS,
  type FitnessTab,
  type FitnessTestedStatusFilter,
} from "@/components/fitness/fitness.shared";
import { useConfirm } from "@/components/ConfirmDialog";
import { useAuth } from "@/contexts/AuthContext";
import { useFitness } from "@/contexts/FitnessContext";
import { usePhases } from "@/contexts/PhasesContext";
import { useToast } from "@/hooks/use-toast";
import { computeAllPercents } from "@/lib/fitnessScoring";
import {
  soldiersService,
  type Soldier as PersonnelSoldier,
} from "@/services/Personnel/SoldiersService";
import {
  fitnessSoldersService,
  type BulkFitnessTestRowPayload,
  type FitnessSoldierSummaryRow,
  type FitnessSoldierSummaryStats,
  type FitnessSoldiersSummaryResponse,
} from "@/services/Fitness/FitnessSoldersService";

type FitnessImportErrorRow = BulkFitnessTestRowPayload & {
  rowNumber: number;
  error: string;
};

type FitnessImportResult = {
  created: number;
  updated: number;
  ignored: number;
  errors: FitnessImportErrorRow[];
};

const getExcelCellText = (value: unknown): string => {
  return value === undefined || value === null ? "" : String(value).trim();
};

const getFirstExcelCellText = (...values: unknown[]): string => {
  for (const value of values) {
    const text = getExcelCellText(value);
    if (text !== "") return text;
  }
  return "";
};

const fitnessRowToExport = (row: FitnessSoldierSummaryRow) => ({
  الاسم: row.name,
  "الرقم العسكري": row.militaryNumber,
  الوحدة: row.unit?.name ?? "—",
  "عدد الاختبارات": row.testsCount,
  "آخر تاريخ": row.latestTestDateAr || row.latestTestDate || "",
  الضغط: row.lastPushUps ?? "",
  البطن: row.lastSitUps ?? "",
  العقلة: row.lastPullUps ?? "",
  "جري معدل": row.lastModifiedPushUps ?? "",
  الضاحية: row.lastRunTimeFormatted ?? "",
  "النسبة الإجمالية": row.overallPercent ?? "",
  المستوى: row.level ?? "",
});

const emptySummary: FitnessSoldiersSummaryResponse = {
  data: [],
  meta: {
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
    hasPreviousPage: false,
    hasNextPage: false,
  },
  stats: {
    totalSoldiers: 0,
    testedSoldiers: 0,
    untestedSoldiers: 0,
    totalTests: 0,
    avgPushUps: 0,
    avgSitUps: 0,
    avgPullUps: 0,
    avgModifiedPushUps: 0,
    avgRunTimeSeconds: 0,
    avgOverallPercent: 0,
    levels: { levelA: 0, levelB: 0, levelC: 0, untested: 0 },
    byUnit: [],
  },
};

const percentRangeErrorMessage = "نسبة البداية لا يمكن أن تكون أكبر من نسبة النهاية";

const getPercentRangeError = (minPercent: string, maxPercent: string) => {
  if (!minPercent || !maxPercent) return null;
  return Number(minPercent) > Number(maxPercent) ? percentRangeErrorMessage : null;
};

const Fitness = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { selectedPhaseId } = usePhases();
  const { addTest, deleteTest, getTestsBySoldier, loadFitnessTests } =
    useFitness();
  const { toast } = useToast();
  const confirm = useConfirm();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [summary, setSummary] =
    useState<FitnessSoldiersSummaryResponse>(emptySummary);
  const [fitnessStats, setFitnessStats] =
    useState<FitnessSoldierSummaryStats | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryError, setSummaryError] = useState<string | null>(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<FitnessTab>("soldiers");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterUnit, setFilterUnit] = useState("");
  const [filterLevel, setFilterLevel] = useState("");
  const [filterTestedStatus, setFilterTestedStatus] =
    useState<FitnessTestedStatusFilter>("");
  const [filterMinPct, setFilterMinPct] = useState("");
  const [filterMaxPct, setFilterMaxPct] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [showAddTest, setShowAddTest] = useState(false);
  const [testSoldierId, setTestSoldierId] = useState("");
  const [testSoldierSearch, setTestSoldierSearch] = useState("");
  const [testDate, setTestDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [testPushUps, setTestPushUps] = useState("");
  const [testSitUps, setTestSitUps] = useState("");
  const [testPullUps, setTestPullUps] = useState("");
  const [testModifiedPushUps, setTestModifiedPushUps] = useState("");
  const [testRunMinutes, setTestRunMinutes] = useState("");
  const [testRunSeconds, setTestRunSeconds] = useState("");
  const [testNotes, setTestNotes] = useState("");
  const [detailSoldierId, setDetailSoldierId] = useState<string | null>(null);
  const [importResult, setImportResult] = useState<FitnessImportResult | null>(
    null,
  );
  const [searchSoldierResults, setSearchSoldierResults] = useState<
    Array<{ id: string; name: string; militaryNumber: string }>
  >([]);

  const getUnitName = (id: string) =>
    FITNESS_MAIN_UNITS.find((unit) => String(unit.id) === String(id))?.name ||
    "—";

  const fetchAllPhaseSoldiers = useCallback(async (): Promise<
    PersonnelSoldier[]
  > => {
    if (!selectedPhaseId) return [];

    const firstPage = await soldiersService.getSoldiers({
      phaseId: selectedPhaseId,
      page: 1,
      limit: 500,
    });
    const allSoldiers = [...firstPage.data];

    for (let nextPage = 2; nextPage <= firstPage.meta.totalPages; nextPage++) {
      const response = await soldiersService.getSoldiers({
        phaseId: selectedPhaseId,
        page: nextPage,
        limit: 500,
      });
      allSoldiers.push(...response.data);
    }

    return allSoldiers;
  }, [selectedPhaseId]);

  const loadSummary = useCallback(async () => {
    if (!selectedPhaseId) {
      setSummary(emptySummary);
      setSummaryError(null);
      return;
    }

    const percentRangeError = getPercentRangeError(filterMinPct, filterMaxPct);
    if (percentRangeError) {
      setSummaryError(percentRangeError);
      return;
    }

    setSummaryLoading(true);
    setSummaryError(null);

    try {
      const response = await fitnessSoldersService.getSoldiersSummary({
        phaseId: Number(selectedPhaseId),
        page,
        limit: pageSize,
        search: searchQuery || undefined,
        unitId: filterUnit ? Number(filterUnit) : undefined,
        level: filterLevel || undefined,
        testedStatus: filterTestedStatus || undefined,
        minPercent: filterMinPct ? Number(filterMinPct) : undefined,
        maxPercent: filterMaxPct ? Number(filterMaxPct) : undefined,
      });
      setSummary(response);
    } catch (error) {
      console.error("Failed to load fitness soldiers summary:", error);
      setSummary(emptySummary);
      setSummaryError(
        error instanceof Error
          ? error.message
          : "فشل تحميل ملخص اختبارات اللياقة",
      );
    } finally {
      setSummaryLoading(false);
    }
  }, [
    filterLevel,
    filterMaxPct,
    filterMinPct,
    filterTestedStatus,
    filterUnit,
    page,
    pageSize,
    searchQuery,
    selectedPhaseId,
  ]);

  const loadStats = useCallback(async () => {
    if (!selectedPhaseId) {
      setFitnessStats(null);
      setStatsError(null);
      return;
    }

    setStatsLoading(true);
    setStatsError(null);

    try {
      const response = await fitnessSoldersService.getStats({
        phaseId: Number(selectedPhaseId),
      });
      setFitnessStats(response);
    } catch (error) {
      console.error("Failed to load fitness stats:", error);
      setFitnessStats(null);
      setStatsError(
        error instanceof Error ? error.message : "فشل تحميل إحصائيات اللياقة",
      );
    } finally {
      setStatsLoading(false);
    }
  }, [selectedPhaseId]);

  useEffect(() => {
    setFilterUnit("");
    setFilterTestedStatus("");
    setPage(1);
  }, [selectedPhaseId]);

  useEffect(() => {
    if (activeTab !== "soldiers") return;
    void loadSummary();
  }, [activeTab, loadSummary]);

  useEffect(() => {
    if (activeTab !== "stats") return;
    void loadStats();
  }, [activeTab, loadStats]);

  useEffect(() => {
    if (!detailSoldierId) return;
    void loadFitnessTests(detailSoldierId);
  }, [detailSoldierId, loadFitnessTests]);

  const resetForm = () => {
    setTestSoldierId("");
    setTestSoldierSearch("");
    setTestDate(new Date().toISOString().split("T")[0]);
    setTestPushUps("");
    setTestSitUps("");
    setTestPullUps("");
    setTestModifiedPushUps("");
    setTestRunMinutes("");
    setTestRunSeconds("");
    setTestNotes("");
  };

  const handleAddTest = async () => {
    if (!testSoldierId) {
      toast({ title: "اختر جندي", variant: "destructive" });
      return;
    }

    const pushUps = parseInt(testPushUps || "0");
    const sitUps = parseInt(testSitUps || "0");
    const pullUps = parseInt(testPullUps || "0");
    const modifiedPushUps = parseInt(testModifiedPushUps || "0");
    const runTimeSeconds =
      parseInt(testRunMinutes || "0") * 60 + parseInt(testRunSeconds || "0");
    const percents = computeAllPercents(
      pushUps,
      sitUps,
      pullUps,
      modifiedPushUps,
      runTimeSeconds,
    );

    try {
      await addTest({
        soldierId: testSoldierId,
        date: testDate,
        pushUps,
        pushUpsPercent: percents.pushUpsPercent,
        sitUps,
        sitUpsPercent: percents.sitUpsPercent,
        pullUps,
        pullUpsPercent: percents.pullUpsPercent,
        modifiedPushUps,
        modifiedPushUpsPercent: percents.modifiedPushUpsPercent,
        runTimeSeconds,
        runPercent: percents.runPercent,
        overallPercent: percents.overallPercent,
        notes: testNotes,
      });
      await loadSummary();
      toast({ title: "تم تسجيل النتيجة بنجاح" });
      resetForm();
      setShowAddTest(false);
    } catch {
      toast({ title: "تعذر تسجيل النتيجة", variant: "destructive" });
    }
  };

  const exportFitnessToExcel = async () => {
    if (!selectedPhaseId) {
      toast({ title: "اختر المرحلة أولاً", variant: "destructive" });
      return;
    }

    const percentRangeError = getPercentRangeError(filterMinPct, filterMaxPct);
    if (percentRangeError) {
      toast({ title: "راجع فلتر النسبة", description: percentRangeError, variant: "destructive" });
      return;
    }

    try {
      const firstPage = await fitnessSoldersService.getSoldiersSummary({
        phaseId: Number(selectedPhaseId),
        page: 1,
        limit: 100,
        search: searchQuery || undefined,
        unitId: filterUnit ? Number(filterUnit) : undefined,
        level: filterLevel || undefined,
        testedStatus: filterTestedStatus || undefined,
        minPercent: filterMinPct ? Number(filterMinPct) : undefined,
        maxPercent: filterMaxPct ? Number(filterMaxPct) : undefined,
      });
      const allRows = [...firstPage.data];

      for (
        let nextPage = 2;
        nextPage <= firstPage.meta.totalPages;
        nextPage++
      ) {
        const pageResponse = await fitnessSoldersService.getSoldiersSummary({
          phaseId: Number(selectedPhaseId),
          page: nextPage,
          limit: 100,
          search: searchQuery || undefined,
          unitId: filterUnit ? Number(filterUnit) : undefined,
          level: filterLevel || undefined,
          testedStatus: filterTestedStatus || undefined,
          minPercent: filterMinPct ? Number(filterMinPct) : undefined,
          maxPercent: filterMaxPct ? Number(filterMaxPct) : undefined,
        });
        allRows.push(...pageResponse.data);
      }

      const dataToExport = allRows.map(fitnessRowToExport);

      if (dataToExport.length === 0) {
        toast({ title: "لا يوجد بيانات" });
        return;
      }

      const worksheet = XLSX.utils.json_to_sheet(dataToExport);
      worksheet["!cols"] = Object.keys(dataToExport[0]).map(() => ({
        wch: 18,
      }));
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "اللياقة البدنية");
      XLSX.writeFile(
        workbook,
        `اللياقة_البدنية_${new Date().toISOString().slice(0, 10)}.xlsx`,
      );
      toast({
        title: "تم التصدير",
        description: `تم تصدير ${dataToExport.length} سجل`,
      });
    } catch {
      toast({ title: "تعذر التصدير", variant: "destructive" });
    }
  };

  const downloadFitnessTemplate = async () => {
    if (!selectedPhaseId) {
      toast({ title: "اختر المرحلة أولاً", variant: "destructive" });
      return;
    }

    const headers = [
      "رقم السجل",
      "الرقم العسكري",
      "الاسم",
      "الوحدة",
      "التاريخ",
      "الضغط",
      "البطن",
      "العقلة",
      "جري معدل",
      "الضاحية دقائق",
      "الضاحية ثواني",
    ];
    const today = new Date().toISOString().split("T")[0];
    const templateSoldiers = await fetchAllPhaseSoldiers();
    const rows = templateSoldiers.map((soldier) => [
      soldier.registryNumber || "",
      soldier.militaryNumber || "",
      soldier.name || "",
      soldier.unit?.name || getUnitName(soldier.unitId),
      today,
      "",
      "",
      "",
      "",
      "",
      "",
    ]);
    const worksheet = XLSX.utils.aoa_to_sheet([headers, ...rows]);
    worksheet["!cols"] = headers.map(() => ({ wch: 18 }));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "نموذج اللياقة");
    XLSX.writeFile(workbook, "نموذج_اختبار_اللياقة.xlsx");
    toast({
      title: "تم تحميل النموذج",
      description: `تم تجهيز النموذج بعدد ${rows.length} جندي`,
    });
  };

  const downloadImportErrors = () => {
    if (!importResult?.errors.length) return;

    const errorRows = importResult.errors.map((row) => ({
      الصف: row.rowNumber,
      "رقم السجل": row.registryNumber,
      "الرقم العسكري": row.militaryNumber || "",
      الاسم: row.name || "",
      الوحدة: row.unitName || "",
      التاريخ: row.date,
      الضغط: row.pushUps,
      البطن: row.sitUps,
      العقلة: row.pullUps,
      "جري معدل": row.modifiedPushUps,
      "الضاحية دقائق": row.runMinutes,
      "الضاحية ثواني": row.runSeconds,
      الخطأ: row.error,
    }));

    const worksheet = XLSX.utils.json_to_sheet(errorRows);
    worksheet["!cols"] = Object.keys(errorRows[0]).map(() => ({ wch: 18 }));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "أخطاء استيراد اللياقة");
    XLSX.writeFile(
      workbook,
      `أخطاء_استيراد_اللياقة_${new Date().toISOString().slice(0, 10)}.xlsx`,
    );
  };

  const clearImportResult = () => setImportResult(null);

  const handleFitnessImport = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!selectedPhaseId) {
      toast({ title: "اختر المرحلة أولاً", variant: "destructive" });
      event.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = async (readerEvent) => {
      try {
        const workbook = XLSX.read(readerEvent.target?.result, {
          type: "binary",
        });
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        const importedRows = XLSX.utils.sheet_to_json<Record<string, string>>(
          worksheet,
          { defval: "" },
        );
        const rows = importedRows.flatMap((row) => {
          const importRow: BulkFitnessTestRowPayload = {
            registryNumber: getExcelCellText(row["رقم السجل"]),
            militaryNumber: getExcelCellText(row["الرقم العسكري"]),
            name: getExcelCellText(row["الاسم"]),
            unitName: getExcelCellText(row["الوحدة"]),
            date: getExcelCellText(row["التاريخ"]),
            pushUps: getExcelCellText(row["الضغط"]),
            sitUps: getExcelCellText(row["البطن"]),
            pullUps: getExcelCellText(row["العقلة"]),
            modifiedPushUps: getFirstExcelCellText(
              row["جري معدل"],
              row["جري معدل"],
            ),
            runMinutes: getFirstExcelCellText(
              row["الضاحية دقائق"],
              row["الجري (دقائق)"],
            ),
            runSeconds: getFirstExcelCellText(
              row["الضاحية ثواني"],
              row["الجري (ثواني)"],
            ),
          };
          const hasFitnessData = Boolean(
            importRow.pushUps ||
            importRow.sitUps ||
            importRow.pullUps ||
            importRow.modifiedPushUps ||
            importRow.runMinutes ||
            importRow.runSeconds,
          );
          return hasFitnessData ? [importRow] : [];
        });

        if (rows.length === 0) {
          setImportResult(null);
          toast({ title: "لا توجد صفوف مكتملة للاستيراد" });
          return;
        }

        const result = await fitnessSoldersService.bulkInsertFitnessTests({
          phaseId: selectedPhaseId,
          rows,
        });

        const failedRows = result.rows
          .filter((row) => row.status === "failed")
          .map((row) => ({
            rowNumber: row.rowNumber,
            ...(rows[row.rowNumber - 2] ?? {
              registryNumber: row.registryNumber || "",
              militaryNumber: row.militaryNumber || "",
              name: "",
              unitName: "",
              date: "",
              pushUps: "",
              sitUps: "",
              pullUps: "",
              modifiedPushUps: "",
              runMinutes: "",
              runSeconds: "",
            }),
            error: row.message,
          }));

        setImportResult({
          created: result.created,
          updated: result.updated,
          ignored: result.ignored,
          errors: failedRows,
        });

        if (result.created > 0 || result.updated > 0) await loadSummary();

        const failedMessages = result.rows
          .filter((row) => row.status === "failed")
          .slice(0, 3)
          .map((row) => `سطر ${row.rowNumber}: ${row.message}`);

        toast({
          title: "تمت معالجة الملف",
          description: `إضافة ${result.created} | تحديث ${result.updated} | تجاهل ${result.ignored} | أخطاء ${result.failed}${
            failedMessages.length > 0 ? `\n${failedMessages.join("\n")}` : ""
          }`,
          variant: result.failed > 0 ? "destructive" : undefined,
        });
      } catch {
        setImportResult(null);
        toast({
          title: "خطأ",
          description: "تعذر قراءة الملف",
          variant: "destructive",
        });
      }
    };

    reader.readAsBinaryString(file);
    event.target.value = "";
  };

  useEffect(() => {
    if (
      !showAddTest ||
      !selectedPhaseId ||
      testSoldierId ||
      testSoldierSearch.trim().length < 2
    ) {
      setSearchSoldierResults([]);
      return;
    }

    const timeoutId = window.setTimeout(async () => {
      try {
        const response = await soldiersService.getSoldiers({
          phaseId: selectedPhaseId,
          search: testSoldierSearch.trim(),
          page: 1,
          limit: 8,
        });
        setSearchSoldierResults(
          response.data.map((soldier) => ({
            id: String(soldier.id),
            name: soldier.name,
            militaryNumber: soldier.militaryNumber,
          })),
        );
      } catch {
        setSearchSoldierResults([]);
      }
    }, 250);

    return () => window.clearTimeout(timeoutId);
  }, [selectedPhaseId, showAddTest, testSoldierId, testSoldierSearch]);

  const detailSoldier = detailSoldierId
    ? (() => {
        const row = summary.data.find(
          (item) => String(item.id) === String(detailSoldierId),
        );
        if (row) {
          return {
            id: String(row.id),
            name: row.name,
            militaryNumber: row.militaryNumber,
            unitName: row.unit?.name ?? "—",
          };
        }

        return null;
      })()
    : null;
  const detailTests = detailSoldierId ? getTestsBySoldier(detailSoldierId) : [];

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-background flex" dir="rtl">
      <FitnessSidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onHome={() => navigate("/")}
        onLogout={handleLogout}
      />

      <main className="flex-1 p-6 overflow-auto">
        <header className="mb-6 border-b border-border pb-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="text-right">
              <h1 className="font-heading text-2xl font-bold text-foreground flex items-center gap-2">
                <Activity className="w-6 h-6 text-primary" />
                سجل اختبارات اللياقة
              </h1>
              {/* <p className="text-sm text-muted-foreground mt-1">اختبارات اللياقة للأفراد</p> */}
            </div>
            <div className="flex items-center gap-3">
              <PhaseSelector />
            </div>
          </div>
        </header>

        {activeTab === "soldiers" && (
          <FitnessSoldiersTab
            rows={summary.data}
            meta={summary.meta}
            summaryStats={summary.stats}
            summaryLoading={summaryLoading}
            summaryError={summaryError}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            filterUnit={filterUnit}
            setFilterUnit={setFilterUnit}
            filterLevel={filterLevel}
            setFilterLevel={setFilterLevel}
            filterTestedStatus={filterTestedStatus}
            setFilterTestedStatus={setFilterTestedStatus}
            filterMinPct={filterMinPct}
            setFilterMinPct={setFilterMinPct}
            filterMaxPct={filterMaxPct}
            setFilterMaxPct={setFilterMaxPct}
            pageSize={pageSize}
            setPageSize={setPageSize}
            setPage={setPage}
            fileInputRef={fileInputRef}
            handleFitnessImport={handleFitnessImport}
            downloadFitnessTemplate={downloadFitnessTemplate}
            exportFitnessToExcel={exportFitnessToExcel}
            importResult={importResult}
            downloadImportErrors={downloadImportErrors}
            clearImportResult={clearImportResult}
            setShowAddTest={setShowAddTest}
            setDetailSoldierId={setDetailSoldierId}
            setTestSoldierId={setTestSoldierId}
            setTestSoldierSearch={setTestSoldierSearch}
          />
        )}

        {activeTab === "stats" && (
          <StatsComponent
            stats={fitnessStats}
            loading={statsLoading}
            error={statsError}
          />
        )}

        {activeTab === "settings" && <SettingsPanel />}
      </main>

      <FitnessDialogs
        showAddTest={showAddTest}
        setShowAddTest={setShowAddTest}
        resetForm={resetForm}
        testSoldierId={testSoldierId}
        setTestSoldierId={setTestSoldierId}
        testSoldierSearch={testSoldierSearch}
        setTestSoldierSearch={setTestSoldierSearch}
        testDate={testDate}
        setTestDate={setTestDate}
        testPushUps={testPushUps}
        setTestPushUps={setTestPushUps}
        testSitUps={testSitUps}
        setTestSitUps={setTestSitUps}
        testPullUps={testPullUps}
        setTestPullUps={setTestPullUps}
        testModifiedPushUps={testModifiedPushUps}
        setTestModifiedPushUps={setTestModifiedPushUps}
        testRunMinutes={testRunMinutes}
        setTestRunMinutes={setTestRunMinutes}
        testRunSeconds={testRunSeconds}
        setTestRunSeconds={setTestRunSeconds}
        testNotes={testNotes}
        setTestNotes={setTestNotes}
        searchSoldierResults={searchSoldierResults}
        handleAddTest={handleAddTest}
        detailSoldierId={detailSoldierId}
        setDetailSoldierId={setDetailSoldierId}
        detailSoldier={detailSoldier}
        detailTests={detailTests}
        deleteTest={deleteTest}
        loadSummary={loadSummary}
        confirm={confirm}
        toast={toast}
      />
    </div>
  );
};

export default Fitness;
