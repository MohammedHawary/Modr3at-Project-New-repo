import { useEffect, useMemo, useRef, useState } from "react";
import { useSoldiers } from "@/contexts/SoldiersContext";
import { usePhases } from "@/contexts/PhasesContext";
import { SECURITY_MAIN_UNITS } from "./security.constants";
import { useSecurity, type SecurityStatus } from "@/contexts/SecurityContext";
import {
  securityService,
  type SecuritySummaryMeta,
  type SecuritySummaryRow,
  type SecuritySummaryStats,
} from "@/services/Security/SecurityService";
import { useToast } from "@/hooks/use-toast";
import TablePagination from "@/components/TablePagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Download,
  FileSpreadsheet,
  Filter,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShieldQuestion,
  Stethoscope,
  Upload,
} from "lucide-react";
import * as XLSX from "xlsx";

const selectClass =
  "h-10 rounded-xl border border-input bg-background px-3 py-2 text-sm";

const statusConfig: Record<
  SecurityStatus,
  { color: string; icon: typeof ShieldAlert }
> = {
  متابع: {
    color: "bg-destructive/15 text-destructive border-destructive/30",
    icon: ShieldAlert,
  },
  فحص: {
    color: "bg-primary/15 text-primary border-primary/30",
    icon: ShieldQuestion,
  },
  "غير متابع": {
    color: "bg-accent text-accent-foreground border-border",
    icon: ShieldCheck,
  },
};

const emptyMeta: SecuritySummaryMeta = {
  total: 0,
  page: 1,
  limit: 10,
  totalPages: 1,
  hasPreviousPage: false,
  hasNextPage: false,
};

const emptyStats: SecuritySummaryStats = {
  totalSoldiers: 0,
  tracked: 0,
  underReview: 0,
  notMonitored: 0,
};

interface SoldiersComponentProps {
  refreshKey?: number;
  onDataChanged?: () => void;
  onOpenStatusDialog: (soldier: SecuritySummaryRow) => void;
  onOpenMedicalDialog: (soldier: SecuritySummaryRow) => void;
}

const SoldiersComponent = ({
  refreshKey = 0,
  onDataChanged,
  onOpenStatusDialog,
  onOpenMedicalDialog,
}: SoldiersComponentProps) => {
  const { soldiers } = useSoldiers();
  const { selectedPhaseId, phases } = usePhases();
  const { setSecurityStatus } = useSecurity();
  const { toast } = useToast();

  const [rows, setRows] = useState<SecuritySummaryRow[]>([]);
  const [summaryMeta, setSummaryMeta] = useState<SecuritySummaryMeta>(emptyMeta);
  const [summaryStats, setSummaryStats] = useState<SecuritySummaryStats>(emptyStats);
  const [tableLoading, setTableLoading] = useState(false);
  const [tableError, setTableError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");
  const [filterUnit, setFilterUnit] = useState("");
  const [filterStatus, setFilterStatus] = useState<"" | SecurityStatus>("");
  const [filterGovernorate, setFilterGovernorate] = useState("");
  const [secPage, setSecPage] = useState(1);
  const [secPageSize, setSecPageSize] = useState(10);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedPhaseName = useMemo(() => {
    const phase = phases.find((item) => String(item.id) === String(selectedPhaseId));
    return phase ? `${phase.name} (${phase.year})` : "—";
  }, [phases, selectedPhaseId]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearchQuery(searchQuery.trim());
    }, 300);

    return () => window.clearTimeout(timeoutId);
  }, [searchQuery]);

  useEffect(() => {
    setSecPage(1);
  }, [debouncedSearchQuery, filterUnit, filterStatus, filterGovernorate, selectedPhaseId]);

  useEffect(() => {
    let cancelled = false;

    const loadSummary = async () => {
      if (!selectedPhaseId) {
        if (!cancelled) {
          setRows([]);
          setSummaryMeta({ ...emptyMeta, limit: secPageSize });
          setSummaryStats(emptyStats);
          setTableError(null);
          setTableLoading(false);
        }
        return;
      }

      setTableLoading(true);
      setTableError(null);

      try {
        const response = await securityService.getSecuritySoldiersSummary({
          phaseId: selectedPhaseId,
          page: secPage,
          limit: secPageSize,
          search: debouncedSearchQuery || undefined,
          unitId: filterUnit || undefined,
          status: filterStatus || undefined,
          governorate: filterGovernorate || undefined,
        });

        if (cancelled) {
          return;
        }

        setRows(response.data);
        setSummaryMeta(response.meta);
        setSummaryStats(response.stats);
      } catch (err: any) {
        if (cancelled) {
          return;
        }

        setRows([]);
        setSummaryMeta({
          ...emptyMeta,
          page: secPage,
          limit: secPageSize,
        });
        setSummaryStats(emptyStats);
        setTableError(err?.message || "تعذر تحميل ملخص الجنود الأمني");
      } finally {
        if (!cancelled) {
          setTableLoading(false);
        }
      }
    };

    loadSummary();

    return () => {
      cancelled = true;
    };
  }, [
    selectedPhaseId,
    secPage,
    secPageSize,
    debouncedSearchQuery,
    filterUnit,
    filterStatus,
    filterGovernorate,
    refreshKey,
  ]);

  const exportToExcel = () => {
    const dataToExport = rows.map((row) => ({
      الاسم: row.name,
      "الرقم العسكري": row.militaryNumber,
      "رقم السجل": row.registryNumber || "—",
      الوحدة: row.unit?.name || "—",
      المرحلة: selectedPhaseName,
      المحافظة: row.governorate || "—",
      "الحالة الأمنية": row.securityStatus,
      "لديه سجل": row.hasSecurityRecord ? "نعم" : "لا",
      "تاريخ التحديث": row.updatedAt
        ? new Date(row.updatedAt).toLocaleDateString("ar-EG")
        : "",
    }));

    if (dataToExport.length === 0) {
      toast({ title: "لا يوجد بيانات للتصدير" });
      return;
    }

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    worksheet["!cols"] = Object.keys(dataToExport[0]).map(() => ({ wch: 20 }));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "الحالة الأمنية");
    XLSX.writeFile(
      workbook,
      `الحالة_الأمنية_${new Date().toISOString().slice(0, 10)}.xlsx`,
    );
    toast({
      title: "تم التصدير بنجاح",
      description: `تم تصدير ${dataToExport.length} سجل من الصفحة الحالية`,
    });
  };

  const downloadSecurityTemplate = () => {
    const headers = ["الرقم العسكري", "الحالة الأمنية", "ملاحظات"];
    const example = ["123456", "متابع", "ملاحظات هنا"];
    const worksheet = XLSX.utils.aoa_to_sheet([headers, example]);
    worksheet["!cols"] = headers.map(() => ({ wch: 20 }));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "نموذج أمني");
    XLSX.writeFile(workbook, "نموذج_الحالة_الأمنية.xlsx");
  };

  const handleSecurityImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (loadEvent) => {
      try {
        const workbook = XLSX.read(loadEvent.target?.result, { type: "binary" });
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        const importedRows = XLSX.utils.sheet_to_json<Record<string, string>>(
          worksheet,
          { defval: "" },
        );

        let updated = 0;
        let errors = 0;

        for (const row of importedRows) {
          const militaryNumber = (row["الرقم العسكري"] || "").toString().trim();
          const status = (row["الحالة الأمنية"] || "").toString().trim();
          const notes = (row["ملاحظات"] || "").toString().trim();
          const soldier = soldiers.find(
            (item) => item.militaryNumber === militaryNumber,
          );

          if (
            !soldier ||
            !["متابع", "فحص", "غير متابع"].includes(status)
          ) {
            errors += 1;
            continue;
          }

          await setSecurityStatus(soldier.id, status as SecurityStatus, notes);
          updated += 1;
        }

        onDataChanged?.();
        toast({
          title: "تم الاستيراد",
          description: `تم تحديث ${updated} سجل${errors > 0 ? ` | ${errors} أخطاء` : ""}`,
        });
      } catch {
        toast({
          title: "خطأ",
          description: "تعذر قراءة الملف",
          variant: "destructive",
        });
      } finally {
        event.target.value = "";
      }
    };

    reader.readAsBinaryString(file);
  };

  return (
    <div className="space-y-6">
      <div className="bg-card border border-border rounded-2xl p-4 space-y-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <Filter className="w-4 h-4 text-primary" /> الفلاتر والبحث
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <input
              type="file"
              ref={fileInputRef}
              accept=".xlsx,.xls"
              className="hidden"
              onChange={handleSecurityImport}
            />
            <Button
              size="sm"
              variant="outline"
              className="h-8 text-xs gap-1"
              onClick={downloadSecurityTemplate}
            >
              <FileSpreadsheet className="w-3.5 h-3.5" /> تحميل نموذج
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-8 text-xs gap-1"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="w-3.5 h-3.5" /> استيراد Excel
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-8 text-xs gap-1"
              onClick={exportToExcel}
            >
              <Download className="w-3.5 h-3.5" /> تصدير Excel
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="بحث بالاسم أو الرقم العسكري..."
              className="pr-10"
            />
          </div>

          <select
            value={filterUnit}
            onChange={(e) => setFilterUnit(e.target.value)}
            className={selectClass}
          >
            <option value="">الوحدات</option>
            {SECURITY_MAIN_UNITS.map((unit) => (
              <option key={unit.id} value={unit.id}>
                {unit.name}
              </option>
            ))}
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as "" | SecurityStatus)}
            className={selectClass}
          >
            <option value="">الحالات</option>
            <option value="متابع">متابع</option>
            <option value="فحص">فحص</option>
            <option value="غير متابع">غير متابع</option>
          </select>
        </div>

        {tableError && (
          <div className="text-sm text-destructive bg-destructive/10 rounded-xl px-3 py-2">
            {tableError}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-card border border-border rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-foreground">{summaryStats.totalSoldiers}</p>
          <p className="text-xs text-muted-foreground">إجمالي</p>
        </div>
        <div className="bg-destructive/5 border border-destructive/20 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-destructive">{summaryStats.tracked}</p>
          <p className="text-xs text-destructive/70">متابع</p>
        </div>
        <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-primary">{summaryStats.underReview}</p>
          <p className="text-xs text-primary/70">فحص</p>
        </div>
        <div className="bg-accent border border-border rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-foreground">{summaryStats.notMonitored}</p>
          <p className="text-xs text-muted-foreground">غير متابع</p>
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-right p-3 font-medium text-muted-foreground">الاسم</th>
                <th className="text-right p-3 font-medium text-muted-foreground">الرقم العسكري</th>
                <th className="text-right p-3 font-medium text-muted-foreground">رقم السجل</th>
                <th className="text-right p-3 font-medium text-muted-foreground">الوحدة</th>
                <th className="text-right p-3 font-medium text-muted-foreground">المحافظة</th>
                <th className="text-right p-3 font-medium text-muted-foreground">الحالة الأمنية</th>
                <th className="text-right p-3 font-medium text-muted-foreground">آخر تحديث</th>
                <th className="text-right p-3 font-medium text-muted-foreground">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const config = statusConfig[row.securityStatus];
                const Icon = config.icon;

                return (
                  <tr
                    key={row.id}
                    className="border-b border-border/50 hover:bg-muted/20"
                  >
                    <td className="p-3 font-medium text-foreground">{row.name}</td>
                    <td className="p-3 text-muted-foreground font-mono text-xs">
                      {row.militaryNumber}
                    </td>
                    <td className="p-3 text-foreground">{row.registryNumber || "—"}</td>
                    <td className="p-3 text-foreground">{row.unit?.name || "—"}</td>
                    <td className="p-3 text-foreground">
                      {row.governorate ? (
                        <button
                          onClick={() => setFilterGovernorate(row.governorate || "")}
                          className="hover:text-primary transition-colors"
                        >
                          {row.governorate}
                        </button>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="p-3">
                      <span
                        className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg border font-medium ${config.color}`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        {row.securityStatus}
                      </span>
                    </td>
                    <td className="p-3 text-xs text-muted-foreground whitespace-nowrap">
                      {row.updatedAt
                        ? new Date(row.updatedAt).toLocaleDateString("ar-EG")
                        : "—"}
                    </td>
                    <td className="p-3">
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8 text-xs"
                          onClick={() => onOpenStatusDialog(row)}
                          disabled={tableLoading}
                        >
                          <ShieldAlert className="w-3.5 h-3.5 ml-1" />حالة
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 text-xs"
                          onClick={() => onOpenMedicalDialog(row)}
                        >
                          <Stethoscope className="w-3.5 h-3.5 ml-1" />طبية
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {!tableLoading && rows.length === 0 && (
                <tr>
                  <td colSpan={8} className="p-12 text-center text-muted-foreground">
                    لا يوجد جنود مطابقين للبحث
                  </td>
                </tr>
              )}

              {tableLoading && (
                <tr>
                  <td colSpan={8} className="p-12 text-center text-muted-foreground">
                    جاري تحميل البيانات...
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <TablePagination
          currentPage={summaryMeta.page}
          totalItems={summaryMeta.total}
          pageSize={summaryMeta.limit}
          onPageChange={setSecPage}
          onPageSizeChange={setSecPageSize}
          pageSizeOptions={[10, 25, 50, 100]}
        />
      </div>
    </div>
  );
};

export default SoldiersComponent;
