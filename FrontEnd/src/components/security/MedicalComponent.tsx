import { useMemo, useState } from "react";
import { useMedical } from "@/contexts/MedicalContext";
import { usePhases } from "@/contexts/PhasesContext";
import { useSoldiers } from "@/contexts/SoldiersContext";
import { SECURITY_MAIN_UNITS } from "./security.constants";
import TablePagination from "@/components/TablePagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import {
  Download,
  FileText,
  Filter,
  Search,
  ShieldAlert,
} from "lucide-react";
import * as XLSX from "xlsx";

const selectClass =
  "h-10 rounded-xl border border-input bg-background px-3 py-2 text-sm";

const MedicalComponent = () => {
  const { visits, dismissals } = useMedical();
  const { selectedPhaseId } = usePhases();
  const { soldiers } = useSoldiers();
  const { toast } = useToast();

  const [medFilterClinic, setMedFilterClinic] = useState("");
  const [medFilterUnit, setMedFilterUnit] = useState("");
  const [medSearchQuery, setMedSearchQuery] = useState("");
  const [medPage, setMedPage] = useState(1);
  const [medPageSize, setMedPageSize] = useState(10);
  const [medDismPage, setMedDismPage] = useState(1);
  const [medDismPageSize, setMedDismPageSize] = useState(10);

  const getUnitName = (id: string) =>
    SECURITY_MAIN_UNITS.find((unit) => String(unit.id) === String(id))?.name || "—";

  const clinicTypes = useMemo(
    () => [...new Set(visits.map((visit) => visit.clinic))],
    [visits],
  );

  const filteredVisits = useMemo(() => {
    return visits.filter((visit) => {
      const soldier = soldiers.find(
        (item) => String(item.id) === String(visit.soldierId),
      );
      if (!soldier) return false;
      if (
        selectedPhaseId &&
        String(soldier.phaseId) !== String(selectedPhaseId)
      ) {
        return false;
      }
      if (
        medSearchQuery &&
        !soldier.name.includes(medSearchQuery) &&
        !soldier.militaryNumber.includes(medSearchQuery)
      ) {
        return false;
      }
      if (medFilterClinic && visit.clinic !== medFilterClinic) {
        return false;
      }
      if (medFilterUnit && String(soldier.unitId) !== String(medFilterUnit)) {
        return false;
      }
      return true;
    });
  }, [
    visits,
    soldiers,
    selectedPhaseId,
    medSearchQuery,
    medFilterClinic,
    medFilterUnit,
  ]);

  const filteredDismissals = useMemo(() => {
    return dismissals.filter((dismissal) => {
      const soldier = soldiers.find(
        (item) => String(item.id) === String(dismissal.soldierId),
      );
      if (!soldier) return false;
      if (
        selectedPhaseId &&
        String(soldier.phaseId) !== String(selectedPhaseId)
      ) {
        return false;
      }
      if (
        medSearchQuery &&
        !soldier.name.includes(medSearchQuery) &&
        !soldier.militaryNumber.includes(medSearchQuery)
      ) {
        return false;
      }
      if (medFilterUnit && String(soldier.unitId) !== String(medFilterUnit)) {
        return false;
      }
      return true;
    });
  }, [dismissals, soldiers, selectedPhaseId, medSearchQuery, medFilterUnit]);

  const exportMedicalExcel = () => {
    const visitRows = filteredVisits.map((visit) => {
      const soldier = soldiers.find(
        (item) => String(item.id) === String(visit.soldierId),
      );
      return {
        الجندي: soldier?.name || "—",
        "الرقم العسكري": soldier?.militaryNumber || "—",
        الوحدة: soldier ? getUnitName(soldier.unitId) : "—",
        العيادة: visit.clinic,
        التاريخ: visit.date,
        التشخيص: visit.diagnosis,
        العلاج: visit.treatment,
        ملاحظات: visit.notes || "",
      };
    });

    if (!visitRows.length) {
      toast({ title: "لا يوجد بيانات" });
      return;
    }

    const workbook = XLSX.utils.book_new();
    const visitsSheet = XLSX.utils.json_to_sheet(visitRows);
    visitsSheet["!cols"] = Object.keys(visitRows[0]).map(() => ({ wch: 20 }));
    XLSX.utils.book_append_sheet(workbook, visitsSheet, "الزيارات الطبية");

    const dismissalRows = filteredDismissals.map((dismissal) => {
      const soldier = soldiers.find(
        (item) => String(item.id) === String(dismissal.soldierId),
      );
      return {
        الجندي: soldier?.name || "—",
        "الرقم العسكري": soldier?.militaryNumber || "—",
        الوحدة: soldier ? getUnitName(soldier.unitId) : "—",
        السبب: dismissal.reason,
        "التاريخ المجدول": dismissal.scheduledDate,
        النتيجة:
          dismissal.result && dismissal.result !== "pending"
            ? dismissal.result
            : "مُجدول",
        ملاحظات: dismissal.notes || "",
      };
    });

    if (dismissalRows.length > 0) {
      const dismissalSheet = XLSX.utils.json_to_sheet(dismissalRows);
      dismissalSheet["!cols"] = Object.keys(dismissalRows[0]).map(() => ({
        wch: 20,
      }));
      XLSX.utils.book_append_sheet(workbook, dismissalSheet, "اللجنة العليا");
    }

    XLSX.writeFile(
      workbook,
      `البيانات_الطبية_${new Date().toISOString().slice(0, 10)}.xlsx`,
    );
    toast({
      title: "تم التصدير",
      description: `${visitRows.length} زيارة + ${dismissalRows.length} لجنة عليا`,
    });
  };

  const visitsTotalPages = Math.ceil(filteredVisits.length / medPageSize) || 1;
  const safeMedPage = Math.min(medPage, visitsTotalPages);
  const pagedVisits = filteredVisits.slice(
    (safeMedPage - 1) * medPageSize,
    safeMedPage * medPageSize,
  );

  const dismissalsTotalPages =
    Math.ceil(filteredDismissals.length / medDismPageSize) || 1;
  const safeMedDismPage = Math.min(medDismPage, dismissalsTotalPages);
  const pagedDismissals = filteredDismissals.slice(
    (safeMedDismPage - 1) * medDismPageSize,
    safeMedDismPage * medDismPageSize,
  );

  return (
    <div className="space-y-6">
      <div className="bg-card border border-border rounded-2xl p-4 space-y-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <Filter className="w-4 h-4 text-primary" /> فلترة البيانات الطبية
          </div>
          <Button
            size="sm"
            variant="outline"
            className="h-8 text-xs gap-1"
            onClick={exportMedicalExcel}
          >
            <Download className="w-3.5 h-3.5" /> تصدير Excel
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={medSearchQuery}
              onChange={(e) => {
                setMedSearchQuery(e.target.value);
                setMedPage(1);
                setMedDismPage(1);
              }}
              placeholder="بحث بالاسم أو الرقم العسكري..."
              className="pr-10"
            />
          </div>

          <select
            value={medFilterClinic}
            onChange={(e) => {
              setMedFilterClinic(e.target.value);
              setMedPage(1);
            }}
            className={selectClass}
          >
            <option value="">العيادات</option>
            {clinicTypes.map((clinic) => (
              <option key={clinic} value={clinic}>
                {clinic}
              </option>
            ))}
          </select>

          <select
            value={medFilterUnit}
            onChange={(e) => {
              setMedFilterUnit(e.target.value);
              setMedPage(1);
              setMedDismPage(1);
            }}
            className={selectClass}
          >
            <option value="">الوحدات</option>
            {SECURITY_MAIN_UNITS.map((unit) => (
              <option key={unit.id} value={unit.id}>
                {unit.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <div className="bg-card border border-border rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-foreground">{filteredVisits.length}</p>
          <p className="text-xs text-muted-foreground">زيارة طبية</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-foreground">
            {filteredDismissals.length}
          </p>
          <p className="text-xs text-muted-foreground">لجنة عليا</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-foreground">
            {
              new Set([
                ...filteredVisits.map((visit) => String(visit.soldierId)),
                ...filteredDismissals.map((dismissal) =>
                  String(dismissal.soldierId),
                ),
              ]).size
            }
          </p>
          <p className="text-xs text-muted-foreground">جندي</p>
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-border">
          <h3 className="font-heading text-base font-bold text-foreground flex items-center gap-2">
            <FileText className="w-4 h-4 text-primary" /> الزيارات الطبية
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-right p-3 font-medium text-muted-foreground">الجندي</th>
                <th className="text-right p-3 font-medium text-muted-foreground">الرقم العسكري</th>
                <th className="text-right p-3 font-medium text-muted-foreground">الوحدة</th>
                <th className="text-right p-3 font-medium text-muted-foreground">العيادة</th>
                <th className="text-right p-3 font-medium text-muted-foreground">التاريخ</th>
                <th className="text-right p-3 font-medium text-muted-foreground">التشخيص</th>
                <th className="text-right p-3 font-medium text-muted-foreground">العلاج</th>
                <th className="text-right p-3 font-medium text-muted-foreground">ملاحظات</th>
              </tr>
            </thead>
            <tbody>
              {pagedVisits.map((visit) => {
                const soldier = soldiers.find(
                  (item) => String(item.id) === String(visit.soldierId),
                );
                return (
                  <tr key={visit.id} className="border-b border-border/50 hover:bg-muted/20">
                    <td className="p-3 font-medium text-foreground">{soldier?.name || "—"}</td>
                    <td className="p-3 text-muted-foreground font-mono text-xs">
                      {soldier?.militaryNumber || "—"}
                    </td>
                    <td className="p-3 text-foreground">
                      {soldier ? getUnitName(soldier.unitId) : "—"}
                    </td>
                    <td className="p-3">
                      <span className="text-xs px-2 py-1 rounded-lg bg-primary/10 text-primary">
                        {visit.clinic}
                      </span>
                    </td>
                    <td className="p-3 text-muted-foreground text-xs">
                      {new Date(visit.date).toLocaleDateString("ar-EG")}
                    </td>
                    <td className="p-3 text-foreground text-xs max-w-[150px] truncate">
                      {visit.diagnosis}
                    </td>
                    <td className="p-3 text-foreground text-xs max-w-[150px] truncate">
                      {visit.treatment}
                    </td>
                    <td className="p-3 text-xs text-muted-foreground max-w-[120px] truncate">
                      {visit.notes || "—"}
                    </td>
                  </tr>
                );
              })}

              {filteredVisits.length === 0 && (
                <tr>
                  <td colSpan={8} className="p-12 text-center text-muted-foreground">
                    لا توجد زيارات طبية
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <TablePagination
          currentPage={safeMedPage}
          totalItems={filteredVisits.length}
          pageSize={medPageSize}
          onPageChange={setMedPage}
          onPageSizeChange={setMedPageSize}
        />
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-border">
          <h3 className="font-heading text-base font-bold text-foreground flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-primary" /> اللجنة العليا
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-right p-3 font-medium text-muted-foreground">الجندي</th>
                <th className="text-right p-3 font-medium text-muted-foreground">الرقم العسكري</th>
                <th className="text-right p-3 font-medium text-muted-foreground">الوحدة</th>
                <th className="text-right p-3 font-medium text-muted-foreground">السبب</th>
                <th className="text-right p-3 font-medium text-muted-foreground">التاريخ المجدول</th>
                <th className="text-right p-3 font-medium text-muted-foreground">النتيجة</th>
                <th className="text-right p-3 font-medium text-muted-foreground">ملاحظات</th>
              </tr>
            </thead>
            <tbody>
              {pagedDismissals.map((dismissal) => {
                const soldier = soldiers.find(
                  (item) => String(item.id) === String(dismissal.soldierId),
                );
                return (
                  <tr
                    key={dismissal.id}
                    className="border-b border-border/50 hover:bg-muted/20"
                  >
                    <td className="p-3 font-medium text-foreground">{soldier?.name || "—"}</td>
                    <td className="p-3 text-muted-foreground font-mono text-xs">
                      {soldier?.militaryNumber || "—"}
                    </td>
                    <td className="p-3 text-foreground">
                      {soldier ? getUnitName(soldier.unitId) : "—"}
                    </td>
                    <td className="p-3 text-foreground text-xs">{dismissal.reason}</td>
                    <td className="p-3 text-muted-foreground text-xs">
                      {new Date(dismissal.scheduledDate).toLocaleDateString("ar-EG")}
                    </td>
                    <td className="p-3">
                      <span
                        className={`text-xs px-2 py-1 rounded-lg ${dismissal.result === "غير لائق" ? "bg-destructive/15 text-destructive" : dismissal.result === "لائق" ? "bg-accent text-accent-foreground" : dismissal.result && dismissal.result !== "pending" ? "bg-muted text-foreground" : "bg-primary/15 text-primary"}`}
                      >
                        {!dismissal.result || dismissal.result === "pending"
                          ? "مُجدول"
                          : dismissal.result}
                      </span>
                    </td>
                    <td className="p-3 text-xs text-muted-foreground max-w-[120px] truncate">
                      {dismissal.notes || "—"}
                    </td>
                  </tr>
                );
              })}

              {filteredDismissals.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-12 text-center text-muted-foreground">
                    لا توجد سجلات لجنة عليا
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <TablePagination
          currentPage={safeMedDismPage}
          totalItems={filteredDismissals.length}
          pageSize={medDismPageSize}
          onPageChange={setMedDismPage}
          onPageSizeChange={setMedDismPageSize}
        />
      </div>
    </div>
  );
};

export default MedicalComponent;
