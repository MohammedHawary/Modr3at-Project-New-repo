import { useState, useMemo, useRef, useCallback } from "react";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import * as XLSX from "xlsx";
import { useAuth } from "@/contexts/AuthContext";
import { useUnits } from "@/contexts/UnitsContext";
import {
  useMedical,
  type BloodDonationRecord,
  type ClinicType,
  type DismissalRecord,
  type MedicalVisit,
  type SerumRecord,
} from "@/contexts/MedicalContext";
import { useMedicalSettings } from "@/contexts/MedicalSettingsContext";
import { usePhases } from "@/contexts/PhasesContext";
import { usePhaseSoldiers } from "@/hooks/usePhaseSoldiers";
import { useToast } from "@/hooks/use-toast";
import { useConfirm } from "@/components/ConfirmDialog";
import { soldiersService } from "@/services/Personnel/SoldiersService";
import { DismissalRecordsService } from "@/services/Medical/DismissalRecordsService";
import { MedicalVisitsService, type MedicalStatisticsData } from "@/services/Medical/MedicalVisitsService";
import MedicalSidebar from "@/components/medical/MedicalSidebar";
import MedicalHeader from "@/components/medical/MedicalHeader";
import MedicalTabContent from "@/components/medical/MedicalTabContent";
import MedicalDialogs from "@/components/medical/MedicalDialogs";
import {
  CLINICS,
  clinicIcons,
  MEDICAL_NAV_ITEMS,
  type MedicalActiveClinic,
} from "@/components/medical/medical.shared";

const createEmptyStatsData = (): MedicalStatisticsData => ({
  byClinic: {
    "داخلية": 0,
    "خارجية": 0,
    "طوارئ": 0,
    "لجنة عليا": 0,
  },
  totalVisits: 0,
  totalDismissals: 0,
  pendingDismissals: 0,
  approvedDismissals: 0,
  rejectedDismissals: 0,
  otherResults: 0,
  todayVisits: 0,
  todayDismissals: 0,
});

const Medical = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { units } = useUnits();
  const {
    visits,
    visitsMeta,
    loadVisits,
    addVisit,
    updateVisit,
    deleteVisit,
    dismissals,
    dismissalsMeta,
    loadDismissals,
    addDismissal,
    updateDismissal,
    deleteDismissal,
    serumRecords,
    loadSerums,
    addSerumRecord,
    deleteSerumRecord,
    serumTypes,
    loadSerumTypes,
    addSerumType,
    deleteSerumType,
    bloodDonations,
    loadBlood,
    addBloodDonation,
    deleteBloodDonation,
  } = useMedical();
  const { settings, loadSettings, addItem, removeItem } = useMedicalSettings();
  const { selectedPhaseId, phases } = usePhases();
  const { toast } = useToast();
  const confirm = useConfirm();
  const phaseSoldiers = usePhaseSoldiers();

  const [activeClinic, setActiveClinic] = useState<MedicalActiveClinic>("all");

  const [searchQuery, setSearchQuery] = useState("");
  const [showAddVisit, setShowAddVisit] = useState(false);
  const [showAddDismissal, setShowAddDismissal] = useState(false);
  const [viewVisit, setViewVisit] = useState<MedicalVisit | null>(null);
  const [historySoldierId, setHistorySoldierId] = useState<string | null>(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState(false);
  const [historyLoadedSoldierId, setHistoryLoadedSoldierId] = useState<string | null>(null);
  const [historyVisits, setHistoryVisits] = useState<MedicalVisit[]>([]);
  const [historyDismissals, setHistoryDismissals] = useState<DismissalRecord[]>([]);

  const [quickSoldierId, setQuickSoldierId] = useState("");
  const [quickSoldierSearch, setQuickSoldierSearch] = useState("");
  const [quickDiagnosis, setQuickDiagnosis] = useState("");
  const [quickTreatment, setQuickTreatment] = useState("");
  const [quickNotes, setQuickNotes] = useState("");
  const [quickVisitDate, setQuickVisitDate] = useState<string>(new Date().toISOString().split("T")[0]);
  const [quickReferredTo, setQuickReferredTo] = useState<"" | ClinicType>("");
  const [quickReferralDate, setQuickReferralDate] = useState<string>(new Date().toISOString().split("T")[0]);
  const [quickHospital, setQuickHospital] = useState("");
  const [quickProcedure, setQuickProcedure] = useState("");
  const [quickMedicalStatus, setQuickMedicalStatus] = useState("");
  const [quickDialogOpen, setQuickDialogOpen] = useState(false);

  const [extSoldierId, setExtSoldierId] = useState("");
  const [extSoldierSearch, setExtSoldierSearch] = useState("");
  const [extHospital, setExtHospital] = useState("");
  const [extSpecialty, setExtSpecialty] = useState("");
  const [extDate, setExtDate] = useState(new Date().toISOString().split("T")[0]);
  const [extNotes, setExtNotes] = useState("");
  const [extProcedure, setExtProcedure] = useState("");
  const [extReturnVisitId, setExtReturnVisitId] = useState<string | null>(null);
  const [extReturnResult, setExtReturnResult] = useState("");
  const [extReturnNotes, setExtReturnNotes] = useState("");
  const [extReturnProcedure, setExtReturnProcedure] = useState("");
  const [extReturnHospital, setExtReturnHospital] = useState("");
  const [extReturnSpecialty, setExtReturnSpecialty] = useState("");
  const [extFilter, setExtFilter] = useState<"pending" | "returned" | "all">("pending");
  const [extDialogOpen, setExtDialogOpen] = useState(false);
  const [emergencyResultVisitId, setEmergencyResultVisitId] = useState<string | null>(null);
  const [emergencyResultValue, setEmergencyResultValue] = useState("");
  const [emergencyResultProcedure, setEmergencyResultProcedure] = useState("");
  const [emergencyResultNotes, setEmergencyResultNotes] = useState("");

  const [allUnitFilter, setAllUnitFilter] = useState("");
  const [allClinicFilter, setAllClinicFilter] = useState<"" | ClinicType>("");
  const [allResultFilter, setAllResultFilter] = useState<"" | "pending" | "done">("");
  const [statsData, setStatsData] = useState<MedicalStatisticsData>(() => createEmptyStatsData());
  const [statsLoading, setStatsLoading] = useState(false);

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [visitForm, setVisitForm] = useState({
    soldierId: "",
    diagnosis: "",
    treatment: "",
    notes: "",
    date: new Date().toISOString().split("T")[0],
    hospital: "",
    procedure: "",
    medicalStatus: "",
  });
  const [soldierSearch, setSoldierSearch] = useState("");

  const [dismissalForm, setDismissalForm] = useState({ soldierId: "", scheduledDate: "", reason: "", notes: "" });
  const [dismissalSoldierSearch, setDismissalSoldierSearch] = useState("");
  const [dismissalResultId, setDismissalResultId] = useState<string | null>(null);
  const [dismissalResultValue, setDismissalResultValue] = useState("غير لائق");
  const [dismissalResultNotes, setDismissalResultNotes] = useState("");
  const [dismissalFilter, setDismissalFilter] = useState<"pending" | "done" | "all">("pending");
  const [committeeResultVisitId, setCommitteeResultVisitId] = useState<string | null>(null);
  const [committeeResultValue, setCommitteeResultValue] = useState("غير لائق");
  const [committeeResultNotes, setCommitteeResultNotes] = useState("");
  const [committeeCounts, setCommitteeCounts] = useState({ pending: 0, done: 0, all: 0 });
  const [settingsNewItems, setSettingsNewItems] = useState<Record<string, string>>({});
  const [searchedSoldiers, setSearchedSoldiers] = useState<any[]>([]);
  const [dismissalSearchedSoldiers, setDismissalSearchedSoldiers] = useState<any[]>([]);
  const [extSearchedSoldiers, setExtSearchedSoldiers] = useState<any[]>([]);
  const [quickSearchedSoldiers, setQuickSearchedSoldiers] = useState<any[]>([]);
  const [searchedSoldierCache, setSearchedSoldierCache] = useState<Record<string, any>>({});

  const [serumType, setSerumType] = useState("");
  const [serumDate, setSerumDate] = useState(new Date().toISOString().split("T")[0]);
  const [serumNotes, setSerumNotes] = useState("");
  const [serumSelectedIds, setSerumSelectedIds] = useState<Set<string>>(new Set());
  const [serumStarted, setSerumStarted] = useState(false);
  const [serumSearchQuery, setSerumSearchQuery] = useState("");
  const [serumUnitFilter, setSerumUnitFilter] = useState("");
  const [viewSerumId, setViewSerumId] = useState<string | null>(null);

  const [bloodDate, setBloodDate] = useState(new Date().toISOString().split("T")[0]);
  const [bloodNotes, setBloodNotes] = useState("");
  const [bloodSelectedIds, setBloodSelectedIds] = useState<Set<string>>(new Set());
  const [bloodStarted, setBloodStarted] = useState(false);
  const [bloodSearchQuery, setBloodSearchQuery] = useState("");
  const [bloodUnitFilter, setBloodUnitFilter] = useState("");
  const [viewBloodId, setViewBloodId] = useState<string | null>(null);

  const visitFileRef = useRef<HTMLInputElement>(null);
  const dismissalFileRef = useRef<HTMLInputElement>(null);
  const serumFileRef = useRef<HTMLInputElement>(null);
  const bloodFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setPage(1);
  }, [activeClinic, dismissalFilter, extFilter, searchQuery, selectedPhaseId]);

  useEffect(() => {
    const phaseId = selectedPhaseId || -1;

    if (activeClinic === "all") {
      void loadVisits({ page, limit: 10, phaseId, search: searchQuery || undefined });
      void loadDismissals({ page, limit: 10, phaseId, search: searchQuery || undefined });
      return;
    }

    if (activeClinic === "stats") return;

    if (activeClinic === "داخلية" || activeClinic === "خارجية" || activeClinic === "طوارئ") {
      void loadVisits({
        page,
        limit: 10,
        phaseId,
        clinic: activeClinic,
        resultStatus: activeClinic === "خارجية" ? (extFilter === "returned" ? "done" : extFilter) : undefined,
        search: searchQuery || undefined,
      });
      return;
    }

    if (activeClinic === "لجنة عليا") {
      void loadVisits({
        page,
        limit: 10,
        phaseId,
        clinic: "لجنة عليا",
        resultStatus: dismissalFilter === "done" ? "done" : dismissalFilter,
        search: searchQuery || undefined,
      });
      void loadDismissals({ page, limit: 10, phaseId, resultStatus: dismissalFilter, search: searchQuery || undefined });
      return;
    }

    if (activeClinic === "serum") {
      void loadSerums();
      void loadSerumTypes();
      return;
    }

    if (activeClinic === "blood") {
      void loadBlood();
    }
  }, [activeClinic, dismissalFilter, extFilter, loadBlood, loadDismissals, loadSerums, loadSerumTypes, loadVisits, page, searchQuery, selectedPhaseId]);

  useEffect(() => {
    if (activeClinic !== "stats") return;

    let cancelled = false;
    const phaseId = selectedPhaseId || -1;

    const loadStatistics = async () => {
      setStatsLoading(true);
      try {
        const response = await MedicalVisitsService.getStatistics({ phaseId });
        if (!cancelled) setStatsData(response);
      } catch (error) {
        if (!cancelled) {
          setStatsData(createEmptyStatsData());
          toast({
            title: "تعذر تحميل إحصائيات الطبية",
            description: error instanceof Error ? error.message : undefined,
            variant: "destructive",
          });
        }
      } finally {
        if (!cancelled) setStatsLoading(false);
      }
    };

    void loadStatistics();

    return () => {
      cancelled = true;
    };
  }, [activeClinic, selectedPhaseId, toast]);

  useEffect(() => {
    if (
      activeClinic === "settings" ||
      activeClinic === "داخلية" ||
      activeClinic === "خارجية" ||
      activeClinic === "طوارئ" ||
      activeClinic === "لجنة عليا"
    ) {
      void loadSettings();
    }

    if (activeClinic === "settings") {
      void loadSerumTypes();
    }
  }, [activeClinic, loadSerumTypes, loadSettings]);

  useEffect(() => {
    if (!historySoldierId) {
      setHistoryLoadedSoldierId(null);
      setHistoryVisits([]);
      setHistoryDismissals([]);
      setHistoryLoading(false);
      setHistoryError(false);
      return;
    }

    let cancelled = false;

    const loadSoldierHistory = async () => {
      setHistoryLoading(true);
      setHistoryError(false);

      try {
        const [visitsFirstPage, dismissalsFirstPage] = await Promise.all([
          MedicalVisitsService.getAll({ page: 1, limit: 500, soldierId: historySoldierId }),
          DismissalRecordsService.getAll({ page: 1, limit: 500, soldierId: historySoldierId }),
        ]);

        const allVisits = [...visitsFirstPage.data] as MedicalVisit[];
        const allDismissals = [...dismissalsFirstPage.data] as DismissalRecord[];

        for (let nextPage = 2; nextPage <= visitsFirstPage.meta.totalPages; nextPage += 1) {
          const response = await MedicalVisitsService.getAll({ page: nextPage, limit: 500, soldierId: historySoldierId });
          allVisits.push(...response.data as MedicalVisit[]);
        }

        for (let nextPage = 2; nextPage <= dismissalsFirstPage.meta.totalPages; nextPage += 1) {
          const response = await DismissalRecordsService.getAll({ page: nextPage, limit: 500, soldierId: historySoldierId });
          allDismissals.push(...response.data as DismissalRecord[]);
        }

        if (!cancelled) {
          setHistoryLoadedSoldierId(historySoldierId);
          setHistoryVisits(allVisits);
          setHistoryDismissals(allDismissals);
        }
      } catch (error) {
        if (!cancelled) {
          setHistoryLoadedSoldierId(null);
          setHistoryVisits([]);
          setHistoryDismissals([]);
          setHistoryError(true);
          toast({
            title: "تعذر تحميل السجل الطبي الكامل",
            description: error instanceof Error ? error.message : undefined,
            variant: "destructive",
          });
        }
      } finally {
        if (!cancelled) setHistoryLoading(false);
      }
    };

    void loadSoldierHistory();

    return () => {
      cancelled = true;
    };
  }, [historySoldierId, toast]);

  useEffect(() => {
    if (activeClinic !== "لجنة عليا" || !selectedPhaseId) {
      setCommitteeCounts({ pending: 0, done: 0, all: 0 });
      return;
    }

    let cancelled = false;

    const loadCommitteeCounts = async () => {
      const phaseId = selectedPhaseId;
      const [pendingVisits, pendingDismissals, doneVisits, doneDismissals, allVisits, allDismissals] = await Promise.all([
        MedicalVisitsService.getAll({ page: 1, limit: 1, phaseId, clinic: "لجنة عليا", resultStatus: "pending" }),
        DismissalRecordsService.getAll({ page: 1, limit: 1, phaseId, resultStatus: "pending" }),
        MedicalVisitsService.getAll({ page: 1, limit: 1, phaseId, clinic: "لجنة عليا", resultStatus: "done" }),
        DismissalRecordsService.getAll({ page: 1, limit: 1, phaseId, resultStatus: "done" }),
        MedicalVisitsService.getAll({ page: 1, limit: 1, phaseId, clinic: "لجنة عليا", resultStatus: "all" }),
        DismissalRecordsService.getAll({ page: 1, limit: 1, phaseId, resultStatus: "all" }),
      ]);

      if (!cancelled) {
        setCommitteeCounts({
          pending: pendingVisits.meta.total + pendingDismissals.meta.total,
          done: doneVisits.meta.total + doneDismissals.meta.total,
          all: allVisits.meta.total + allDismissals.meta.total,
        });
      }
    };

    void loadCommitteeCounts().catch(() => {
      if (!cancelled) setCommitteeCounts({ pending: 0, done: 0, all: 0 });
    });

    return () => {
      cancelled = true;
    };
  }, [activeClinic, dismissalsMeta.total, selectedPhaseId, visitsMeta.total]);

  const cacheSearchedSoldiers = useCallback((soldiers: any[]) => {
    if (soldiers.length === 0) return;

    setSearchedSoldierCache((prev) => {
      const next = { ...prev };
      soldiers.forEach((soldier) => {
        next[String(soldier.id)] = soldier;
      });
      return next;
    });
  }, []);

  const getSoldierName = (id: string) => {
    const normalizedId = String(id);
    return phaseSoldiers.find((soldier) => String(soldier.id) === normalizedId)?.name
      || searchedSoldierCache[normalizedId]?.name
      || "غير معروف";
  };

  const getSoldierMilNum = (id: string) => {
    const normalizedId = String(id);
    return phaseSoldiers.find((soldier) => String(soldier.id) === normalizedId)?.militaryNumber
      || searchedSoldierCache[normalizedId]?.militaryNumber
      || "";
  };

  const getUnitName = (soldierId: string) => {
    const normalizedId = String(soldierId);
    const soldier = phaseSoldiers.find((item) => String(item.id) === normalizedId)
      || searchedSoldierCache[normalizedId];
    if (!soldier) return "";
    return units.find((unit) => String(unit.id) === String(soldier.unitId))?.name || "";
  };

  const getSoldierPhaseName = (soldierId: string) => {
    if (!selectedPhaseId) return "";

    const normalizedId = String(soldierId);
    const soldier = phaseSoldiers.find((item) => String(item.id) === normalizedId)
      || searchedSoldierCache[normalizedId];

    if (!soldier || !soldier.phaseId || String(soldier.phaseId) === String(selectedPhaseId)) return "";
    return phases.find((phase) => String(phase.id) === String(soldier.phaseId))?.name || "دفعة غير معروفة";
  };

  const isSoldierRecordInSelectedPhase = useCallback((soldier: any) => {
    if (!selectedPhaseId || !soldier) return false;
    if (soldier.phaseId) return String(soldier.phaseId) === String(selectedPhaseId);
    return phaseSoldiers.some((item) => String(item.id) === String(soldier.id));
  }, [phaseSoldiers, selectedPhaseId]);

  const filterSoldiersToSelectedPhase = useCallback((soldiers: any[]) => {
    return soldiers.filter(isSoldierRecordInSelectedPhase);
  }, [isSoldierRecordInSelectedPhase]);

  const isSoldierInSelectedPhase = useCallback((soldierId: string) => {
    if (!selectedPhaseId) return false;

    const normalizedId = String(soldierId);
    const soldier = phaseSoldiers.find((item) => String(item.id) === normalizedId)
      || searchedSoldierCache[normalizedId];

    if (soldier) return isSoldierRecordInSelectedPhase(soldier);
    return false;
  }, [isSoldierRecordInSelectedPhase, phaseSoldiers, searchedSoldierCache, selectedPhaseId]);

  const showPhaseMismatchToast = () => {
    toast({ title: "هذا الجندي ليس ضمن الدفعة المختارة", variant: "destructive" });
  };

  const isTargetVisit = useCallback((visit: MedicalVisit, target: ClinicType) => {
    return visit.clinic === target || (visit.clinic === "داخلية" && visit.referredTo === target);
  }, []);

  const getLatestReferralVisit = useCallback((soldierId: string, target: ClinicType) => {
    return visits
      .filter((visit) => visit.soldierId === soldierId && isTargetVisit(visit, target))
      .sort((left, right) => {
        const rightTime = new Date(right.referralDate || right.createdAt || right.date).getTime();
        const leftTime = new Date(left.referralDate || left.createdAt || left.date).getTime();
        return rightTime - leftTime;
      })[0];
  }, [isTargetVisit, visits]);

  const exportVisits = (list: MedicalVisit[], fileName: string) => {
    const data = list.map((visit, index) => {
      const isReferral = visit.clinic === "داخلية" && !!visit.referredTo;
      const isReferredClinic = isReferral || visit.clinic !== "داخلية";

      return {
        "م": index + 1,
        "الجندي": getSoldierName(visit.soldierId),
        "الرقم العسكري": getSoldierMilNum(visit.soldierId),
        "الوحدة": getUnitName(visit.soldierId),
        "العيادة": isReferral ? visit.referredTo : visit.clinic,
        "التاريخ": isReferral ? visit.referralDate || visit.date : visit.date,
        "التشخيص": visit.diagnosis,
        "النتيجة": isReferredClinic ? visit.resultTreatment || "" : visit.treatment || "",
        "ملاحظات": visit.notes || "",
      };
    });

    if (data.length === 0) {
      toast({ title: "لا يوجد بيانات للتصدير" });
      return;
    }

    const worksheet = XLSX.utils.json_to_sheet(data);
    worksheet["!cols"] = Object.keys(data[0]).map(() => ({ wch: 20 }));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "كشوفات");
    XLSX.writeFile(workbook, `${fileName}_${new Date().toISOString().slice(0, 10)}.xlsx`);
    toast({ title: "تم التصدير بنجاح", description: `${data.length} سجل` });
  };

  const exportDismissals = (list: DismissalRecord[], fileName: string) => {
    const data = list.map((dismissal, index) => ({
      "م": index + 1,
      "الجندي": getSoldierName(dismissal.soldierId),
      "الرقم العسكري": getSoldierMilNum(dismissal.soldierId),
      "الوحدة": getUnitName(dismissal.soldierId),
      "موعد اللجنة": dismissal.scheduledDate,
      "السبب": dismissal.reason,
      "النتيجة": dismissal.result && dismissal.result !== "pending" ? dismissal.result : "معلق",
      "ملاحظات": dismissal.notes || "",
    }));

    if (data.length === 0) {
      toast({ title: "لا يوجد بيانات للتصدير" });
      return;
    }

    const worksheet = XLSX.utils.json_to_sheet(data);
    worksheet["!cols"] = Object.keys(data[0]).map(() => ({ wch: 20 }));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "لجان الرفت");
    XLSX.writeFile(workbook, `${fileName}_${new Date().toISOString().slice(0, 10)}.xlsx`);
    toast({ title: "تم التصدير بنجاح", description: `${data.length} سجل` });
  };

  const downloadVisitTemplate = () => {
    const headers = ["الرقم العسكري", "العيادة", "التاريخ", "التشخيص", "النتيجة", "ملاحظات"];
    const example = ["123456", "داخلية", new Date().toISOString().split("T")[0], "باطنة", "راحة يوم", ""];
    const worksheet = XLSX.utils.aoa_to_sheet([headers, example]);
    worksheet["!cols"] = headers.map(() => ({ wch: 20 }));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "كشوفات");
    XLSX.writeFile(workbook, "نموذج_كشوفات_طبية.xlsx");
  };

  const handleVisitImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const workbook = XLSX.read(event.target?.result, { type: "binary" });
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json<Record<string, string>>(worksheet, { defval: "" });
        let added = 0;
        let errors = 0;

        rows.forEach((row) => {
          const milNum = (row["الرقم العسكري"] || "").toString().trim();
          const clinic = (row["العيادة"] || "").toString().trim();
          const date = (row["التاريخ"] || "").toString().trim();
          const diagnosis = (row["التشخيص"] || "").toString().trim();
          const treatment = (row["النتيجة"] || "").toString().trim();
          const notes = (row["ملاحظات"] || "").toString().trim();
          const soldier = phaseSoldiers.find((item) => item.militaryNumber === milNum);

          if (!soldier || !CLINICS.includes(clinic as ClinicType) || !date || !diagnosis) {
            errors++;
            return;
          }

          addVisit({ soldierId: soldier.id, clinic: clinic as ClinicType, date, diagnosis, treatment, notes });
          added++;
        });

        toast({ title: `تم استيراد ${added} كشف`, description: errors > 0 ? `${errors} صف بهم أخطاء` : undefined, variant: errors > 0 ? "destructive" : "default" });
      } catch {
        toast({ title: "خطأ في قراءة الملف", variant: "destructive" });
      }
    };

    reader.readAsBinaryString(file);
    e.target.value = "";
  };

  const downloadDismissalTemplate = () => {
    const headers = ["الرقم العسكري", "موعد اللجنة", "السبب", "ملاحظات"];
    const example = ["123456", new Date().toISOString().split("T")[0], "حالة نفسية", ""];
    const worksheet = XLSX.utils.aoa_to_sheet([headers, example]);
    worksheet["!cols"] = headers.map(() => ({ wch: 20 }));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "لجان الرفت");
    XLSX.writeFile(workbook, "نموذج_لجان_الرفت.xlsx");
  };

  const handleDismissalImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const workbook = XLSX.read(event.target?.result, { type: "binary" });
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json<Record<string, string>>(worksheet, { defval: "" });
        let added = 0;
        let errors = 0;

        rows.forEach((row) => {
          const milNum = (row["الرقم العسكري"] || "").toString().trim();
          const scheduledDate = (row["موعد اللجنة"] || "").toString().trim();
          const reason = (row["السبب"] || "").toString().trim();
          const notes = (row["ملاحظات"] || "").toString().trim();
          const soldier = phaseSoldiers.find((item) => item.militaryNumber === milNum);

          if (!soldier || !scheduledDate || !reason) {
            errors++;
            return;
          }

          addDismissal({ soldierId: soldier.id, scheduledDate, reason, notes });
          added++;
        });

        toast({ title: `تم استيراد ${added} موعد لجنة`, description: errors > 0 ? `${errors} صف بهم أخطاء` : undefined, variant: errors > 0 ? "destructive" : "default" });
      } catch {
        toast({ title: "خطأ في قراءة الملف", variant: "destructive" });
      }
    };

    reader.readAsBinaryString(file);
    e.target.value = "";
  };

  const getSoldierHistory = (soldierId: string) => {
    const getVisitHistoryTime = (visit: MedicalVisit) => new Date(visit.clinic === "داخلية" && visit.referredTo ? visit.referralDate || visit.date : visit.date).getTime();
    const visitSource = historyLoadedSoldierId === soldierId ? historyVisits : visits;
    const dismissalSource = historyLoadedSoldierId === soldierId ? historyDismissals : dismissals;
    const soldierVisits = visitSource.filter((visit) => visit.soldierId === soldierId).sort((left, right) => getVisitHistoryTime(right) - getVisitHistoryTime(left));
    const soldierDismissals = dismissalSource.filter((dismissal) => dismissal.soldierId === soldierId).sort((left, right) => new Date(right.scheduledDate).getTime() - new Date(left.scheduledDate).getTime());
    return { soldierVisits, soldierDismissals };
  };

  const clinicVisitCounts = useMemo(() => {
    const map = new Map<string, number>();
    visits.forEach((visit) => {
      if (activeClinic === "داخلية" ? visit.clinic === "داخلية" : CLINICS.includes(activeClinic as ClinicType) && isTargetVisit(visit, activeClinic as ClinicType)) {
        map.set(visit.soldierId, (map.get(visit.soldierId) || 0) + 1);
      }
    });
    return map;
  }, [activeClinic, isTargetVisit, visits]);

  const clinicVisits = useMemo(() => {
    if (activeClinic === "stats") return [];

    const sorted = visits
      .filter((visit) => activeClinic === "داخلية" ? visit.clinic === "داخلية" : CLINICS.includes(activeClinic as ClinicType) && isTargetVisit(visit, activeClinic as ClinicType))
      .sort((left, right) => {
        const ta = Math.max(new Date(right.createdAt || right.date).getTime(), new Date(right.date).getTime());
        const tb = Math.max(new Date(left.createdAt || left.date).getTime(), new Date(left.date).getTime());
        return ta - tb;
      });

    return sorted;
  }, [activeClinic, isTargetVisit, visits]);

  const filteredDismissals = useMemo(() => {
    const sorted = dismissals
      .filter((dismissal) => {
        if (dismissalFilter === "pending") return !dismissal.result || dismissal.result === "pending";
        if (dismissalFilter === "done") return !!dismissal.result && dismissal.result !== "pending";
        return true;
      })
      .sort((left, right) => {
        const ta = Math.max(new Date(right.createdAt || right.scheduledDate).getTime(), new Date(right.scheduledDate).getTime());
        const tb = Math.max(new Date(left.createdAt || left.scheduledDate).getTime(), new Date(left.scheduledDate).getTime());
        return ta - tb;
      });

    return sorted;
  }, [dismissals, dismissalFilter]);

  const committeeReferralRows = useMemo(() => {
    return clinicVisits.map((visit) => ({
      id: `visit-${visit.id}`,
      source: "visit",
      soldierId: visit.soldierId,
      scheduledDate: visit.referralDate || visit.date,
      reason: visit.diagnosis || "تحويل إلى لجنة عليا",
      result: visit.resultTreatment || undefined,
      notes: visit.committeeNotes || visit.resultNotes,
      originalVisit: visit,
      createdAt: visit.createdAt,
    }));
  }, [clinicVisits]);

  const committeeRows = useMemo(() => {
    return [
      ...committeeReferralRows,
      ...filteredDismissals.map((dismissal) => ({ ...dismissal, source: "dismissal" })),
    ].sort((left: any, right: any) => {
      const rightTime = new Date(right.createdAt || right.scheduledDate).getTime();
      const leftTime = new Date(left.createdAt || left.scheduledDate).getTime();
      return rightTime - leftTime;
    });
  }, [committeeReferralRows, filteredDismissals]);

  const extVisitCounts = useMemo(() => {
    const map = new Map<string, number>();
    visits.forEach((visit) => {
      if (isTargetVisit(visit, "خارجية")) {
        map.set(visit.soldierId, (map.get(visit.soldierId) || 0) + 1);
      }
    });
    return map;
  }, [isTargetVisit, visits]);

  const extAllVisits = useMemo(() => {
    const sorted = visits
      .filter((visit) => isTargetVisit(visit, "خارجية"))
      .sort((left, right) => {
        const ta = Math.max(new Date(right.createdAt || right.date).getTime(), new Date(right.date).getTime());
        const tb = Math.max(new Date(left.createdAt || left.date).getTime(), new Date(left.date).getTime());
        return ta - tb;
      });

    return sorted;
  }, [isTargetVisit, visits]);

  const extVisits = useMemo(() => {
    return extAllVisits.filter((visit) => {
      if (extFilter === "pending") return !visit.resultTreatment;
      if (extFilter === "returned") return !!visit.resultTreatment;
      return true;
    });
  }, [extAllVisits, extFilter]);

  useEffect(() => {
    if (!selectedPhaseId || !soldierSearch || soldierSearch.length < 2) {
      setSearchedSoldiers([]);
      return;
    }

    let cancelled = false;

    const loadSearchedSoldiers = async () => {
      try {
        const response = await soldiersService.getSoldiers({
          phaseId: selectedPhaseId,
          search: soldierSearch,
          limit: 10,
          page: 1,
        });

        if (!cancelled) {
          const filteredSoldiers = filterSoldiersToSelectedPhase(response.data);
          setSearchedSoldiers(filteredSoldiers);
          cacheSearchedSoldiers(filteredSoldiers);
        }
      } catch {
        if (!cancelled) {
          setSearchedSoldiers([]);
        }
      }
    };

    void loadSearchedSoldiers();

    return () => {
      cancelled = true;
    };
  }, [cacheSearchedSoldiers, filterSoldiersToSelectedPhase, selectedPhaseId, soldierSearch]);

  useEffect(() => {
    if (!selectedPhaseId || !dismissalSoldierSearch || dismissalSoldierSearch.length < 2) {
      setDismissalSearchedSoldiers([]);
      return;
    }

    let cancelled = false;

    const loadDismissalSearchedSoldiers = async () => {
      try {
        const response = await soldiersService.getSoldiers({
          phaseId: selectedPhaseId,
          search: dismissalSoldierSearch,
          limit: 10,
          page: 1,
        });

        if (!cancelled) {
          const filteredSoldiers = filterSoldiersToSelectedPhase(response.data);
          setDismissalSearchedSoldiers(filteredSoldiers);
          cacheSearchedSoldiers(filteredSoldiers);
        }
      } catch {
        if (!cancelled) {
          setDismissalSearchedSoldiers([]);
        }
      }
    };

    void loadDismissalSearchedSoldiers();

    return () => {
      cancelled = true;
    };
  }, [cacheSearchedSoldiers, dismissalSoldierSearch, filterSoldiersToSelectedPhase, selectedPhaseId]);

  useEffect(() => {
    if (!selectedPhaseId || !extSoldierSearch || extSoldierSearch.length < 2) {
      setExtSearchedSoldiers([]);
      return;
    }

    let cancelled = false;

    const loadExtSearchedSoldiers = async () => {
      try {
        const response = await soldiersService.getSoldiers({
          phaseId: selectedPhaseId,
          search: extSoldierSearch,
          limit: 8,
          page: 1,
        });

        if (!cancelled) {
          const filteredSoldiers = filterSoldiersToSelectedPhase(response.data);
          setExtSearchedSoldiers(filteredSoldiers);
          cacheSearchedSoldiers(filteredSoldiers);
        }
      } catch {
        if (!cancelled) {
          setExtSearchedSoldiers([]);
        }
      }
    };

    void loadExtSearchedSoldiers();

    return () => {
      cancelled = true;
    };
  }, [cacheSearchedSoldiers, extSoldierSearch, filterSoldiersToSelectedPhase, selectedPhaseId]);

  useEffect(() => {
    if (!selectedPhaseId || !quickSoldierSearch || quickSoldierSearch.length < 2) {
      setQuickSearchedSoldiers([]);
      return;
    }

    let cancelled = false;

    const loadQuickSearchedSoldiers = async () => {
      try {
        const response = await soldiersService.getSoldiers({
          phaseId: selectedPhaseId,
          search: quickSoldierSearch,
          limit: 8,
          page: 1,
        });

        if (!cancelled) {
          const filteredSoldiers = filterSoldiersToSelectedPhase(response.data);
          setQuickSearchedSoldiers(filteredSoldiers);
          cacheSearchedSoldiers(filteredSoldiers);
        }
      } catch {
        if (!cancelled) {
          setQuickSearchedSoldiers([]);
        }
      }
    };

    void loadQuickSearchedSoldiers();

    return () => {
      cancelled = true;
    };
  }, [cacheSearchedSoldiers, filterSoldiersToSelectedPhase, quickSoldierSearch, selectedPhaseId]);

  useEffect(() => {
    if (quickSoldierId && !isSoldierInSelectedPhase(quickSoldierId)) setQuickSoldierId("");
    if (extSoldierId && !isSoldierInSelectedPhase(extSoldierId)) setExtSoldierId("");
    if (visitForm.soldierId && !isSoldierInSelectedPhase(visitForm.soldierId)) setVisitForm((current) => ({ ...current, soldierId: "" }));
    if (dismissalForm.soldierId && !isSoldierInSelectedPhase(dismissalForm.soldierId)) setDismissalForm((current) => ({ ...current, soldierId: "" }));
  }, [dismissalForm.soldierId, extSoldierId, isSoldierInSelectedPhase, quickSoldierId, visitForm.soldierId]);

  const detectReferralFromText = useCallback((text?: string): ClinicType | "" => {
    const normalized = (text || "").replace(/\s+/g, " ").trim();
    if (!normalized || !normalized.includes("تحويل")) return "";
    if (normalized.includes("خارجية") || normalized.includes("خارجي")) return "خارجية";
    if (normalized.includes("طوارئ")) return "طوارئ";
    if (normalized.includes("لجنة")) return "لجنة عليا";
    return "";
  }, []);

  const hasReferralTo = useCallback((soldierId: string, target: ClinicType) => {
    return visits.some((visit) => {
      if (visit.soldierId !== soldierId) return false;
      return isTargetVisit(visit, target) || detectReferralFromText(visit.procedure) === target || detectReferralFromText(visit.medicalStatus) === target;
    });
  }, [detectReferralFromText, isTargetVisit, visits]);

  const procedureOptions = useMemo(() => {
    const set = new Set<string>();
    visits.forEach((visit) => { if (visit.procedure && visit.procedure.trim()) set.add(visit.procedure.trim()); });
    visits.forEach((visit) => { if (visit.resultProcedure && visit.resultProcedure.trim()) set.add(visit.resultProcedure.trim()); });
    return Array.from(set).sort();
  }, [visits]);

  const handleQuickAdd = async () => {
    if (!quickSoldierId || !quickDiagnosis || !quickVisitDate) {
      toast({ title: "خطأ", description: "اختر الجندي والتاريخ والتشخيص", variant: "destructive" });
      return;
    }
    if (!isSoldierInSelectedPhase(quickSoldierId)) {
      showPhaseMismatchToast();
      return;
    }

    const derivedReferral: ClinicType | "" = quickReferredTo || detectReferralFromText(quickProcedure) || detectReferralFromText(quickMedicalStatus);
    const referralProcedure = derivedReferral
      ? `تحويل إلى ${derivedReferral}${quickReferralDate ? ` يوم ${quickReferralDate.split("-").join("/")}` : ""}`
      : undefined;
    await addVisit({
      soldierId: quickSoldierId,
      clinic: "داخلية",
      date: quickVisitDate,
      diagnosis: quickDiagnosis,
      treatment: quickTreatment,
      notes: quickNotes,
      referredTo: derivedReferral || undefined,
      referralDate: derivedReferral && quickReferralDate ? quickReferralDate : undefined,
      hospital: derivedReferral ? quickHospital || undefined : undefined,
      procedure: referralProcedure || quickProcedure || undefined,
      medicalStatus: quickMedicalStatus || undefined,
    });

    toast({ title: derivedReferral ? `✓ تم تسجيل الكشف وتحويل إلى ${derivedReferral}` : "✓ تم تسجيل الكشف" });
    setQuickSoldierId("");
    setQuickSoldierSearch("");
    setQuickDiagnosis("");
    setQuickTreatment("");
    setQuickNotes("");
    setQuickVisitDate(new Date().toISOString().split("T")[0]);
    setQuickReferredTo("");
    setQuickReferralDate(new Date().toISOString().split("T")[0]);
    setQuickHospital("");
    setQuickProcedure("");
    setQuickMedicalStatus("");
    setQuickDialogOpen(false);
    setTimeout(() => document.getElementById("quick-soldier-search")?.focus(), 50);
  };

  const handleExtSendOut = async () => {
    if (!extSoldierId || !extHospital || !extSpecialty) {
      toast({ title: "خطأ", description: "اختر الجندي والعيادة والمستشفى", variant: "destructive" });
      return;
    }
    if (!isSoldierInSelectedPhase(extSoldierId)) {
      showPhaseMismatchToast();
      return;
    }
    if (!hasReferralTo(extSoldierId, "خارجية")) {
      toast({ title: "غير مسموح", description: "يجب تحويل الجندي من العيادة الداخلية أولاً قبل تسجيله في العيادة الخارجية", variant: "destructive" });
      return;
    }
    const referralVisit = getLatestReferralVisit(extSoldierId, "خارجية");
    if (!referralVisit) {
      toast({ title: "خطأ", description: "لم يتم العثور على تحويل داخلي لهذا الجندي", variant: "destructive" });
      return;
    }

    await updateVisit(referralVisit.id, {
      referralDate: extDate,
      diagnosis: extSpecialty,
      hospital: extHospital,
      externalNotes: extNotes,
      resultProcedure: extProcedure || undefined,
      referredTo: "خارجية",
    });

    toast({ title: "✓ تم جدولة الكشف الخارجي" });
    setExtSoldierId("");
    setExtSoldierSearch("");
    setExtHospital("");
    setExtSpecialty("");
    setExtNotes("");
    setExtProcedure("");
    setExtDate(new Date().toISOString().split("T")[0]);
    setExtDialogOpen(false);
  };

  const handleExtReturn = () => {
    if (!extReturnVisitId || !extReturnResult) {
      toast({ title: "خطأ", description: "اختر النتيجة", variant: "destructive" });
      return;
    }

    const visit = visits.find((item) => item.id === extReturnVisitId);
    const newDiagnosis = (extReturnSpecialty || extReturnHospital)
      ? `${extReturnSpecialty || (visit?.diagnosis.includes(" | ") ? visit.diagnosis.split(" | ")[0] : visit?.diagnosis || "")} | ${extReturnHospital || (visit?.diagnosis.includes(" | ") ? visit.diagnosis.split(" | ")[1] : "")}`
      : undefined;

    updateVisit(extReturnVisitId, {
      resultTreatment: extReturnResult,
      externalNotes: extReturnNotes ? extReturnNotes : undefined,
      resultProcedure: extReturnProcedure || undefined,
      hospital: extReturnHospital || undefined,
      diagnosis: newDiagnosis,
      referredTo: visit?.referredTo,
    });

    toast({ title: "✓ تم تسجيل نتيجة الكشف" });
    setExtReturnVisitId(null);
    setExtReturnResult("");
    setExtReturnNotes("");
    setExtReturnProcedure("");
    setExtReturnHospital("");
    setExtReturnSpecialty("");
  };

  const handleAddVisit = async () => {
    if (!visitForm.soldierId || !visitForm.diagnosis) {
      toast({ title: "خطأ", description: "اختر الجندي واكتب التشخيص", variant: "destructive" });
      return;
    }
    if (!isSoldierInSelectedPhase(visitForm.soldierId)) {
      showPhaseMismatchToast();
      return;
    }

    const targetClinic = activeClinic as ClinicType;
    if (targetClinic !== "داخلية" && !hasReferralTo(visitForm.soldierId, targetClinic)) {
      toast({ title: "غير مسموح", description: `يجب تحويل الجندي من العيادة الداخلية إلى ${targetClinic} أولاً`, variant: "destructive" });
      return;
    }

    if (targetClinic !== "داخلية") {
      const referralVisit = getLatestReferralVisit(visitForm.soldierId, targetClinic);
      if (!referralVisit) {
        toast({ title: "خطأ", description: "لم يتم العثور على تحويل داخلي لهذا الجندي", variant: "destructive" });
        return;
      }

      const clinicNotes = targetClinic === "خارجية"
        ? { externalNotes: visitForm.notes || undefined }
        : targetClinic === "طوارئ"
          ? { emergencyNotes: visitForm.notes || undefined }
          : { committeeNotes: visitForm.notes || undefined };

      await updateVisit(referralVisit.id, {
        referralDate: visitForm.date,
        diagnosis: visitForm.diagnosis,
        resultTreatment: visitForm.treatment,
        hospital: visitForm.hospital || undefined,
        resultProcedure: visitForm.procedure || undefined,
        resultMedicalStatus: visitForm.medicalStatus || undefined,
        referredTo: targetClinic,
        ...clinicNotes,
      });
      toast({ title: "تم تسجيل الكشف" });
      setVisitForm({ soldierId: "", diagnosis: "", treatment: "", notes: "", date: new Date().toISOString().split("T")[0], hospital: "", procedure: "", medicalStatus: "" });
      setSoldierSearch("");
      setShowAddVisit(false);
      return;
    }

    await addVisit({
      soldierId: visitForm.soldierId,
      clinic: targetClinic,
      date: visitForm.date,
      diagnosis: visitForm.diagnosis,
      treatment: visitForm.treatment,
      notes: visitForm.notes,
      hospital: undefined,
      procedure: visitForm.procedure || undefined,
      medicalStatus: visitForm.medicalStatus || undefined,
    });

    toast({ title: "تم تسجيل الكشف" });
    setVisitForm({ soldierId: "", diagnosis: "", treatment: "", notes: "", date: new Date().toISOString().split("T")[0], hospital: "", procedure: "", medicalStatus: "" });
    setSoldierSearch("");
    setShowAddVisit(false);
  };

  const handleAddDismissal = async () => {
    if (!dismissalForm.soldierId || !dismissalForm.scheduledDate || !dismissalForm.reason) {
      toast({ title: "خطأ", description: "أكمل البيانات المطلوبة", variant: "destructive" });
      return;
    }
    if (!isSoldierInSelectedPhase(dismissalForm.soldierId)) {
      showPhaseMismatchToast();
      return;
    }
    if (!hasReferralTo(dismissalForm.soldierId, "لجنة عليا")) {
      toast({ title: "غير مسموح", description: "يجب تحويل الجندي من العيادة الداخلية إلى لجنة عليا أولاً", variant: "destructive" });
      return;
    }

    await addDismissal({ soldierId: dismissalForm.soldierId, scheduledDate: dismissalForm.scheduledDate, reason: dismissalForm.reason, notes: dismissalForm.notes });
    toast({ title: "تم تحديد موعد اللجنة" });
    setDismissalForm({ soldierId: "", scheduledDate: "", reason: "", notes: "" });
    setDismissalSoldierSearch("");
    setShowAddDismissal(false);
  };

  const handleDismissalResult = () => {
    if (!dismissalResultId || !dismissalResultValue) return;
    updateDismissal(dismissalResultId, { result: dismissalResultValue as any, resultDate: new Date().toISOString(), notes: dismissalResultNotes || undefined });
    toast({ title: dismissalResultValue === "غير لائق" ? "تم تسجيل: غير لائق (رفت)" : `تم تسجيل: ${dismissalResultValue}` });
    setDismissalResultId(null);
    setDismissalResultValue("غير لائق");
    setDismissalResultNotes("");
  };

  const handleCommitteeVisitResult = () => {
    if (!committeeResultVisitId || !committeeResultValue) return;
    updateVisit(committeeResultVisitId, {
      resultTreatment: committeeResultValue,
      committeeNotes: committeeResultNotes || undefined,
      resultMedicalStatus: committeeResultValue,
    });
    toast({ title: committeeResultValue === "غير لائق" ? "تم تسجيل: غير لائق (رفت)" : `تم تسجيل: ${committeeResultValue}` });
    setCommitteeResultVisitId(null);
    setCommitteeResultValue("غير لائق");
    setCommitteeResultNotes("");
  };

  const handleEmergencyVisitResult = () => {
    if (!emergencyResultVisitId || !emergencyResultValue) {
      toast({ title: "خطأ", description: "اختر النتيجة", variant: "destructive" });
      return;
    }

    updateVisit(emergencyResultVisitId, {
      resultTreatment: emergencyResultValue,
      resultProcedure: emergencyResultProcedure || undefined,
      resultMedicalStatus: emergencyResultValue,
      emergencyNotes: emergencyResultNotes || undefined,
    });

    toast({ title: `تم تسجيل: ${emergencyResultValue}` });
    setEmergencyResultVisitId(null);
    setEmergencyResultValue("");
    setEmergencyResultProcedure("");
    setEmergencyResultNotes("");
  };

  const clearCommitteeReferral = (visit: MedicalVisit) => {
    updateVisit(visit.id, { referredTo: undefined });
    toast({ title: "تم حذف تحويل اللجنة" });
  };

  const currentList = activeClinic === "لجنة عليا" ? committeeRows : activeClinic === "خارجية" ? extVisits : clinicVisits;
  const isServerPagedClinic = activeClinic === "داخلية" || activeClinic === "خارجية" || activeClinic === "طوارئ";
  const isServerPagedTab = isServerPagedClinic || activeClinic === "لجنة عليا";
  const totalPages = activeClinic === "لجنة عليا"
    ? Math.max(1, Math.ceil((committeeCounts[dismissalFilter] || currentList.length) / pageSize))
    : isServerPagedClinic
      ? visitsMeta.totalPages
      : Math.ceil(currentList.length / pageSize) || 1;
  const safePage = Math.min(page, totalPages);
  const pagedList = activeClinic === "لجنة عليا"
    ? currentList.slice(0, pageSize)
    : isServerPagedTab
      ? currentList
      : currentList.slice((safePage - 1) * pageSize, safePage * pageSize);

  type UnifiedRecord = { type: "visit"; data: MedicalVisit } | { type: "dismissal"; data: DismissalRecord };
  const allRecords = useMemo(() => {
    const records: UnifiedRecord[] = [
      ...visits.map((visit) => ({ type: "visit" as const, data: visit })),
      ...dismissals.map((dismissal) => ({ type: "dismissal" as const, data: dismissal })),
    ];

    return records
      .filter((record) => {
        if (allUnitFilter) {
          const soldier = phaseSoldiers.find((item) => item.id === record.data.soldierId);
          if (!soldier || soldier.unitId !== allUnitFilter) return false;
        }
        if (allClinicFilter) {
          if (allClinicFilter === "لجنة عليا") {
            if (record.type !== "dismissal" && (record.type !== "visit" || !isTargetVisit(record.data, allClinicFilter))) return false;
          } else if (record.type !== "visit" || !isTargetVisit(record.data, allClinicFilter)) {
            return false;
          }
        }
        if (allResultFilter === "pending") {
          if (record.type === "visit") {
            if (!record.data.referredTo && record.data.clinic !== "خارجية" && record.data.clinic !== "لجنة عليا") return false;
            if (record.data.resultTreatment) return false;
          } else if (record.data.result && record.data.result !== "pending") {
            return false;
          }
        }
        if (allResultFilter === "done") {
          if (record.type === "visit") {
            if ((record.data.referredTo || record.data.clinic === "خارجية") && !record.data.resultTreatment) return false;
          } else if (!record.data.result || record.data.result === "pending") {
            return false;
          }
        }
        if (searchQuery) {
          const name = getSoldierName(record.data.soldierId);
          const milNum = getSoldierMilNum(record.data.soldierId);
          const text = record.type === "visit"
            ? [record.data.diagnosis, record.data.treatment, record.data.resultTreatment, record.data.hospital, record.data.procedure, record.data.medicalStatus, record.data.notes, record.data.resultProcedure, record.data.resultMedicalStatus, record.data.resultNotes].filter(Boolean).join(" ")
            : [record.data.reason, record.data.result, record.data.notes].filter(Boolean).join(" ");
          if (!name.includes(searchQuery) && !milNum.includes(searchQuery) && !text.includes(searchQuery)) return false;
        }
        return true;
      })
      .sort((left, right) => {
        const dateA = left.type === "visit" ? left.data.date : left.data.scheduledDate;
        const dateB = right.type === "visit" ? right.data.date : right.data.scheduledDate;
        const createdA = (left.data as any).createdAt || dateA;
        const createdB = (right.data as any).createdAt || dateB;
        const timeA = Math.max(new Date(dateA).getTime(), new Date(createdA).getTime());
        const timeB = Math.max(new Date(dateB).getTime(), new Date(createdB).getTime());
        return timeB - timeA;
      })
      .filter((record, index, arr) => arr.findIndex((item) => item.data.soldierId === record.data.soldierId) === index);
  }, [allClinicFilter, allResultFilter, allUnitFilter, dismissals, isTargetVisit, phaseSoldiers, searchQuery, visits]);

  const allTotalPages = Math.ceil(allRecords.length / pageSize) || 1;
  const allSafePage = Math.min(page, allTotalPages);
  const allPagedRecords = allRecords.slice((allSafePage - 1) * pageSize, allSafePage * pageSize);

  const handleSerumSelectAll = () => {
    setSerumSelectedIds(new Set(phaseSoldiers.map((soldier) => soldier.id)));
    setSerumStarted(true);
  };

  const handleSerumDeselectAll = () => {
    setSerumSelectedIds(new Set());
  };

  const handleSerumToggle = (id: string) => {
    setSerumSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const handleSerumSave = () => {
    if (!serumType || serumSelectedIds.size === 0) {
      toast({ title: "خطأ", description: "اختر نوع المصل وحدد الجنود", variant: "destructive" });
      return;
    }
    addSerumRecord({ serumType, date: serumDate, soldierIds: Array.from(serumSelectedIds), notes: serumNotes });
    toast({ title: `✓ تم تسجيل المصل (${serumSelectedIds.size} جندي)` });
    setSerumType("");
    setSerumDate(new Date().toISOString().split("T")[0]);
    setSerumNotes("");
    setSerumSelectedIds(new Set());
    setSerumStarted(false);
  };

  const filteredSerumSoldiers = useMemo(() => {
    return phaseSoldiers.filter((soldier) => {
      if (serumUnitFilter && soldier.unitId !== serumUnitFilter) return false;
      if (serumSearchQuery && !soldier.name.includes(serumSearchQuery) && !soldier.militaryNumber.includes(serumSearchQuery)) return false;
      return true;
    });
  }, [phaseSoldiers, serumUnitFilter, serumSearchQuery]);

  const handleBloodSelectAll = () => {
    setBloodSelectedIds(new Set(phaseSoldiers.map((soldier) => soldier.id)));
    setBloodStarted(true);
  };

  const handleBloodDeselectAll = () => {
    setBloodSelectedIds(new Set());
  };

  const handleBloodToggle = (id: string) => {
    setBloodSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const handleBloodSave = () => {
    if (bloodSelectedIds.size === 0) {
      toast({ title: "خطأ", description: "حدد الجنود المتبرعين", variant: "destructive" });
      return;
    }
    addBloodDonation({ date: bloodDate, soldierIds: Array.from(bloodSelectedIds), notes: bloodNotes });
    toast({ title: `✓ تم تسجيل التبرع بالدم (${bloodSelectedIds.size} جندي)` });
    setBloodDate(new Date().toISOString().split("T")[0]);
    setBloodNotes("");
    setBloodSelectedIds(new Set());
    setBloodStarted(false);
  };

  const downloadSerumTemplate = () => {
    const headers = ["الرقم العسكري", "نوع المصل"];
    const worksheet = XLSX.utils.aoa_to_sheet([headers]);
    worksheet["!cols"] = [{ wch: 20 }, { wch: 20 }];
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "المصل");
    XLSX.writeFile(workbook, "نموذج_المصل.xlsx");
    toast({ title: "تم تحميل النموذج", description: "النموذج يحتوي على عمودي الرقم العسكري ونوع المصل" });
  };

  const handleSerumImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const workbook = XLSX.read(event.target?.result, { type: "binary" });
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json<Record<string, string>>(worksheet, { defval: "" });
        const importedIds = new Set<string>();
        let notFound = 0;
        let importedSerumType = "";
        rows.forEach((row) => {
          const milNum = (row["الرقم العسكري"] || Object.values(row)[0] || "").toString().trim();
          const rowSerumType = (row["نوع المصل"] || row["serumType"] || "").toString().trim();
          if (!importedSerumType && rowSerumType) {
            importedSerumType = rowSerumType;
          }
          const soldier = phaseSoldiers.find((item) => item.militaryNumber === milNum);
          if (soldier) importedIds.add(soldier.id);
          else if (milNum) notFound++;
        });
        if (!serumType && importedSerumType) {
          setSerumType(importedSerumType);
        }
        setSerumSelectedIds(importedIds);
        setSerumStarted(true);
        toast({ title: `تم استيراد ${importedIds.size} جندي`, description: [importedSerumType ? `نوع المصل: ${importedSerumType}` : "", notFound > 0 ? `${notFound} رقم عسكري غير موجود` : ""].filter(Boolean).join(" | ") || undefined });
      } catch {
        toast({ title: "خطأ في قراءة الملف", variant: "destructive" });
      }
    };
    reader.readAsBinaryString(file);
    e.target.value = "";
  };

  const downloadBloodTemplate = () => {
    const headers = ["الرقم العسكري"];
    const worksheet = XLSX.utils.aoa_to_sheet([headers]);
    worksheet["!cols"] = [{ wch: 20 }];
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "التبرع");
    XLSX.writeFile(workbook, "نموذج_التبرع_بالدم.xlsx");
    toast({ title: "تم تحميل النموذج", description: "النموذج يحتوي على عمود الرقم العسكري فقط" });
  };

  const handleBloodImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const workbook = XLSX.read(event.target?.result, { type: "binary" });
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json<Record<string, string>>(worksheet, { defval: "" });
        const importedIds = new Set<string>();
        let notFound = 0;
        rows.forEach((row) => {
          const milNum = (row["الرقم العسكري"] || Object.values(row)[0] || "").toString().trim();
          const soldier = phaseSoldiers.find((item) => item.militaryNumber === milNum);
          if (soldier) importedIds.add(soldier.id);
          else if (milNum) notFound++;
        });
        setBloodSelectedIds(importedIds);
        setBloodStarted(true);
        toast({ title: `تم استيراد ${importedIds.size} جندي`, description: notFound > 0 ? `${notFound} رقم عسكري غير موجود` : undefined });
      } catch {
        toast({ title: "خطأ في قراءة الملف", variant: "destructive" });
      }
    };
    reader.readAsBinaryString(file);
    e.target.value = "";
  };

  const filteredBloodSoldiers = useMemo(() => {
    return phaseSoldiers.filter((soldier) => {
      if (bloodUnitFilter && soldier.unitId !== bloodUnitFilter) return false;
      if (bloodSearchQuery && !soldier.name.includes(bloodSearchQuery) && !soldier.militaryNumber.includes(bloodSearchQuery)) return false;
      return true;
    });
  }, [phaseSoldiers, bloodUnitFilter, bloodSearchQuery]);

  const navItems = MEDICAL_NAV_ITEMS;

  const tabProps = {
    activeClinic,
    searchQuery,
    setSearchQuery,
    page,
    setPage,
    pageSize,
    setPageSize,
    selectedPhaseId,
    safePage,
    totalPages,
    pagedList,
    allUnitFilter,
    setAllUnitFilter,
    allClinicFilter,
    setAllClinicFilter,
    allResultFilter,
    setAllResultFilter,
    allRecords,
    allSafePage,
    allTotalPages,
    allPagedRecords,
    units,
    visits,
    dismissals,
    serumRecords,
    bloodDonations,
    settings,
    settingsNewItems,
    setSettingsNewItems,
    addItem,
    removeItem,
    confirm,
    phaseSoldiers,
    statsData,
    statsLoading,
    getSoldierName,
    getSoldierMilNum,
    getUnitName,
    exportVisits,
    exportDismissals,
    downloadVisitTemplate,
    handleVisitImport,
    downloadDismissalTemplate,
    handleDismissalImport,
    serumType,
    setSerumType,
    serumDate,
    setSerumDate,
    serumNotes,
    setSerumNotes,
    serumStarted,
    setSerumStarted,
    serumSelectedIds,
    setSerumSelectedIds,
    handleSerumSelectAll,
    handleSerumDeselectAll,
    serumUnitFilter,
    setSerumUnitFilter,
    serumSearchQuery,
    setSerumSearchQuery,
    filteredSerumSoldiers,
    handleSerumToggle,
    handleSerumSave,
    setViewSerumId,
    deleteSerumRecord,
    serumTypes,
    addSerumType,
    deleteSerumType,
    downloadSerumTemplate,
    serumFileRef,
    handleSerumImport,
    bloodDate,
    setBloodDate,
    bloodNotes,
    setBloodNotes,
    bloodStarted,
    setBloodStarted,
    bloodSelectedIds,
    setBloodSelectedIds,
    handleBloodSelectAll,
    handleBloodDeselectAll,
    bloodUnitFilter,
    setBloodUnitFilter,
    bloodSearchQuery,
    setBloodSearchQuery,
    filteredBloodSoldiers,
    handleBloodToggle,
    handleBloodSave,
    setViewBloodId,
    deleteBloodDonation,
    downloadBloodTemplate,
    bloodFileRef,
    handleBloodImport,
    setQuickDialogOpen,
    clinicVisits,
    clinicVisitCounts,
    setHistorySoldierId,
    visitFileRef,
    extFilter,
    setExtFilter,
    extVisits,
    extAllVisits,
    extVisitCounts,
    setExtDialogOpen,
    setExtReturnVisitId,
    setExtReturnResult,
    setExtReturnNotes,
    setExtReturnProcedure,
    setExtReturnHospital,
    setExtReturnSpecialty,
    setEmergencyResultVisitId,
    setEmergencyResultValue,
    setEmergencyResultProcedure,
    setEmergencyResultNotes,
    setViewVisit,
    filteredDismissals,
    dismissalFileRef,
    dismissalFilter,
    setDismissalFilter,
    committeeCounts,
    setDismissalForm,
    setDismissalSoldierSearch,
    setShowAddDismissal,
    setDismissalResultId,
    setDismissalResultValue,
    setDismissalResultNotes,
    setCommitteeResultVisitId,
    setCommitteeResultValue,
    setCommitteeResultNotes,
    clearCommitteeReferral,
    deleteDismissal,
    setVisitForm,
    setSoldierSearch,
    setShowAddVisit,
    deleteVisit,
    toast,
    clinicIcons,
  };

  const dialogProps = {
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
    medicalStatusOptions: settings.internalMedicalStatuses,
    internalMedicalStatusOptions: settings.internalMedicalStatuses,
    viewSerumId,
    setViewSerumId,
    serumRecords,
    phaseSoldiers,
    viewBloodId,
    setViewBloodId,
    bloodDonations,
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-background flex" dir="rtl">
      <MedicalSidebar
        activeClinic={activeClinic}
        navItems={navItems}
        visitsCount={visits.length}
        dismissalsCount={dismissals.length}
        serumRecordsCount={serumRecords.length}
        bloodDonationsCount={bloodDonations.length}
        getClinicVisitsCount={(clinic) => visits.filter((visit) => clinic === "داخلية" ? visit.clinic === "داخلية" : isTargetVisit(visit, clinic)).length}
        onSelect={(clinic) => { setActiveClinic(clinic); setPage(1); setSearchQuery(""); }}
        onHome={() => navigate("/")}
        onLogout={handleLogout}
      />

      <main className="flex-1 min-h-screen">
        <MedicalHeader activeClinic={activeClinic} navItems={navItems} />
        <div className="p-8">
          <MedicalTabContent {...tabProps} />
        </div>
      </main>

      <MedicalDialogs {...dialogProps} />
    </div>
  );
};

export default Medical;
