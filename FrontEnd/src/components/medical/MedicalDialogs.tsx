import { useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  Check,
  ClipboardList,
  Droplets,
  Edit2,
  Eye,
  History,
  Plus,
  Search,
  Stethoscope,
  Syringe,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BloodDonationMedicalService } from "@/services/Medical/BloodDonationMedicalService";
import { SerumMedicalService } from "@/services/Medical/SerumMedicalService";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import MedDialogCustomizationPanel from "@/components/leader/MedDialogCustomizationPanel";
import { useMedDialogCustomization } from "@/components/leader/useMedDialogCustomization";
import { clinicColors, selectClass } from "./medical.shared";

const MedicalDialogs = (props: any) => {
  const {
    showAddVisit,
    setShowAddVisit,
    activeClinic,
    visitForm,
    setVisitForm,
    soldierSearch,
    setSoldierSearch,
    searchedSoldiers,
    units,
    settings,
    getSoldierName,
    getSoldierMilNum,
    getUnitName,
    getSoldierPhaseName,
    selectedPhaseId,
    getSoldierHistory,
    handleAddVisit,
    viewVisit,
    setViewVisit,
    updateVisit,
    detectReferralFromText,
    showAddDismissal,
    setShowAddDismissal,
    dismissalForm,
    setDismissalForm,
    dismissalSoldierSearch,
    setDismissalSoldierSearch,
    dismissalSearchedSoldiers,
    handleAddDismissal,
    dismissalResultId,
    setDismissalResultId,
    dismissalResultValue,
    setDismissalResultValue,
    dismissalResultNotes,
    setDismissalResultNotes,
    handleDismissalResult,
    committeeResultVisitId,
    setCommitteeResultVisitId,
    committeeResultValue,
    setCommitteeResultValue,
    committeeResultNotes,
    setCommitteeResultNotes,
    handleCommitteeVisitResult,
    emergencyResultVisitId,
    setEmergencyResultVisitId,
    emergencyResultValue,
    setEmergencyResultValue,
    emergencyResultProcedure,
    setEmergencyResultProcedure,
    emergencyResultNotes,
    setEmergencyResultNotes,
    handleEmergencyVisitResult,
    dismissals,
    historySoldierId,
    historyLoading,
    historyError,
    setHistorySoldierId,
    deleteVisit,
    deleteDismissal,
    confirm,
    toast,
    quickDialogOpen,
    setQuickDialogOpen,
    quickSoldierId,
    setQuickSoldierId,
    quickSoldierSearch,
    setQuickSoldierSearch,
    quickSearchedSoldiers,
    quickDiagnosis,
    setQuickDiagnosis,
    quickTreatment,
    setQuickTreatment,
    quickVisitDate,
    setQuickVisitDate,
    quickHospital,
    setQuickHospital,
    quickReferredTo,
    setQuickReferredTo,
    quickReferralDate,
    setQuickReferralDate,
    quickProcedure,
    setQuickProcedure,
    quickMedicalStatus,
    setQuickMedicalStatus,
    quickNotes,
    setQuickNotes,
    handleQuickAdd,
    extDialogOpen,
    setExtDialogOpen,
    extSoldierId,
    setExtSoldierId,
    extSoldierSearch,
    setExtSoldierSearch,
    extSearchedSoldiers,
    extSpecialty,
    setExtSpecialty,
    extHospital,
    setExtHospital,
    extDate,
    setExtDate,
    extProcedure,
    setExtProcedure,
    extNotes,
    setExtNotes,
    handleExtSendOut,
    extReturnVisitId,
    setExtReturnVisitId,
    extReturnSpecialty,
    setExtReturnSpecialty,
    extReturnHospital,
    setExtReturnHospital,
    extReturnResult,
    setExtReturnResult,
    extReturnProcedure,
    setExtReturnProcedure,
    extReturnNotes,
    setExtReturnNotes,
    handleExtReturn,
    visits,
    procedureOptions,
    medicalStatusOptions,
    internalMedicalStatusOptions,
    viewSerumId,
    setViewSerumId,
    serumRecords,
    phaseSoldiers,
    viewBloodId,
    setViewBloodId,
    bloodDonations,
  } = props;

  const medDialogCustom = useMedDialogCustomization();

  const getDisplayClinic = (visit: any) => (visit.clinic === "داخلية" && visit.referredTo ? visit.referredTo : visit.clinic);
  const getEditClinic = (visit: any) => visit.editClinic || visit.clinic;
  const getDisplayDate = (visit: any) => (visit.clinic === "داخلية" && visit.referredTo ? visit.referralDate || visit.date : visit.date);
  const getClinicBadgeClass = (clinic: string) => clinic === "داخلية"
    ? "bg-blue-500/10 text-blue-500 border-blue-500/20"
    : clinic === "خارجية"
      ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
      : clinic === "طوارئ"
        ? "bg-red-500/10 text-red-500 border-red-500/20"
        : "bg-amber-500/10 text-amber-500 border-amber-500/20";

  const getVisitSpecialty = (visit: any) => String(visit.diagnosis || "").split(" | ")[0] || visit.diagnosis;
  const getVisitHospital = (visit: any) => visit.hospital || String(visit.diagnosis || "").split(" | ")[1] || "";
  const getClinicNotes = (visit: any) => {
    const displayClinic = getDisplayClinic(visit);
    if (displayClinic === "خارجية") return visit.externalNotes || visit.resultNotes || "";
    if (displayClinic === "طوارئ") return visit.emergencyNotes || visit.resultNotes || "";
    if (displayClinic === "لجنة عليا") return visit.committeeNotes || visit.resultNotes || "";
    return visit.notes || "";
  };
  const getClinicNotesPatch = (visit: any, notes: string) => {
    const displayClinic = getDisplayClinic(visit);
    if (displayClinic === "خارجية") return { externalNotes: notes };
    if (displayClinic === "طوارئ") return { emergencyNotes: notes };
    if (displayClinic === "لجنة عليا") return { committeeNotes: notes };
    return { notes };
  };
  const displayValue = (value: any) => value || "—";
  const formatReferralProcedure = (target?: string, date?: string) =>
    target ? `تحويل إلى ${target}${date ? ` يوم ${String(date).slice(0, 10).split("-").join("/")}` : ""}` : "";
  const hasSettingOption = (options: string[], value?: string) =>
    Boolean(value && options.some((option) => option.trim() === value.trim()));
  const hasMedicalVisitResult = (visit: any) =>
    Boolean(String((getDisplayClinic(visit) === "داخلية" ? visit.treatment : visit.resultTreatment) || "").trim());
  const shouldShowHistoryVisit = (visit: any) =>
    visit.clinic === "داخلية" || hasMedicalVisitResult(visit);
  const getMedicalStatusOptionsId = (clinic: string) => {
    if (clinic === "داخلية") return "internal-medical-status-options";
    return "medical-status-options";
  };
  const renderVisitInfoRows = (visit: any) => {
    const displayClinic = visit.displayClinic || getDisplayClinic(visit);
    const fields = displayClinic === "خارجية"
      ? [
        { label: "العيادة", value: getVisitSpecialty(visit) },
        { label: "المستشفى", value: getVisitHospital(visit) },
        { label: "النتيجة", value: visit.resultTreatment },
        { label: "الإجراء المتخذ", value: visit.resultProcedure || visit.procedure },
      ]
      : displayClinic === "طوارئ"
        ? [
          { label: "العيادة", value: getVisitSpecialty(visit) },
          { label: "النتيجة", value: visit.resultTreatment },
          { label: "الإجراء المتخذ", value: visit.resultProcedure || visit.procedure },
          { label: "ملاحظات", value: visit.emergencyNotes || visit.resultNotes },
        ]
        : displayClinic === "لجنة عليا"
          ? [
            { label: "العيادة", value: getVisitSpecialty(visit) },
            { label: "النتيجة", value: visit.resultTreatment },
          ]
          : [
            { label: "العيادة", value: getVisitSpecialty(visit) },
            { label: "النتيجة", value: visit.treatment },
            { label: "المستشفى", value: "—" },
            { label: "الإجراء المتخذ", value: visit.procedure },
            { label: "الموقف الطبي", value: visit.medicalStatus },
            { label: "ملاحظات", value: visit.notes },
          ];

    return (
      <div className="space-y-0.5">
        {fields.map((field) => (
          <p key={field.label}>
            <span
              className="text-muted-foreground font-medium"
              style={medDialogCustom.getLabelStyle()}
            >
              {field.label}: {" "}
            </span>
            <span
              className="text-foreground"
              style={medDialogCustom.getValueStyle()}
            >
              {displayValue(field.value)}
            </span>
          </p>
        ))}
      </div>
    );
  };

  const renderPhaseMismatchNotice = (soldierId?: string) => {
    if (!soldierId || !selectedPhaseId) return null;

    const selectedPhaseName = getSoldierPhaseName(soldierId);
    if (!selectedPhaseName) return null;

    return (
      <div className="text-xs font-medium bg-amber-500/10 text-amber-600 rounded-xl px-3 py-2 border border-amber-500/20">
        هذا الجندي يتبع دفعة مختلفة: {selectedPhaseName}
      </div>
    );
  };

  const selectSoldierIfInSelectedPhase = (soldier: any, onSelect: () => void) => {
    if (!selectedPhaseId) {
      toast({ title: "اختر الدفعة أولاً", variant: "destructive" });
      return;
    }

    if (soldier.phaseId && String(soldier.phaseId) !== String(selectedPhaseId)) {
      toast({ title: "هذا الجندي ليس ضمن الدفعة المختارة", variant: "destructive" });
      return;
    }

    onSelect();
  };

  const [serumDetailRecord, setSerumDetailRecord] = useState<any | null>(null);
  const [serumDetailSoldiers, setSerumDetailSoldiers] = useState<any[]>([]);
  const [serumDetailLoading, setSerumDetailLoading] = useState(false);
  const [serumDetailError, setSerumDetailError] = useState("");
  const [bloodDetailRecord, setBloodDetailRecord] = useState<any | null>(null);
  const [bloodDetailSoldiers, setBloodDetailSoldiers] = useState<any[]>([]);
  const [bloodDetailLoading, setBloodDetailLoading] = useState(false);
  const [bloodDetailError, setBloodDetailError] = useState("");

  useEffect(() => {
    if (!viewSerumId) {
      setSerumDetailRecord(null);
      setSerumDetailSoldiers([]);
      setSerumDetailError("");
      return;
    }

    let cancelled = false;

    const loadSerumDetail = async () => {
      setSerumDetailLoading(true);
      setSerumDetailError("");

      try {
        const record = await SerumMedicalService.getById(Number(viewSerumId));

        if (!cancelled) {
          setSerumDetailRecord(record);
          setSerumDetailSoldiers(record.soldiers || []);
        }
      } catch (error) {
        if (!cancelled) {
          setSerumDetailRecord(null);
          setSerumDetailSoldiers([]);
          setSerumDetailError(error instanceof Error ? error.message : "فشل تحميل تفاصيل المصل");
        }
      } finally {
        if (!cancelled) {
          setSerumDetailLoading(false);
        }
      }
    };

    void loadSerumDetail();

    return () => {
      cancelled = true;
    };
  }, [viewSerumId]);

  useEffect(() => {
    if (!viewBloodId) {
      setBloodDetailRecord(null);
      setBloodDetailSoldiers([]);
      setBloodDetailError("");
      return;
    }

    let cancelled = false;

    const loadBloodDetail = async () => {
      setBloodDetailLoading(true);
      setBloodDetailError("");

      try {
        const record = await BloodDonationMedicalService.getById(Number(viewBloodId));

        if (!cancelled) {
          setBloodDetailRecord(record);
          setBloodDetailSoldiers(record.soldiers || []);
        }
      } catch (error) {
        if (!cancelled) {
          setBloodDetailRecord(null);
          setBloodDetailSoldiers([]);
          setBloodDetailError(error instanceof Error ? error.message : "فشل تحميل تفاصيل التبرع بالدم");
        }
      } finally {
        if (!cancelled) {
          setBloodDetailLoading(false);
        }
      }
    };

    void loadBloodDetail();

    return () => {
      cancelled = true;
    };
  }, [viewBloodId]);

  return (
    <>
      <Dialog open={!!viewSerumId} onOpenChange={() => setViewSerumId(null)}>
        <DialogContent dir="rtl" className="max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader><DialogTitle className="flex items-center gap-2"><Syringe className="w-5 h-5 text-purple-500" />تفاصيل المصل</DialogTitle></DialogHeader>
          {viewSerumId && (
            <div className="space-y-4">
              {serumDetailLoading && <div className="py-8 text-center text-sm text-muted-foreground">جاري تحميل التفاصيل...</div>}
              {!serumDetailLoading && serumDetailError && <div className="py-8 text-center text-sm text-destructive">{serumDetailError}</div>}
              {!serumDetailLoading && !serumDetailError && serumDetailRecord && (
                <>
                  <div className="bg-muted/30 rounded-xl p-3 space-y-1 text-sm">
                    <p><span className="text-muted-foreground">النوع: </span><span className="font-bold">{serumDetailRecord.serumType}</span></p>
                    <p><span className="text-muted-foreground">التاريخ: </span><span className="font-bold">{serumDetailRecord.date}</span></p>
                    {serumDetailRecord.notes && <p><span className="text-muted-foreground">ملاحظات: </span>{serumDetailRecord.notes}</p>}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-emerald-500 flex items-center gap-1 mb-2"><Check className="w-4 h-4" /> أخذوا المصل ({serumDetailSoldiers.length})</h4>
                    <div className="space-y-1 max-h-72 overflow-y-auto">
                      {serumDetailSoldiers.map((soldier: any) => <div key={soldier.id} className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/5 rounded-lg text-sm border border-emerald-500/10"><span className="font-medium">{soldier.name}</span><span className="text-xs text-muted-foreground">{soldier.militaryNumber}</span><span className="text-xs text-muted-foreground mr-auto">{units.find((unit: any) => String(unit.id) === String(soldier.unitId))?.name}</span></div>)}
                      {serumDetailSoldiers.length === 0 && <div className="py-6 text-center text-sm text-muted-foreground">لا يوجد جنود مرتبطون بهذا السجل</div>}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!viewBloodId} onOpenChange={() => setViewBloodId(null)}>
        <DialogContent dir="rtl" className="max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader><DialogTitle className="flex items-center gap-2"><Droplets className="w-5 h-5 text-red-500" />تفاصيل التبرع بالدم</DialogTitle></DialogHeader>
          {viewBloodId && (
            <div className="space-y-4">
              {bloodDetailLoading && <div className="py-8 text-center text-sm text-muted-foreground">جاري تحميل التفاصيل...</div>}
              {!bloodDetailLoading && bloodDetailError && <div className="py-8 text-center text-sm text-destructive">{bloodDetailError}</div>}
              {!bloodDetailLoading && !bloodDetailError && bloodDetailRecord && (
                <>
                  <div className="bg-muted/30 rounded-xl p-3 space-y-1 text-sm">
                    <p><span className="text-muted-foreground">التاريخ: </span><span className="font-bold">{bloodDetailRecord.date}</span></p>
                    {bloodDetailRecord.notes && <p><span className="text-muted-foreground">ملاحظات: </span>{bloodDetailRecord.notes}</p>}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-emerald-500 flex items-center gap-1 mb-2"><Check className="w-4 h-4" /> تبرعوا ({bloodDetailSoldiers.length})</h4>
                    <div className="space-y-1 max-h-72 overflow-y-auto">
                      {bloodDetailSoldiers.map((soldier: any) => <div key={soldier.id} className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/5 rounded-lg text-sm border border-emerald-500/10"><span className="font-medium">{soldier.name}</span><span className="text-xs text-muted-foreground">{soldier.militaryNumber}</span><span className="text-xs text-muted-foreground mr-auto">{soldier.unitName}</span></div>)}
                      {bloodDetailSoldiers.length === 0 && <div className="py-6 text-center text-sm text-muted-foreground">لا يوجد جنود مرتبطون بهذا السجل</div>}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={quickDialogOpen} onOpenChange={setQuickDialogOpen}>
        <DialogContent className="max-w-3xl" dir="rtl">
          <DialogHeader><DialogTitle className="flex items-center gap-2 text-primary"><Stethoscope className="w-5 h-5" />تسجيل كشف جديد<span className="text-[10px] text-muted-foreground font-normal mr-2">(اختر الجندي → التشخيص → Enter)</span></DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="relative">
              {quickSoldierId ? (
                <div className="flex items-center gap-2 h-11 bg-primary/5 border border-primary/20 rounded-xl px-3 text-sm">
                  <span className="font-medium truncate flex-1">{getSoldierName(quickSoldierId)}</span>
                  <span className="text-xs text-muted-foreground">{getSoldierMilNum(quickSoldierId)}</span>
                  <button onClick={() => { setQuickSoldierId(""); setQuickSoldierSearch(""); setTimeout(() => document.getElementById("quick-soldier-search")?.focus(), 50); }} className="text-destructive shrink-0"><X className="w-4 h-4" /></button>
                </div>
              ) : (
                <div className="relative">
                  <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input id="quick-soldier-search" value={quickSoldierSearch} onChange={(e) => setQuickSoldierSearch(e.target.value)} placeholder="ابحث عن جندي بالاسم أو الرقم العسكري..." className="rounded-xl pr-9 h-11 text-sm" autoFocus />
                  {quickSearchedSoldiers.length > 0 && (
                    <div className="absolute z-50 top-full mt-1 w-full max-h-56 overflow-y-auto border border-border rounded-xl bg-card shadow-lg">
                       {quickSearchedSoldiers.map((soldier: any) => <button key={soldier.id} onClick={() => selectSoldierIfInSelectedPhase(soldier, () => { setQuickSoldierId(soldier.id); setQuickSoldierSearch(""); setTimeout(() => document.getElementById("quick-diagnosis")?.focus(), 50); })} className="w-full flex items-center gap-2 px-3 py-2 hover:bg-muted/40 text-sm text-right transition-colors"><span className="font-medium">{soldier.name}</span><span className="text-[11px] text-muted-foreground">{soldier.militaryNumber}</span><span className="text-[11px] text-muted-foreground mr-auto">{units.find((unit: any) => String(unit.id) === String(soldier.unitId))?.name}</span></button>)}
                    </div>
                  )}
                </div>
              )}
            </div>

            {quickSoldierId && (() => {
              const { soldierVisits } = getSoldierHistory(quickSoldierId);
              return (
                <>
                  {renderPhaseMismatchNotice(quickSoldierId)}
                  {soldierVisits.length > 0 && <div className="flex items-center gap-2 flex-wrap text-[11px] text-muted-foreground"><History className="w-3 h-3" /><span>آخر الكشوفات:</span>{soldierVisits.slice(0, 3).map((visit: any) => <span key={visit.id} className={`px-1.5 py-0.5 rounded-md border border-border/50 bg-muted/30 ${clinicColors[getDisplayClinic(visit)] || ""}`}>{getDisplayClinic(visit)} • {visit.diagnosis.slice(0, 20)}{visit.diagnosis.length > 20 ? "..." : ""} ({getDisplayDate(visit)})</span>)}{soldierVisits.length > 3 && <button onClick={() => setHistorySoldierId(quickSoldierId)} className="text-primary hover:underline">+{soldierVisits.length - 3} عرض الكل</button>}</div>}
                </>
              );
            })()}

            <div className="border-t border-border" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              <div className="flex items-center gap-2">
                <label className="text-xs font-medium text-muted-foreground whitespace-nowrap">تاريخ الكشف *</label>
                <Input type="date" value={quickVisitDate} onChange={(e) => setQuickVisitDate(e.target.value)} className="rounded-xl h-10 text-xs flex-1" />
              </div>
              <select id="quick-diagnosis" value={quickDiagnosis} onChange={(e) => setQuickDiagnosis(e.target.value)} className={selectClass + " rounded-xl h-10"}><option value="">العيادة *</option>{settings.specialties.map((item: string) => <option key={item} value={item}>{item}</option>)}</select>
              <input list="internal-visit-result-options" value={quickTreatment} onChange={(e) => setQuickTreatment(e.target.value)} placeholder="النتيجة (التشخيص) *" className="rounded-xl h-10 text-xs border border-input bg-background px-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
              {quickReferredTo && <select value={quickHospital} onChange={(e) => setQuickHospital(e.target.value)} className={selectClass + " rounded-xl h-10 text-xs"}><option value="">المستشفى للتحويل (اختياري)</option>{settings.hospitals.map((item: string) => <option key={item} value={item}>{item}</option>)}</select>}
              <select value={quickReferredTo} onChange={(e) => { setQuickReferredTo(e.target.value as any); }} className={selectClass + " rounded-xl h-10 text-xs"}><option value="">تحويل إلى عيادة (اختياري)</option><option value="خارجية">↪ تحويل إلى عيادة خارجية</option><option value="طوارئ">↪ تحويل إلى طوارئ</option><option value="لجنة عليا">↪ تحويل إلى لجنة عليا</option></select>
              {quickReferredTo ? <select value={formatReferralProcedure(quickReferredTo, quickReferralDate)} disabled className={selectClass + " rounded-xl h-10 opacity-80"}><option value={formatReferralProcedure(quickReferredTo, quickReferralDate)}>{formatReferralProcedure(quickReferredTo, quickReferralDate)}</option></select> : <select value={quickProcedure} onChange={(e) => setQuickProcedure(e.target.value)} className={selectClass + " rounded-xl h-10"}><option value="">الإجراء المتخذ</option>{settings.visitResults.map((item: string) => <option key={item} value={item}>{item}</option>)}</select>}
              {quickReferredTo && <div className="flex items-center gap-2"><label className="text-xs font-medium text-muted-foreground whitespace-nowrap">تاريخ التحويل *</label><input type="date" value={quickReferralDate} onChange={(e) => setQuickReferralDate(e.target.value)} className="w-full h-10 rounded-xl border border-input bg-background px-3 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring flex-1" /></div>}
              {quickReferredTo && <div className="md:col-span-2 text-xs text-primary bg-primary/5 rounded-xl px-3 py-2 border border-primary/20">{formatReferralProcedure(quickReferredTo, quickReferralDate)}</div>}
              <input list="internal-medical-status-options" value={quickMedicalStatus} onChange={(e) => setQuickMedicalStatus(e.target.value)} placeholder="الموقف الطبي..." className="w-full h-10 rounded-xl border border-input bg-background px-3 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:col-span-2" />
            </div>
            <Input value={quickNotes} onChange={(e) => setQuickNotes(e.target.value)} placeholder="ملاحظات (اختياري)..." className="rounded-xl h-10 text-xs" onKeyDown={(e) => { if (e.key === "Enter" && quickSoldierId && quickDiagnosis) handleQuickAdd(); }} />
          </div>
          <DialogFooter className="flex-row-reverse gap-2 pt-3 border-t border-border"><Button onClick={handleQuickAdd} disabled={!quickSoldierId || !quickDiagnosis || !quickVisitDate} className="h-10 px-6"><Plus className="w-4 h-4 ml-1" />حفظ الكشف</Button><Button variant="outline" onClick={() => setQuickDialogOpen(false)} className="h-10">إلغاء</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={extDialogOpen} onOpenChange={setExtDialogOpen}>
        <DialogContent className="max-w-3xl" dir="rtl">
          <DialogHeader><DialogTitle className="flex items-center gap-2 text-emerald-600"><Activity className="w-5 h-5" />جدولة كشف خارجي<span className="text-[10px] text-muted-foreground font-normal mr-2">(اختر الجندي → العيادة → المستشفى)</span></DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="relative">
              {extSoldierId ? (
                <div className="flex items-center gap-2 h-11 bg-primary/5 border border-primary/20 rounded-xl px-3 text-sm"><span className="font-medium truncate flex-1">{getSoldierName(extSoldierId)}</span><span className="text-xs text-muted-foreground">{getSoldierMilNum(extSoldierId)}</span><button onClick={() => { setExtSoldierId(""); setExtSoldierSearch(""); setTimeout(() => document.getElementById("ext-soldier-search")?.focus(), 50); }} className="text-destructive shrink-0"><X className="w-4 h-4" /></button></div>
              ) : (
                <div className="relative">
                  <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input id="ext-soldier-search" value={extSoldierSearch} onChange={(e) => setExtSoldierSearch(e.target.value)} placeholder="ابحث باسم أو رقم عسكري..." className="rounded-xl pr-9 h-11 text-sm" autoFocus />
                   {extSearchedSoldiers.length > 0 && <div className="absolute z-50 top-full mt-1 w-full max-h-56 overflow-y-auto border border-border rounded-xl bg-card shadow-lg">{extSearchedSoldiers.map((soldier: any) => <button key={soldier.id} onClick={() => selectSoldierIfInSelectedPhase(soldier, () => { setExtSoldierId(soldier.id); setExtSoldierSearch(""); })} className="w-full flex items-center gap-2 px-3 py-2 hover:bg-muted/40 text-sm text-right transition-colors"><span className="font-medium">{soldier.name}</span><span className="text-xs text-muted-foreground">{soldier.militaryNumber}</span><span className="text-xs text-muted-foreground mr-auto">{units.find((unit: any) => String(unit.id) === String(soldier.unitId))?.name}</span></button>)}</div>}
                </div>
              )}
            </div>
            {renderPhaseMismatchNotice(extSoldierId)}
            <div className="border-t border-border" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              <select value={extSpecialty} onChange={(e) => setExtSpecialty(e.target.value)} className={selectClass + " rounded-xl h-10"}><option value="">العيادة *</option>{settings.specialties.map((item: string) => <option key={item} value={item}>{item}</option>)}</select>
              <select value={extHospital} onChange={(e) => setExtHospital(e.target.value)} className={selectClass + " rounded-xl h-10"}><option value="">المستشفى *</option>{settings.hospitals.map((item: string) => <option key={item} value={item}>{item}</option>)}</select>
              <div className="flex items-center gap-2">
                <label className="text-xs font-medium text-muted-foreground whitespace-nowrap">تاريخ الكشف الخارجي *</label>
                <Input type="date" value={extDate} onChange={(e) => setExtDate(e.target.value)} className="rounded-xl h-10 text-xs flex-1" />
              </div>
              <input list="procedure-options" value={extProcedure} onChange={(e) => setExtProcedure(e.target.value)} placeholder="الإجراء المتخذ..." className="rounded-xl h-10 text-xs border border-input bg-background px-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
            </div>
            <Input value={extNotes} onChange={(e) => setExtNotes(e.target.value)} placeholder="ملاحظات (اختياري)..." className="rounded-xl h-10 text-xs" />
          </div>
          <DialogFooter className="flex-row-reverse gap-2 pt-3 border-t border-border"><Button onClick={handleExtSendOut} disabled={!extSoldierId || !extHospital || !extSpecialty} className="h-10 px-6 bg-emerald-600 hover:bg-emerald-700"><Plus className="w-4 h-4 ml-1" />جدولة الكشف</Button><Button variant="outline" onClick={() => setExtDialogOpen(false)} className="h-10">إلغاء</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!extReturnVisitId} onOpenChange={() => setExtReturnVisitId(null)}>
        <DialogContent className="max-w-3xl" dir="rtl">
          <DialogHeader><DialogTitle className="flex items-center gap-2 text-emerald-600"><Check className="w-5 h-5" />تسجيل نتيجة الكشف<span className="text-[10px] text-muted-foreground font-normal mr-2">(الإجراء → النتيجة)</span></DialogTitle></DialogHeader>
          {extReturnVisitId && (() => {
            const visit = visits.find((item: any) => item.id === extReturnVisitId);
            if (!visit) return null;
            return (
              <>
                <div className="space-y-3">
                  <div className="flex items-center gap-2 h-11 bg-primary/5 border border-primary/20 rounded-xl px-3 text-sm"><span className="font-medium truncate flex-1">{getSoldierName(visit.soldierId)}</span><span className="text-xs text-muted-foreground">{getSoldierMilNum(visit.soldierId)}</span><span className="text-xs text-muted-foreground">|</span><span className="text-xs text-muted-foreground">{visit.diagnosis.includes(" | ") ? visit.diagnosis.split(" | ")[0] : visit.diagnosis}</span><span className="text-xs text-muted-foreground">·</span><span className="text-xs text-muted-foreground">{visit.diagnosis.includes(" | ") ? visit.diagnosis.split(" | ")[1] : "—"}</span><span className="text-xs text-muted-foreground">·</span><span className="text-xs text-muted-foreground">{visit.date}</span></div>
                  <div className="border-t border-border" />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <select value={extReturnSpecialty} onChange={(e) => setExtReturnSpecialty(e.target.value)} className={selectClass + " rounded-xl h-10"}><option value="">العيادة</option>{settings.specialties.map((item: string) => <option key={item} value={item}>{item}</option>)}</select>
                    <select value={extReturnHospital} onChange={(e) => setExtReturnHospital(e.target.value)} className={selectClass + " rounded-xl h-10"}><option value="">المستشفى</option>{settings.hospitals.map((item: string) => <option key={item} value={item}>{item}</option>)}</select>
                    <select value={extReturnProcedure} onChange={(e) => setExtReturnProcedure(e.target.value)} className={selectClass + " rounded-xl h-10"}><option value="">الإجراء المتخذ</option>{settings.visitResults.map((item: string) => <option key={item} value={item}>{item}</option>)}</select>
                    <input value={extReturnResult} onChange={(e) => setExtReturnResult(e.target.value)} placeholder="النتيجة (التشخيص) *" className="rounded-xl h-10 text-xs border border-input bg-background px-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
                  </div>
                  <Input value={extReturnNotes} onChange={(e) => setExtReturnNotes(e.target.value)} placeholder="ملاحظات (اختياري)..." className="rounded-xl h-10 text-xs" />
                </div>
                <DialogFooter className="flex-row-reverse gap-2 pt-3 border-t border-border"><Button onClick={handleExtReturn} disabled={!extReturnResult} className="h-10 px-6 bg-emerald-600 hover:bg-emerald-700"><Check className="w-4 h-4 ml-1" />تسجيل النتيجة</Button><Button variant="outline" onClick={() => setExtReturnVisitId(null)} className="h-10">إلغاء</Button></DialogFooter>
              </>
            );
          })()}
        </DialogContent>
      </Dialog>

      <Dialog open={showAddVisit} onOpenChange={setShowAddVisit}>
        <DialogContent className="max-w-3xl" dir="rtl">
          <DialogHeader><DialogTitle className={`flex items-center gap-2 ${activeClinic === "طوارئ" ? "text-red-500" : "text-primary"}`}>{activeClinic === "طوارئ" ? <AlertTriangle className="w-5 h-5" /> : <Stethoscope className="w-5 h-5" />}تسجيل كشف جديد - {activeClinic}<span className="text-[10px] text-muted-foreground font-normal mr-2">(اختر الجندي → العيادة → النتيجة)</span></DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="relative">
              {visitForm.soldierId ? (
                <div className="flex items-center gap-2 h-11 bg-primary/5 border border-primary/20 rounded-xl px-3 text-sm"><span className="font-medium truncate flex-1">{getSoldierName(visitForm.soldierId)}</span><span className="text-xs text-muted-foreground">{getSoldierMilNum(visitForm.soldierId)}</span><button onClick={() => { setVisitForm({ ...visitForm, soldierId: "" }); setSoldierSearch(""); }} className="text-destructive shrink-0"><X className="w-4 h-4" /></button></div>
              ) : (
                <div className="relative">
                  <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input value={soldierSearch} onChange={(e) => setSoldierSearch(e.target.value)} placeholder="ابحث باسم أو رقم عسكري..." className="rounded-xl pr-9 h-11 text-sm" autoFocus />
                   {searchedSoldiers.length > 0 && soldierSearch.length >= 2 && <div className="absolute z-50 top-full mt-1 w-full max-h-56 overflow-y-auto border border-border rounded-xl bg-card shadow-lg">{searchedSoldiers.map((soldier: any) => <button key={soldier.id} onClick={() => selectSoldierIfInSelectedPhase(soldier, () => { setVisitForm({ ...visitForm, soldierId: soldier.id }); setSoldierSearch(""); })} className="w-full flex items-center gap-2 px-3 py-2 hover:bg-muted/40 text-sm text-right transition-colors"><span className="font-medium">{soldier.name}</span><span className="text-[11px] text-muted-foreground">{soldier.militaryNumber}</span><span className="text-[11px] text-muted-foreground mr-auto">{units.find((unit: any) => String(unit.id) === String(soldier.unitId))?.name}</span></button>)}</div>}
                </div>
              )}
            </div>

            {visitForm.soldierId && (() => {
              const { soldierVisits } = getSoldierHistory(visitForm.soldierId);
              return (
                <>
                  {renderPhaseMismatchNotice(visitForm.soldierId)}
                  {soldierVisits.length > 0 && <div className="flex items-center gap-2 flex-wrap text-[11px] text-muted-foreground"><History className="w-3 h-3" /><span>آخر الكشوفات:</span>{soldierVisits.slice(0, 3).map((visit: any) => <span key={visit.id} className={`px-1.5 py-0.5 rounded-md border border-border/50 bg-muted/30 ${clinicColors[getDisplayClinic(visit)] || ""}`}>{getDisplayClinic(visit)} • {visit.diagnosis.slice(0, 20)}{visit.diagnosis.length > 20 ? "..." : ""} ({getDisplayDate(visit)})</span>)}</div>}
                </>
              );
            })()}

            <div className="border-t border-border" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              <div className="flex items-center gap-2">
                <label className="text-xs font-medium text-muted-foreground whitespace-nowrap">تاريخ الكشف *</label>
                <Input type="date" value={visitForm.date} onChange={(e) => setVisitForm({ ...visitForm, date: e.target.value })} className="rounded-xl h-10 text-xs flex-1" />
              </div>
              <select value={visitForm.diagnosis} onChange={(e) => setVisitForm({ ...visitForm, diagnosis: e.target.value })} className={selectClass + " rounded-xl h-10"}><option value="">العيادة *</option>{settings.specialties.map((item: string) => <option key={item} value={item}>{item}</option>)}</select>
              {activeClinic === "داخلية" ? <input list="internal-visit-result-options" value={visitForm.treatment} onChange={(e) => setVisitForm({ ...visitForm, treatment: e.target.value })} placeholder="النتيجة (التشخيص) *" className="rounded-xl h-10 text-xs border border-input bg-background px-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" /> : <select value={visitForm.treatment} onChange={(e) => setVisitForm({ ...visitForm, treatment: e.target.value })} className={selectClass + " rounded-xl h-10"}><option value="">النتيجة *</option>{settings.visitResults.map((item: string) => <option key={item} value={item}>{item}</option>)}</select>}
              {activeClinic !== "داخلية" && <select value={visitForm.hospital} onChange={(e) => setVisitForm({ ...visitForm, hospital: e.target.value })} className={selectClass + " rounded-xl h-10 text-xs"}><option value="">المستشفى (اختياري)</option>{settings.hospitals.map((item: string) => <option key={item} value={item}>{item}</option>)}</select>}
              {activeClinic === "داخلية" ? <select value={visitForm.procedure} onChange={(e) => setVisitForm({ ...visitForm, procedure: e.target.value })} className={selectClass + " rounded-xl h-10 md:col-span-2"}><option value="">الإجراء المتخذ</option>{settings.visitResults.map((item: string) => <option key={item} value={item}>{item}</option>)}</select> : <input list="procedure-options" value={visitForm.procedure} onChange={(e) => setVisitForm({ ...visitForm, procedure: e.target.value })} placeholder="الإجراء المتخذ..." className="w-full h-10 rounded-xl border border-input bg-background px-3 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:col-span-2" />}
              <input list={getMedicalStatusOptionsId(activeClinic)} value={visitForm.medicalStatus} onChange={(e) => setVisitForm({ ...visitForm, medicalStatus: e.target.value })} placeholder="الموقف الطبي..." className="w-full h-10 rounded-xl border border-input bg-background px-3 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:col-span-2" />
            </div>
            <Input value={visitForm.notes} onChange={(e) => setVisitForm({ ...visitForm, notes: e.target.value })} placeholder="ملاحظات (اختياري)..." className="rounded-xl h-10 text-xs" />
          </div>
          <DialogFooter className="flex-row-reverse gap-2 pt-3 border-t border-border"><Button onClick={handleAddVisit} disabled={!visitForm.soldierId || !visitForm.diagnosis} className="h-10 px-6"><Plus className="w-4 h-4 ml-1" />تسجيل الكشف</Button><Button variant="outline" onClick={() => setShowAddVisit(false)} className="h-10">إلغاء</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!viewVisit} onOpenChange={() => setViewVisit(null)}>
        <DialogContent dir="rtl" className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle className="flex items-center gap-2 text-primary"><Eye className="w-5 h-5" />تفاصيل الكشف / تعديل{viewVisit && <span className="text-[10px] text-muted-foreground font-normal mr-2">({viewVisit.clinic})</span>}</DialogTitle></DialogHeader>
          {viewVisit && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 h-11 bg-primary/5 border border-primary/20 rounded-xl px-3 text-sm"><span className="font-medium truncate flex-1">{getSoldierName(viewVisit.soldierId)}</span><span className="text-xs text-muted-foreground">{getSoldierMilNum(viewVisit.soldierId)}</span><span className="text-xs text-muted-foreground">{getUnitName(viewVisit.soldierId)}</span><span className={`text-xs font-bold px-2 py-0.5 rounded-md border border-border/50 bg-muted/30 ${clinicColors[viewVisit.clinic]}`}>{viewVisit.clinic}</span></div>
              {viewVisit.referredTo && <div className="text-xs font-bold bg-primary/10 text-primary rounded-lg px-3 py-2">↪ تحويل إلى {viewVisit.referredTo}</div>}
              <div className="border-t border-border" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <div className="flex items-center gap-2">
                  <label className="text-xs font-medium text-muted-foreground whitespace-nowrap">تاريخ الكشف *</label>
                  <Input type="date" value={viewVisit.date} onChange={(e) => setViewVisit({ ...viewVisit, date: e.target.value })} className="rounded-xl h-10 text-xs flex-1" />
                </div>
                <select value={viewVisit.diagnosis} onChange={(e) => setViewVisit({ ...viewVisit, diagnosis: e.target.value })} className={selectClass + " rounded-xl h-10"}><option value="">العيادة *</option>{settings.specialties.map((item: string) => <option key={item} value={item}>{item}</option>)}</select>
                {getEditClinic(viewVisit) === "داخلية" ? <input list="internal-visit-result-options" value={viewVisit.treatment || ""} onChange={(e) => setViewVisit({ ...viewVisit, treatment: e.target.value })} placeholder="النتيجة (التشخيص)" className="rounded-xl h-10 text-xs border border-input bg-background px-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" /> : <input value={viewVisit.resultTreatment || ""} onChange={(e) => setViewVisit({ ...viewVisit, resultTreatment: e.target.value })} placeholder="النتيجة" className="rounded-xl h-10 text-xs border border-input bg-background px-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />}
                {getEditClinic(viewVisit) !== "داخلية" && <select value={viewVisit.hospital || ""} onChange={(e) => setViewVisit({ ...viewVisit, hospital: e.target.value })} className={selectClass + " rounded-xl h-10 text-xs"}><option value="">المستشفى (اختياري)</option>{settings.hospitals.map((item: string) => <option key={item} value={item}>{item}</option>)}</select>}
                {viewVisit.clinic === "داخلية" && <select value={viewVisit.referredTo || ""} onChange={(e) => setViewVisit({ ...viewVisit, referredTo: (e.target.value as any) || undefined })} className={selectClass + " rounded-xl h-10 text-xs md:col-span-2"}><option value="">تحويل إلى عيادة (اختياري)</option><option value="خارجية">↪ تحويل إلى عيادة خارجية</option><option value="طوارئ">↪ تحويل إلى طوارئ</option><option value="لجنة عليا">↪ تحويل إلى لجنة عليا</option></select>}
                {getEditClinic(viewVisit) === "داخلية" ? (viewVisit.referredTo ? <select value={formatReferralProcedure(viewVisit.referredTo, viewVisit.referralDate || viewVisit.date)} disabled className={selectClass + " rounded-xl h-10 md:col-span-2 opacity-80"}><option value={formatReferralProcedure(viewVisit.referredTo, viewVisit.referralDate || viewVisit.date)}>{formatReferralProcedure(viewVisit.referredTo, viewVisit.referralDate || viewVisit.date)}</option></select> : <select value={viewVisit.procedure || ""} onChange={(e) => setViewVisit({ ...viewVisit, procedure: e.target.value })} className={selectClass + " rounded-xl h-10 md:col-span-2"}><option value="">الإجراء المتخذ</option>{viewVisit.procedure && !hasSettingOption(settings.visitResults, viewVisit.procedure) && <option value={viewVisit.procedure}>{viewVisit.procedure}</option>}{settings.visitResults.map((item: string) => <option key={item} value={item}>{item}</option>)}</select>) : <select value={viewVisit.resultProcedure || ""} onChange={(e) => setViewVisit({ ...viewVisit, resultProcedure: e.target.value })} className={selectClass + " rounded-xl h-10 md:col-span-2"}><option value="">الإجراء المتخذ</option>{viewVisit.resultProcedure && !hasSettingOption(settings.visitResults, viewVisit.resultProcedure) && <option value={viewVisit.resultProcedure}>{viewVisit.resultProcedure}</option>}{settings.visitResults.map((item: string) => <option key={item} value={item}>{item}</option>)}</select>}
                {getEditClinic(viewVisit) !== "خارجية" && <input list={getMedicalStatusOptionsId(getEditClinic(viewVisit))} value={getEditClinic(viewVisit) === "داخلية" ? viewVisit.medicalStatus || "" : viewVisit.resultMedicalStatus || ""} onChange={(e) => setViewVisit(getEditClinic(viewVisit) === "داخلية" ? { ...viewVisit, medicalStatus: e.target.value } : { ...viewVisit, resultMedicalStatus: e.target.value })} placeholder="الموقف الطبي..." className="w-full h-10 rounded-xl border border-input bg-background px-3 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:col-span-2" />}
              </div>
              <Input value={getEditClinic(viewVisit) === "داخلية" ? viewVisit.notes || "" : getClinicNotes(viewVisit)} onChange={(e) => setViewVisit(getEditClinic(viewVisit) === "داخلية" ? { ...viewVisit, notes: e.target.value } : { ...viewVisit, ...getClinicNotesPatch(viewVisit, e.target.value) })} placeholder="ملاحظات (اختياري)..." className="rounded-xl h-10 text-xs" />
            </div>
          )}
          <DialogFooter className="flex-row-reverse gap-2 pt-3 border-t border-border"><Button onClick={async () => { if (!viewVisit) return; const editClinic = getEditClinic(viewVisit); const isInternalEdit = editClinic === "داخلية"; const isInternalVisit = viewVisit.clinic === "داخلية"; const referral = isInternalVisit ? (viewVisit.referredTo || detectReferralFromText(viewVisit.procedure) || detectReferralFromText(viewVisit.medicalStatus) || undefined) : viewVisit.referredTo; const internalProcedure = referral ? formatReferralProcedure(referral, viewVisit.referralDate || viewVisit.date) : viewVisit.procedure; await updateVisit(viewVisit.id, { date: viewVisit.date, diagnosis: viewVisit.diagnosis, treatment: isInternalEdit ? viewVisit.treatment : undefined, resultTreatment: isInternalEdit ? undefined : viewVisit.resultTreatment, hospital: isInternalEdit ? undefined : viewVisit.hospital, referredTo: referral, procedure: isInternalEdit ? internalProcedure : undefined, resultProcedure: isInternalEdit ? undefined : viewVisit.resultProcedure, ...(editClinic !== "خارجية" ? (isInternalEdit ? { medicalStatus: viewVisit.medicalStatus } : { resultMedicalStatus: viewVisit.resultMedicalStatus }) : {}), ...(isInternalEdit ? { notes: viewVisit.notes } : getClinicNotesPatch(viewVisit, getClinicNotes(viewVisit))) }); toast({ title: "تم حفظ التعديلات" }); setViewVisit(null); }} className="h-10 px-6"><Plus className="w-4 h-4 ml-1" />حفظ التعديلات</Button><Button variant="outline" onClick={() => setViewVisit(null)} className="h-10">إغلاق</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showAddDismissal} onOpenChange={setShowAddDismissal}>
        <DialogContent className="max-w-3xl" dir="rtl">
          <DialogHeader><DialogTitle className="flex items-center gap-2 text-amber-500"><ClipboardList className="w-5 h-5" />تحديد موعد لجنة رفت<span className="text-[10px] text-muted-foreground font-normal mr-2">(اختر الجندي → الموعد → السبب)</span></DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="relative">
              {dismissalForm.soldierId ? (
                <div className="flex items-center gap-2 h-11 bg-primary/5 border border-primary/20 rounded-xl px-3 text-sm"><span className="font-medium truncate flex-1">{getSoldierName(dismissalForm.soldierId)}</span><span className="text-xs text-muted-foreground">{getSoldierMilNum(dismissalForm.soldierId)}</span><button onClick={() => { setDismissalForm({ ...dismissalForm, soldierId: "" }); setDismissalSoldierSearch(""); }} className="text-destructive shrink-0"><X className="w-4 h-4" /></button></div>
              ) : (
                <div className="relative">
                  <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input value={dismissalSoldierSearch} onChange={(e) => setDismissalSoldierSearch(e.target.value)} placeholder="ابحث باسم أو رقم عسكري..." className="rounded-xl pr-9 h-11 text-sm" autoFocus />
                   {dismissalSearchedSoldiers.length > 0 && dismissalSoldierSearch.length >= 2 && <div className="absolute z-50 top-full mt-1 w-full max-h-56 overflow-y-auto border border-border rounded-xl bg-card shadow-lg">{dismissalSearchedSoldiers.map((soldier: any) => <button key={soldier.id} onClick={() => selectSoldierIfInSelectedPhase(soldier, () => { setDismissalForm({ ...dismissalForm, soldierId: soldier.id }); setDismissalSoldierSearch(""); })} className="w-full flex items-center gap-2 px-3 py-2 hover:bg-muted/40 text-sm text-right transition-colors"><span className="font-medium">{soldier.name}</span><span className="text-[11px] text-muted-foreground">{soldier.militaryNumber}</span><span className="text-[11px] text-muted-foreground mr-auto">{units.find((unit: any) => String(unit.id) === String(soldier.unitId))?.name}</span></button>)}</div>}
                </div>
              )}
            </div>
            {renderPhaseMismatchNotice(dismissalForm.soldierId)}
            <div className="border-t border-border" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              <Input type="date" value={dismissalForm.scheduledDate} onChange={(e) => setDismissalForm({ ...dismissalForm, scheduledDate: e.target.value })} className="rounded-xl h-10 text-xs" placeholder="موعد اللجنة" />
              <select value={dismissalForm.reason} onChange={(e) => setDismissalForm({ ...dismissalForm, reason: e.target.value })} className={selectClass + " rounded-xl h-10"}><option value="">سبب الرفت *</option>{settings.dismissalReasons.map((item: string) => <option key={item} value={item}>{item}</option>)}</select>
            </div>
            <Input value={dismissalForm.notes} onChange={(e) => setDismissalForm({ ...dismissalForm, notes: e.target.value })} placeholder="ملاحظات (اختياري)..." className="rounded-xl h-10 text-xs" />
          </div>
          <DialogFooter className="flex-row-reverse gap-2 pt-3 border-t border-border"><Button onClick={handleAddDismissal} disabled={!dismissalForm.soldierId || !dismissalForm.scheduledDate || !dismissalForm.reason} className="h-10 px-6"><Plus className="w-4 h-4 ml-1" />تحديد الموعد</Button><Button variant="outline" onClick={() => setShowAddDismissal(false)} className="h-10">إلغاء</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!dismissalResultId} onOpenChange={() => setDismissalResultId(null)}>
        <DialogContent dir="rtl" className="max-w-md">
          <DialogHeader><DialogTitle>تسجيل نتيجة اللجنة</DialogTitle></DialogHeader>
          {dismissalResultId && (() => {
            const dismissal = dismissals.find((item: any) => item.id === dismissalResultId);
            if (!dismissal) return null;
            return (
              <div className="space-y-4">
                <div className="bg-muted/30 rounded-xl p-3 space-y-1 text-sm">
                  <p><span className="text-muted-foreground">الجندي: </span><span className="font-bold">{getSoldierName(dismissal.soldierId)}</span></p>
                  <p><span className="text-muted-foreground">الرقم العسكري: </span>{getSoldierMilNum(dismissal.soldierId)}</p>
                  <p><span className="text-muted-foreground">موعد اللجنة: </span>{dismissal.scheduledDate}</p>
                  <p><span className="text-muted-foreground">السبب: </span>{dismissal.reason}</p>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">النتيجة *</label>
                  <select value={dismissalResultValue} onChange={(e) => setDismissalResultValue(e.target.value)} className={selectClass}>{settings.dismissalResults.map((item: string) => <option key={item} value={item}>{item}{item === "غير لائق" ? " (رفت)" : item === "لائق" ? " (لم يُرفت)" : ""}</option>)}</select>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">ملاحظات</label>
                  <textarea value={dismissalResultNotes} onChange={(e) => setDismissalResultNotes(e.target.value)} placeholder="ملاحظات النتيجة..." rows={2} className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm resize-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
                </div>
                <Button onClick={handleDismissalResult} className="w-full">تسجيل النتيجة</Button>
              </div>
            );
          })()}
        </DialogContent>
      </Dialog>

      <Dialog open={!!committeeResultVisitId} onOpenChange={() => setCommitteeResultVisitId(null)}>
        <DialogContent dir="rtl" className="max-w-md overflow-hidden border-primary/20">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-primary">
              <ClipboardList className="w-5 h-5" /> تسجيل نتيجة اللجنة
            </DialogTitle>
          </DialogHeader>
          {committeeResultVisitId && (() => {
            const visit = visits.find((item: any) => item.id === committeeResultVisitId);
            if (!visit) return null;

            return (
              <div className="space-y-4">
                <div className="rounded-2xl border border-border/60 bg-muted/30 p-4 text-sm space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">الجندي</span>
                    <span className="font-bold text-foreground">{getSoldierName(visit.soldierId)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">الرقم العسكري</span>
                    <span className="font-mono text-primary">{getSoldierMilNum(visit.soldierId)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">موعد اللجنة</span>
                    <span>{visit.referralDate || visit.date}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">السبب</span>
                    <span>{visit.diagnosis || "تحويل إلى لجنة عليا"}</span>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm text-muted-foreground">النتيجة *</label>
                  <select value={committeeResultValue} onChange={(e) => setCommitteeResultValue(e.target.value)} className={selectClass}>{settings.dismissalResults.map((item: string) => <option key={item} value={item}>{item}{item === "غير لائق" ? " (رفت)" : item === "لائق" ? " (لم يُرفت)" : ""}</option>)}</select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm text-muted-foreground">ملاحظات</label>
                  <textarea value={committeeResultNotes} onChange={(e) => setCommitteeResultNotes(e.target.value)} placeholder="ملاحظات النتيجة..." rows={3} className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm resize-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
                </div>
                <Button onClick={handleCommitteeVisitResult} disabled={!committeeResultValue} className="w-full h-11 bg-cyan-500 text-slate-950 hover:bg-cyan-400">تسجيل النتيجة</Button>
              </div>
            );
          })()}
        </DialogContent>
      </Dialog>

      <Dialog open={!!emergencyResultVisitId} onOpenChange={() => setEmergencyResultVisitId(null)}>
        <DialogContent dir="rtl" className="max-w-md overflow-hidden border-red-500/20">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-500">
              <AlertTriangle className="w-5 h-5" /> تسجيل نتيجة الطوارئ
            </DialogTitle>
          </DialogHeader>
          {emergencyResultVisitId && (() => {
            const visit = visits.find((item: any) => item.id === emergencyResultVisitId);
            if (!visit) return null;

            return (
              <div className="space-y-4">
                <div className="rounded-2xl border border-border/60 bg-muted/30 p-4 text-sm space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">الجندي</span>
                    <span className="font-bold text-foreground">{getSoldierName(visit.soldierId)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">الرقم العسكري</span>
                    <span className="font-mono text-primary">{getSoldierMilNum(visit.soldierId)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">تاريخ الطوارئ</span>
                    <span>{visit.referralDate || visit.date}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">العيادة</span>
                    <span>{visit.diagnosis || "طوارئ"}</span>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm text-muted-foreground">النتيجة *</label>
                  <input value={emergencyResultValue} onChange={(e) => setEmergencyResultValue(e.target.value)} placeholder="اكتب النتيجة..." className="w-full h-10 rounded-xl border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm text-muted-foreground">الإجراء المتخذ</label>
                  <select value={emergencyResultProcedure} onChange={(e) => setEmergencyResultProcedure(e.target.value)} className={selectClass}><option value="">اختر الإجراء المتخذ</option>{emergencyResultProcedure && !hasSettingOption(settings.visitResults, emergencyResultProcedure) && <option value={emergencyResultProcedure}>{emergencyResultProcedure}</option>}{settings.visitResults.map((item: string) => <option key={item} value={item}>{item}</option>)}</select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm text-muted-foreground">ملاحظات</label>
                  <textarea value={emergencyResultNotes} onChange={(e) => setEmergencyResultNotes(e.target.value)} placeholder="ملاحظات النتيجة..." rows={3} className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm resize-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
                </div>
                <Button onClick={handleEmergencyVisitResult} disabled={!emergencyResultValue} className="w-full h-11 bg-red-500 text-white hover:bg-red-600">تسجيل النتيجة</Button>
              </div>
            );
          })()}
        </DialogContent>
      </Dialog>

      <Dialog open={!!historySoldierId} onOpenChange={() => setHistorySoldierId(null)}>
        <DialogContent dir="rtl" className="max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-start justify-between gap-2">
              <div>
                <DialogTitle className="flex items-center gap-2">
                  <Stethoscope className="w-5 h-5 text-primary" />
                  السجل الطبي - {historySoldierId ? getSoldierName(historySoldierId) : ""}
                </DialogTitle>
                {historySoldierId && <p className="text-xs text-muted-foreground mt-1">{getSoldierMilNum(historySoldierId)} • {getUnitName(historySoldierId)}</p>}
              </div>
              <MedDialogCustomizationPanel
                config={medDialogCustom.config}
                update={medDialogCustom.update}
                reset={medDialogCustom.reset}
              />
            </div>
          </DialogHeader>
          {historySoldierId && (() => {
            const { soldierVisits: rawSoldierVisits, soldierDismissals } = getSoldierHistory(historySoldierId);
            const soldierVisits = rawSoldierVisits
              .flatMap((visit: any) => {
                const referredTo = visit.referredTo || "";
                const baseVisit = {
                  ...visit,
                  displayClinic: visit.clinic,
                  displayDate: visit.date,
                };
                if (!referredTo || referredTo === visit.clinic) return [baseVisit];
                if (!hasMedicalVisitResult(visit)) return [baseVisit];

                return [
                  baseVisit,
                  {
                    ...visit,
                    id: `${visit.id}-referral-${referredTo}`,
                    clinic: referredTo,
                    displayClinic: referredTo,
                    displayDate: visit.date,
                    procedure: visit.resultProcedure || visit.procedure,
                    medicalStatus: getDisplayClinic(visit) === "خارجية" ? undefined : visit.resultMedicalStatus || visit.medicalStatus,
                    externalNotes: visit.externalNotes || visit.resultNotes,
                    emergencyNotes: visit.emergencyNotes || visit.resultNotes,
                    committeeNotes: visit.committeeNotes || visit.resultNotes,
                    notes: undefined,
                    originalVisit: visit,
                    referredFrom: visit.clinic,
                  },
                ];
              })
              .filter(shouldShowHistoryVisit)
              .sort((left: any, right: any) => new Date(right.displayDate || right.date).getTime() - new Date(left.displayDate || left.date).getTime());
            if (historyLoading) {
              return <p className="text-center text-muted-foreground py-8">جاري تحميل السجل الطبي الكامل...</p>;
            }
            if (historyError) {
              return <p className="text-center text-destructive py-8">تعذر تحميل السجل الطبي الكامل. حاول مرة أخرى.</p>;
            }
            if (soldierVisits.length === 0 && soldierDismissals.length === 0) {
              return <p className="text-center text-muted-foreground py-8">لا يوجد سجل طبي لهذا الجندي</p>;
            }

            return (
              <div className="space-y-5">
                {soldierVisits.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-sm font-bold text-foreground flex items-center gap-2"><Stethoscope className="w-4 h-4 text-primary" />الكشوفات ({soldierVisits.length})</h4>
                    <div className="grid gap-2.5" style={medDialogCustom.getGridStyle()}>
                      {soldierVisits.map((visit: any) => {
                        const displayClinic = visit.displayClinic || getDisplayClinic(visit);
                        const displayDate = visit.displayDate || getDisplayDate(visit);
                        const editableVisit = visit.originalVisit || visit;

                        return (
                          <div key={visit.id} className="bg-muted/30 border border-border/50 rounded-xl p-3 space-y-1.5 relative group">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1 flex-wrap">
                                <span className={`font-bold px-2 py-0.5 rounded-full border ${getClinicBadgeClass(displayClinic)}`} style={medDialogCustom.getClinicStyle()}>{displayClinic}</span>
                                {visit.referredFrom && <span className="text-[11px] text-primary font-medium">محول من {visit.referredFrom}</span>}
                              </div>
                              <div className="flex items-center gap-1">
                                <span className="text-[10px] text-muted-foreground">
                                  {displayDate}
                                </span>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-6 w-6 p-0"
                                  onClick={() => {
                                    setViewVisit(editableVisit);
                                    setHistorySoldierId(null);
                                  }}
                                >
                                  <Edit2 className="w-3 h-3" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-6 w-6 p-0"
                                  onClick={() =>
                                    confirm({
                                      description:
                                        "هل أنت متأكد من حذف هذه الزيارة؟",
                                      onConfirm: async () => {
                                        await deleteVisit(editableVisit.id);
                                        toast({ title: "تم الحذف" });
                                      },
                                    })
                                  }
                                >
                                  <Trash2 className="w-3 h-3 text-destructive" />
                                </Button>
                              </div>
                            </div>
                            {renderVisitInfoRows(visit)}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {soldierDismissals.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-sm font-bold text-foreground flex items-center gap-2"><ClipboardList className="w-4 h-4 text-amber-500" />لجان الرفت ({soldierDismissals.length})</h4>
                    <div className="grid gap-2.5" style={medDialogCustom.getGridStyle()}>
                      {soldierDismissals.map((dismissal: any) => (
                        <div key={dismissal.id} className="bg-muted/30 border border-border/50 rounded-xl p-3 space-y-1.5">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <span className="text-[10px] text-muted-foreground">موعد: {dismissal.scheduledDate}</span>
                            <div className="flex items-center gap-1">
                              {(!dismissal.result || dismissal.result === "pending") && <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20">معلق</span>}
                              {dismissal.result === "غير لائق" && <span className="text-[10px] px-2 py-0.5 rounded-full bg-destructive/10 text-destructive border border-destructive/20">غير لائق</span>}
                              {dismissal.result === "لائق" && <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">لائق</span>}
                              {dismissal.result && dismissal.result !== "pending" && dismissal.result !== "غير لائق" && dismissal.result !== "لائق" && <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-foreground border border-border">{dismissal.result}</span>}
                              <Button size="sm" variant="ghost" className="h-6 w-6 p-0" onClick={() => { setDismissalResultId(dismissal.id); setDismissalResultValue(dismissal.result && dismissal.result !== "pending" ? dismissal.result : "غير لائق"); setDismissalResultNotes(dismissal.notes || ""); setHistorySoldierId(null); }}><Edit2 className="w-3 h-3" /></Button>
                              <Button size="sm" variant="ghost" className="h-6 w-6 p-0" onClick={() => confirm({ description: "هل أنت متأكد من حذف موعد اللجنة؟", onConfirm: async () => { await deleteDismissal(dismissal.id); toast({ title: "تم الحذف" }); } })}><Trash2 className="w-3 h-3 text-destructive" /></Button>
                            </div>
                          </div>
                          <div className="space-y-1 pt-1 border-t border-border/50">
                            <p className="text-[11px]"><span className="text-primary font-semibold">السبب: </span>{dismissal.reason}</p>
                            {dismissal.notes && <p className="text-[10px] text-muted-foreground">📝 {dismissal.notes}</p>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })()}
        </DialogContent>
      </Dialog>

      <datalist id="procedure-options">{procedureOptions.map((item: string) => <option key={item} value={item} />)}</datalist>
      <datalist id="internal-visit-result-options">{settings.internalVisitResults.map((item: string) => <option key={item} value={item} />)}</datalist>
      <datalist id="medical-status-options">{medicalStatusOptions.map((item: string) => <option key={item} value={item} />)}</datalist>
      <datalist id="internal-medical-status-options">{(internalMedicalStatusOptions || medicalStatusOptions).map((item: string) => <option key={item} value={item} />)}</datalist>
    </>
  );
};

export default MedicalDialogs;
