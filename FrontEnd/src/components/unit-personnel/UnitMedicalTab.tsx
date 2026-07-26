// @ts-nocheck
import { useEffect, useState } from "react";
import { Activity, Calendar, ChevronLeft, ChevronRight, ClipboardList, Stethoscope, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const TARGET_CLINICS = ["خارجية", "لجنة عليا"];
const PAGE_SIZE = 10;

const buildFutureAppointments = (visit) => {
  const appointments = [];
  const addAppointment = (targetClinic, appointmentDate, source) => {
    if (!TARGET_CLINICS.includes(targetClinic) || !appointmentDate) return;
    if (appointments.some((appointment) => appointment.targetClinic === targetClinic)) return;

    appointments.push({
      ...visit,
      rowId: `${visit.id}-${source}-${targetClinic}`,
      targetClinic,
      appointmentDate,
    });
  };

  addAppointment(visit.clinic, visit.date, "clinic");
  addAppointment(visit.referredTo, getReferralDate(visit), "referral");

  return appointments;
};

const getReferralDate = (visit) => visit.referralDate || visit.date;

const isPendingReferral = (visit) => !visit.resultTreatment || !visit.resultTreatment.trim();

const UnitMedicalTab = ({
  unitSoldiers,
  visits,
  medDateFrom,
  setMedDateFrom,
  medDateTo,
  setMedDateTo,
  clinicFilter,
  setClinicFilter,
  loading,
  error,
  showUnitColumn = false,
  scopeDescription = "عرض فقط للجنود المحولين إلى الخارجية أو اللجنة العليا داخل وحدتك",
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const soldierById = new Map(unitSoldiers.map((soldier) => [String(soldier.id), soldier]));

  const pendingReferrals = visits
    .flatMap(buildFutureAppointments)
    .filter((visit) => visit.targetClinic && isPendingReferral(visit))
    .sort((left, right) => left.appointmentDate.localeCompare(right.appointmentDate));

  const filteredReferrals = pendingReferrals.filter((visit) => {
    if (medDateFrom && visit.appointmentDate < medDateFrom) return false;
    if (medDateTo && visit.appointmentDate > medDateTo) return false;
    if (clinicFilter && visit.targetClinic !== clinicFilter) return false;
    return true;
  });

  const externalCount = filteredReferrals.filter((visit) => visit.targetClinic === "خارجية").length;
  const committeeCount = filteredReferrals.filter((visit) => visit.targetClinic === "لجنة عليا").length;
  const totalPages = Math.max(1, Math.ceil(filteredReferrals.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pageStart = filteredReferrals.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const pageEnd = Math.min(safePage * PAGE_SIZE, filteredReferrals.length);
  const pagedReferrals = filteredReferrals.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const getSoldierName = (visit) => soldierById.get(String(visit.soldierId))?.name || visit.soldierName || "غير معروف";
  const getSoldierMilitaryNumber = (visit) => soldierById.get(String(visit.soldierId))?.militaryNumber || visit.soldierMilitaryNumber || "";
  const getSoldierUnitName = (visit) => soldierById.get(String(visit.soldierId))?.unit?.name || visit.soldierUnitName || "غير محدد";
  const getVisitNotes = (visit) => visit.targetClinic === "خارجية"
    ? visit.externalNotes || visit.resultNotes || "-"
    : visit.committeeNotes || visit.resultNotes || "-";

  useEffect(() => {
    setCurrentPage(1);
  }, [medDateFrom, medDateTo, clinicFilter, visits.length]);

  return (
    <div className="space-y-6">
      <div className="bg-card border border-border rounded-2xl p-4 flex flex-wrap items-end gap-4">
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-muted-foreground">من تاريخ الموعد</label>
          <Input type="date" value={medDateFrom} onChange={(event) => setMedDateFrom(event.target.value)} className="w-44" />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-muted-foreground">إلى تاريخ الموعد</label>
          <Input type="date" value={medDateTo} onChange={(event) => setMedDateTo(event.target.value)} className="w-44" />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-muted-foreground">العيادة</label>
          <select
            value={clinicFilter}
            onChange={(event) => setClinicFilter(event.target.value)}
            className="h-10 w-44 rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="">العيادات</option>
            <option value="خارجية">خارجي</option>
            <option value="لجنة عليا">لجنة عليا</option>
          </select>
        </div>
        {(medDateFrom || medDateTo || clinicFilter) && (
          <Button variant="ghost" size="sm" onClick={() => { setMedDateFrom(""); setMedDateTo(""); setClinicFilter(""); }}>
            <X className="w-4 h-4 ml-1" /> مسح الفلتر
          </Button>
        )}
        <span className="text-xs text-muted-foreground mr-auto">
          {loading ? "جاري التحميل..." : `عرض ${pageStart}-${pageEnd} من ${filteredReferrals.length} موعد منتظر`}
        </span>
      </div>

      {error && <div className="bg-destructive/10 text-destructive border border-destructive/20 rounded-xl p-3 text-sm">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-card border border-border rounded-2xl p-5 text-center">
          <p className="text-3xl font-bold text-primary">{filteredReferrals.length}</p>
          <p className="text-sm text-muted-foreground">إجمالي المواعيد المنتظرة</p>
        </div>
        <div className="bg-card border border-border rounded-2xl p-5 text-center">
          <p className="text-3xl font-bold text-emerald-500">{externalCount}</p>
          <p className="text-sm text-muted-foreground">عيادة خارجية</p>
        </div>
        <div className="bg-card border border-border rounded-2xl p-5 text-center">
          <p className="text-3xl font-bold text-amber-500">{committeeCount}</p>
          <p className="text-sm text-muted-foreground">لجنة عليا</p>
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-border flex items-center gap-2">
            <Stethoscope className="w-5 h-5 text-primary" />
            <div>
              <h3 className="font-bold">مواعيد العيادات المنتظرة</h3>
              <p className="text-xs text-muted-foreground">{scopeDescription}</p>
            </div>
          </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-right p-3 font-medium text-muted-foreground">الجندي</th>
                <th className="text-right p-3 font-medium text-muted-foreground">الرقم العسكري</th>
                {showUnitColumn && <th className="text-right p-3 font-medium text-muted-foreground">الوحدة</th>}
                <th className="text-right p-3 font-medium text-muted-foreground">العيادة</th>
                <th className="text-right p-3 font-medium text-muted-foreground">تاريخ الموعد</th>
                <th className="text-right p-3 font-medium text-muted-foreground">التشخيص / السبب</th>
                <th className="text-right p-3 font-medium text-muted-foreground">المستشفى</th>
                <th className="text-right p-3 font-medium text-muted-foreground">ملاحظات</th>
              </tr>
            </thead>
            <tbody>
              {pagedReferrals.map((visit) => {
                const Icon = visit.targetClinic === "خارجية" ? Activity : ClipboardList;
                const clinicClass = visit.targetClinic === "خارجية"
                  ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                  : "bg-amber-500/10 text-amber-500 border-amber-500/20";

                return (
                  <tr key={visit.rowId} className="border-b border-border/50 hover:bg-muted/20">
                    <td className="p-3 font-medium">{getSoldierName(visit)}</td>
                    <td className="p-3 text-xs text-muted-foreground">{getSoldierMilitaryNumber(visit)}</td>
                    {showUnitColumn && <td className="p-3 text-xs">{getSoldierUnitName(visit)}</td>}
                    <td className="p-3">
                      <span className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full border ${clinicClass}`}>
                        <Icon className="w-3 h-3" /> {visit.targetClinic}
                      </span>
                    </td>
                    <td className="p-3 text-xs">
                      <span className="inline-flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-primary" />{visit.appointmentDate}</span>
                    </td>
                    <td className="p-3 text-xs max-w-[220px] truncate">{visit.diagnosis || "-"}</td>
                    <td className="p-3 text-xs max-w-[180px] truncate">{visit.hospital || "-"}</td>
                    <td className="p-3 text-xs max-w-[220px] truncate">{getVisitNotes(visit)}</td>
                  </tr>
                );
              })}
              {!loading && filteredReferrals.length === 0 && (
                <tr>
                  <td colSpan={showUnitColumn ? 8 : 7} className="p-8 text-center text-muted-foreground">لا توجد مواعيد منتظرة للخارجية أو اللجنة العليا</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {filteredReferrals.length > PAGE_SIZE && (
          <div className="p-4 border-t border-border flex items-center justify-between gap-3">
            <Button variant="outline" size="sm" onClick={() => setCurrentPage((page) => Math.max(1, page - 1))} disabled={safePage === 1}>
              <ChevronRight className="w-4 h-4 ml-1" /> السابق
            </Button>
            <span className="text-xs text-muted-foreground">صفحة {safePage} من {totalPages}</span>
            <Button variant="outline" size="sm" onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))} disabled={safePage === totalPages}>
              التالي <ChevronLeft className="w-4 h-4 mr-1" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default UnitMedicalTab;
