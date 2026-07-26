import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useSoldiers, Soldier, EconomicStatus } from "@/contexts/SoldiersContext";
import { createDefaultBarracksItems, useBarracks, Barracks } from "@/contexts/BarracksContext";
import { createDefaultBathroomItems, useResources, Bathroom, CustomBrokenItem } from "@/contexts/ResourcesContext";
import { usePhases } from "@/contexts/PhasesContext";
import { useAttendance, AttendanceType } from "@/contexts/AttendanceContext";
import { usePunishments, PunishmentRecord } from "@/contexts/PunishmentsContext";
import { MedicalVisitsService, type FrontendClinicType } from "@/services/Medical/MedicalVisitsService";
import { Archive } from "lucide-react";
import * as XLSX from "xlsx";
import { useToast } from "@/hooks/use-toast";
import { useConfirm } from "@/components/ConfirmDialog";
import UnitPersonnelSidebar from "@/components/unit-personnel/UnitPersonnelSidebar";
import UnitPersonnelHeader from "@/components/unit-personnel/UnitPersonnelHeader";
import UnitSoldiersTab from "@/components/unit-personnel/UnitSoldiersTab";
import UnitHousingTab from "@/components/unit-personnel/UnitHousingTab";
import UnitAttendanceTab from "@/components/unit-personnel/UnitAttendanceTab";
import UnitPunishmentsTab from "@/components/unit-personnel/UnitPunishmentsTab";
import UnitBarracksTab from "@/components/unit-personnel/UnitBarracksTab";
import UnitResourcesTab from "@/components/unit-personnel/UnitResourcesTab";
import UnitMedicalTab from "@/components/unit-personnel/UnitMedicalTab";
import UnitStatsTab from "@/components/unit-personnel/UnitStatsTab";
import UnitSettingsTab from "@/components/unit-personnel/UnitSettingsTab";
import type { UnitPersonnelTab } from "@/components/unit-personnel/unitPersonnel.types";
import { ECONOMIC_STATUSES } from "@/components/unit-personnel/unitPersonnel.shared";
import { apiToGovernorate, governorateToApi, MARITAL, RELIGIONS } from "@/components/personnel/personnel.utils";
import { EGYPTIAN_GOVERNORATES } from "@/enums";
import {
  adminUnitsService,
  type SubUnit,
} from "@/services/Admin/AdminUnitsService";
import { soldiersService } from "@/services/Personnel/SoldiersService";
import { personnelSettingsService } from "@/services/Personnel/SettingsService";

type UnitImportError = {
  row: number;
  registryNumber: string;
  reason: string;
  data: Record<string, unknown>;
};

type UnitImportResult = {
  updated: number;
  errors: UnitImportError[];
};

const UnitPersonnel = () => {
  const { currentUnitId, currentUserLabel } = useAuth();
  const { soldiers, updateSoldier, bulkUpdateSoldiers, reloadSoldiers } = useSoldiers();
  const { barracks, addBarracks, updateBarracks, deleteBarracks, reloadBarracks } = useBarracks();
  const { bathrooms, addBathroom, updateBathroom, deleteBathroom, reloadBathrooms, customItems, addCustomItem, updateCustomItem, deleteCustomItem, reloadCustomItems } = useResources();
  const { selectedPhaseId, isViewingArchived, specializations, transferUnits, addSpecialization, removeSpecialization } = usePhases();
  const { attendanceTypes, addAttendanceType, updateAttendanceType, deleteAttendanceType } = useAttendance();
  const { punishmentTypes, punishmentRecords, reloadPunishmentTypes, reloadPunishmentRecords, addPunishmentType, updatePunishmentType, deletePunishmentType, addPunishmentRecord, updatePunishmentRecord, deletePunishmentRecord } = usePunishments();
  const { toast } = useToast();
  const confirm = useConfirm();

  const getAttName = (id: number | null | undefined) => attendanceTypes.find(t => t.id === String(id))?.name || "";
  const getAttColor = (id: number | null | undefined) => attendanceTypes.find(t => t.id === String(id))?.color || "#6b7280";
  const attNameToId = (name: string | null | undefined) => {
    const t = attendanceTypes.find(a => a.name === name);
    return t ? Number(t.id) : undefined;
  };

  const [activeTab, setActiveTab] = useState<UnitPersonnelTab>("soldiers");
  const [medDateFrom, setMedDateFrom] = useState("");
  const [medDateTo, setMedDateTo] = useState("");
  const [medClinicFilter, setMedClinicFilter] = useState<"" | FrontendClinicType>("");

  const [showAddAttType, setShowAddAttType] = useState(false);
  const [attTypeForm, setAttTypeForm] = useState<{ name: string; affectsStrength: boolean; color: string; parentId: string | null }>({ name: "", affectsStrength: false, color: "#6b7280", parentId: null });
  const [editAttType, setEditAttType] = useState<AttendanceType | null>(null);

  const currentUnitName = currentUserLabel || "الوحدة";
  const [subUnits, setSubUnits] = useState<SubUnit[]>([]);

  useEffect(() => {
    if (!currentUnitId) {
      setSubUnits([]);
      return;
    }

    let cancelled = false;

    const loadSubUnits = async () => {
      try {
        const response = await adminUnitsService.getSubUnitsByUnitId(currentUnitId);
        if (!cancelled) {
          setSubUnits(response);
        }
      } catch (error) {
        if (!cancelled) {
          setSubUnits([]);
          toast({
            title: "فشل تحميل الأجنحة/الكتائب",
            description:
              error instanceof Error ? error.message : "حدث خطأ غير متوقع.",
            variant: "destructive",
          });
        }
      }
    };

    void loadSubUnits();

    return () => {
      cancelled = true;
    };
  }, [currentUnitId, toast]);

  const unitSoldiers = useMemo(() => {
    return soldiers.filter(
      (s) =>
        String(s.unitId) === String(currentUnitId) &&
        (!selectedPhaseId || String(s.phaseId) === String(selectedPhaseId)),
    );
  }, [soldiers, currentUnitId, selectedPhaseId]);

  const unitBarracks = useMemo(() => {
    const subIds = new Set(subUnits.map((s) => String(s.id)));
    return barracks.filter((b) => subIds.has(String(b.subUnitId)));
  }, [barracks, subUnits]);

  const unitBathrooms = useMemo(() => {
    const subIds = new Set(subUnits.map((s) => String(s.id)));
    return bathrooms.filter((b) => subIds.has(String(b.subUnitId)));
  }, [bathrooms, subUnits]);

  const unitCustomItems = useMemo(() => {
    const subIds = new Set(subUnits.map((s) => String(s.id)));
    return customItems.filter((i) => subIds.has(String(i.subUnitId)));
  }, [customItems, subUnits]);

  const availableSpecializations = useMemo(() => {
    const names = new Set<string>();

    specializations.forEach((name) => {
      if (name) names.add(name);
    });

    unitSoldiers.forEach((soldier) => {
      const specializationName =
        typeof soldier.specialization === "string"
          ? soldier.specialization
          : soldier.specialization?.name;

      if (specializationName) {
        names.add(specializationName);
      }
    });

    return Array.from(names);
  }, [specializations, unitSoldiers]);

  const getSubUnitName = (id: string) => subUnits.find((s) => String(s.id) === String(id))?.name || "غير محدد";
  const getBarracksName = (id: string) => barracks.find((b) => String(b.id) === String(id))?.name || "غير محدد";
  const getBarracksUsable = (b: Barracks) => b.usableCapacity;
  const getBarracksAvailable = (b: Barracks) => b.availableCapacity;

  const [bulkSubUnit, setBulkSubUnit] = useState("");
  const [bulkBarracksFilter, setBulkBarracksFilter] = useState("");
  const [bulkSearch, setBulkSearch] = useState("");
  const [bulkMainAttendanceTypeId, setBulkMainAttendanceTypeId] = useState("");
  const [bulkSubAttendanceTypeId, setBulkSubAttendanceTypeId] = useState("");
  const [bulkReligion, setBulkReligion] = useState("");
  const [bulkMaritalStatus, setBulkMaritalStatus] = useState("");
  const [bulkGovernorate, setBulkGovernorate] = useState("");
  const [bulkEconomicStatus, setBulkEconomicStatus] = useState("");
  const [bulkHousingStatus, setBulkHousingStatus] = useState("");
  const [bulkTransferUnit, setBulkTransferUnit] = useState("");
  const [bulkSelectedIds, setBulkSelectedIds] = useState<string[]>([]);
  const [bulkAttendance, setBulkAttendance] = useState("");
  const [bulkSecondaryAttendance, setBulkSecondaryAttendance] = useState("");

  const bulkFiltered = useMemo(() => {
    return unitSoldiers.filter((s) => {
      if (bulkSubUnit && s.subUnitId !== bulkSubUnit) return false;
      if (bulkBarracksFilter && s.barracksId !== bulkBarracksFilter) return false;
      if (bulkSearch && !s.name.includes(bulkSearch) && !s.militaryNumber.includes(bulkSearch)) return false;
      return true;
    });
  }, [unitSoldiers, bulkSubUnit, bulkBarracksFilter, bulkSearch]);

  const [soldierFilters, setSoldierFilters] = useState({ search: "", subUnit: "", mainAttendanceTypeId: "", subAttendanceTypeId: "", barracks: "", religion: "", maritalStatus: "", economicStatus: "", governorate: "", weapon: "", housingStatus: "", transferUnit: "" });
  const [editingSoldier, setEditingSoldier] = useState<Soldier | null>(null);
  const [viewingSoldier, setViewingSoldier] = useState<Soldier | null>(null);
  const [unitImportResult, setUnitImportResult] = useState<UnitImportResult | null>(null);
  const [unitSoldiersRefreshKey, setUnitSoldiersRefreshKey] = useState(0);
  const [soldiersPage, setSoldiersPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filteredSoldiers = useMemo(() => {
    return unitSoldiers.filter((s) => {
      if (soldierFilters.subUnit && s.subUnitId !== soldierFilters.subUnit) return false;
      if (soldierFilters.mainAttendanceTypeId && String(s.attendanceTypeId ?? "") !== soldierFilters.mainAttendanceTypeId) return false;
      if (soldierFilters.subAttendanceTypeId) {
        const soldierSubAttendanceId = s.subAttendanceType?.id ? String(s.subAttendanceType.id) : "";
        if (soldierSubAttendanceId !== soldierFilters.subAttendanceTypeId) return false;
      }
      if (soldierFilters.barracks && s.barracksId !== soldierFilters.barracks) return false;
      if (soldierFilters.religion && s.religion !== soldierFilters.religion) return false;
      if (soldierFilters.maritalStatus && s.maritalStatus !== soldierFilters.maritalStatus) return false;
      if (soldierFilters.economicStatus && s.economicStatus !== soldierFilters.economicStatus) return false;
      if (soldierFilters.governorate && s.governorate !== soldierFilters.governorate) return false;
      if (soldierFilters.weapon && s.weapon !== soldierFilters.weapon) return false;
      if (soldierFilters.transferUnit && (typeof s.transferUnit === "string" ? s.transferUnit : s.transferUnit?.name || "") !== soldierFilters.transferUnit) return false;
      if (soldierFilters.housingStatus === "housed" && !s.barracksId) return false;
      if (soldierFilters.housingStatus === "unhoused" && s.barracksId) return false;
      if (soldierFilters.search && !s.name.includes(soldierFilters.search) && !s.militaryNumber.includes(soldierFilters.search) && !s.registryNumber.includes(soldierFilters.search)) return false;
      return true;
    });
  }, [unitSoldiers, soldierFilters]);

  const [housingMode, setHousingMode] = useState<"manual" | "auto" | "transfer">("manual");
  const [autoSubUnitId, setAutoSubUnitId] = useState("");
  const [selectedSoldierIds, setSelectedSoldierIds] = useState<string[]>([]);
  const [housingSearch, setHousingSearch] = useState("");
  const [housingSubUnitId, setHousingSubUnitId] = useState("");
  const [targetBarracksId, setTargetBarracksId] = useState("");
  const [transferSourceBarracks, setTransferSourceBarracks] = useState("");
  const [transferSubUnitId, setTransferSubUnitId] = useState("");
  const [transferTargetSubUnitId, setTransferTargetSubUnitId] = useState("");
  const [transferTargetBarracksId, setTransferTargetBarracksId] = useState("");
  const [transferSearch, setTransferSearch] = useState("");
  const [transferSelectedIds, setTransferSelectedIds] = useState<string[]>([]);

  const unassignedSoldiers = unitSoldiers.filter((s) => !s.barracksId);

  const handleAutoHousing = async (sourceSoldiers = unassignedSoldiers) => {
    if (!autoSubUnitId) {
      toast({ title: "تنبيه", description: "اختر الجناح / الكتيبة أولاً", variant: "destructive" });
      return;
    }

    const targetBarracksList = unitBarracks.filter((b) => String(b.subUnitId) === String(autoSubUnitId));
    const toAssign = [...sourceSoldiers];
    if (toAssign.length === 0) {
      toast({ title: "تنبيه", description: "لا يوجد جنود بدون تسكين" });
      return;
    }
    if (targetBarracksList.length === 0) {
      toast({ title: "تنبيه", description: "لا توجد عنابر في هذا الجناح", variant: "destructive" });
      return;
    }
    let assigned = 0;
    const sortedBarracks = [...targetBarracksList].sort((a, b) => a.name.localeCompare(b.name));
    for (const b of sortedBarracks) {
      const avail = getBarracksAvailable(b);
      if (avail <= 0) continue;
      const batch = toAssign.slice(0, avail);
      if (batch.length === 0) break;
      await soldiersService.bulkHousing({
        soldierIds: batch.map((s) => Number(s.id)),
        subUnitId: Number(b.subUnitId),
        barracksId: Number(b.id),
      });
      toAssign.splice(0, batch.length);
      assigned += batch.length;
      if (toAssign.length === 0) break;
    }
    await reloadSoldiers();
    await reloadBarracks();
    toast({ title: "تم التسكين التلقائي", description: `تم تسكين ${assigned} جندي داخل ${getSubUnitName(autoSubUnitId)}${toAssign.length > 0 ? ` | متبقي ${toAssign.length} بدون سرير` : ""}` });
  };

  const handleUnhouse = async () => {
    if (transferSelectedIds.length === 0) return;
    await soldiersService.bulkHousing({
      soldierIds: transferSelectedIds.map((id) => Number(id)),
      subUnitId: null,
      barracksId: null,
    });
    await reloadSoldiers();
    await reloadBarracks();
    toast({ title: "تم إلغاء التسكين", description: `تم إلغاء تسكين ${transferSelectedIds.length} جندي` });
    setTransferSelectedIds([]);
  };

  const handleTransfer = async () => {
    if (transferSelectedIds.length === 0 || !transferTargetBarracksId) {
      toast({ title: "خطأ", description: "اختر جنود وعنبر", variant: "destructive" });
      return;
    }
    const b = barracks.find((br) => String(br.id) === String(transferTargetBarracksId));
    if (!b) return;
    const available = getBarracksAvailable(b);
    if (transferSelectedIds.length > available) {
      toast({ title: "خطأ", description: `العنبر متاح لـ ${available} فقط`, variant: "destructive" });
      return;
    }
    await soldiersService.bulkHousing({
      soldierIds: transferSelectedIds.map((id) => Number(id)),
      subUnitId: Number(b.subUnitId),
      barracksId: Number(transferTargetBarracksId),
    });
    await reloadSoldiers();
    await reloadBarracks();
    toast({ title: "تم النقل", description: `تم نقل ${transferSelectedIds.length} جندي` });
    setTransferSelectedIds([]);
    setTransferTargetBarracksId("");
  };

  const [showAddBarracks, setShowAddBarracks] = useState(false);
  const [barracksForm, setBarracksForm] = useState({ subUnitId: "", name: "", capacity: 44, brokenBeds: 0, brokenLockers: 0, items: createDefaultBarracksItems(44) });
  const [editBarracks, setEditBarracks] = useState<Barracks | null>(null);

  const handleAddBarracks = () => {
    if (!barracksForm.subUnitId || !barracksForm.name) {
      toast({ title: "خطأ", description: "أكمل البيانات", variant: "destructive" });
      return;
    }
    addBarracks(barracksForm);
    toast({ title: "تم إضافة العنبر" });
    setBarracksForm({ subUnitId: "", name: "", capacity: 44, brokenBeds: 0, brokenLockers: 0, items: createDefaultBarracksItems(44) });
    setShowAddBarracks(false);
  };

  const [showAddBathroom, setShowAddBathroom] = useState(false);
  const [bathroomForm, setBathroomForm] = useState({ subUnitId: "", name: "", toilets: { total: 0, broken: 0 }, urinals: { total: 0, broken: 0 }, sinks: { total: 0, broken: 0 }, items: createDefaultBathroomItems() });
  const [editBathroom, setEditBathroom] = useState<Bathroom | null>(null);
  const [showAddCustom, setShowAddCustom] = useState(false);
  const [customForm, setCustomForm] = useState({ subUnitId: "", name: "", total: 0, broken: 0 });
  const [editCustom, setEditCustom] = useState<CustomBrokenItem | null>(null);

  const [showAddPunishment, setShowAddPunishment] = useState(false);
  const [punishmentForm, setPunishmentForm] = useState({ soldierId: "", punishmentTypeId: "", reason: "", notes: "", date: new Date().toISOString().split("T")[0] });
  const [editPunishment, setEditPunishment] = useState<PunishmentRecord | null>(null);
  const [punishmentSearch, setPunishmentSearch] = useState("");
  const [showPunishmentSettings, setShowPunishmentSettings] = useState(false);
  const [newPunishmentTypeName, setNewPunishmentTypeName] = useState("");
  const [soldierComboOpen, setSoldierComboOpen] = useState(false);
  const [soldierComboSearch, setSoldierComboSearch] = useState("");
  const [editPunishmentType, setEditPunishmentType] = useState<{ id: string; name: string } | null>(null);
  const [punishmentPage, setPunishmentPage] = useState(1);

  useEffect(() => {
    if (activeTab !== "punishments") {
      return;
    }

    void reloadPunishmentTypes();
  }, [activeTab, reloadPunishmentTypes]);

  useEffect(() => {
    setPunishmentPage(1);
  }, [selectedPhaseId]);

  const unitPunishments = useMemo(() => {
    const unitSoldierIds = new Set(unitSoldiers.map((soldier) => String(soldier.id)));
    return punishmentRecords.filter((record) => unitSoldierIds.has(String(record.soldierId)));
  }, [punishmentRecords, unitSoldiers]);

  const filteredPunishments = useMemo(() => {
    if (!punishmentSearch) return unitPunishments;
    return unitPunishments.filter((record) => {
      const soldier = unitSoldiers.find(
        (candidate) => String(candidate.id) === String(record.soldierId),
      );
      return (
        soldier &&
        (soldier.name.includes(punishmentSearch) ||
          soldier.militaryNumber.includes(punishmentSearch) ||
          record.punishmentType.includes(punishmentSearch))
      );
    });
  }, [unitPunishments, punishmentSearch, unitSoldiers]);

  const [newSpecName, setNewSpecName] = useState("");

  const statsData = useMemo(() => {
    const totalSoldiers = unitSoldiers.length;
    const housed = unitSoldiers.filter((s) => s.barracksId).length;
    const unhoused = totalSoldiers - housed;
    const byAttendance: Record<string, number> = {};
    const byEconomic: Record<string, number> = {};
    const bySubUnit: Record<string, number> = {};
    let effectiveStrength = 0;

    unitSoldiers.forEach((s) => {
      const attName = getAttName(s.attendanceTypeId) || "غير محدد";
      byAttendance[attName] = (byAttendance[attName] || 0) + 1;
      byEconomic[s.economicStatus || "غير محدد"] = (byEconomic[s.economicStatus || "غير محدد"] || 0) + 1;
      bySubUnit[s.subUnitId || "غير مسكن"] = (bySubUnit[s.subUnitId || "غير مسكن"] || 0) + 1;
      if (s.subAttendanceType?.name === "موجود بالطابور" || s.secondaryAttendance === "موجود بالطابور") effectiveStrength++;
    });

    const absentCount = totalSoldiers - effectiveStrength;
    const totalBeds = unitBarracks.reduce((a, b) => a + b.capacity, 0);
    const totalBrokenBeds = unitBarracks.reduce((a, b) => a + b.brokenBeds, 0);
    const totalBrokenLockers = unitBarracks.reduce((a, b) => a + b.brokenLockers, 0);
    const totalUsable = unitBarracks.reduce((a, b) => a + b.capacity - Math.max(b.brokenBeds, b.brokenLockers), 0);
    const totalToilets = unitBathrooms.reduce((a, b) => a + b.toilets.total, 0);
    const brokenToilets = unitBathrooms.reduce((a, b) => a + b.toilets.broken, 0);
    const totalUrinals = unitBathrooms.reduce((a, b) => a + b.urinals.total, 0);
    const brokenUrinals = unitBathrooms.reduce((a, b) => a + b.urinals.broken, 0);
    const totalSinks = unitBathrooms.reduce((a, b) => a + b.sinks.total, 0);
    const brokenSinks = unitBathrooms.reduce((a, b) => a + b.sinks.broken, 0);

    return { totalSoldiers, housed, unhoused, byAttendance, byEconomic, bySubUnit, totalBeds, totalBrokenBeds, totalBrokenLockers, totalUsable, totalToilets, brokenToilets, totalUrinals, brokenUrinals, totalSinks, brokenSinks, barracksCount: unitBarracks.length, bathroomCount: unitBathrooms.length, effectiveStrength, absentCount };
  }, [unitSoldiers, unitBarracks, unitBathrooms, attendanceTypes]);

  const exportToExcel = (data: Record<string, unknown>[], fileName: string) => {
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
    XLSX.writeFile(wb, `${fileName}.xlsx`);
  };

  const exportFilteredSoldiers = (sourceSoldiers = filteredSoldiers) => {
    const data = sourceSoldiers.map((s) => ({
      "رقم السجل": s.registryNumber,
      "الرقم العسكري": s.militaryNumber,
      "الاسم": s.name,
      "السلاح": s.weapon,
      "الجناح/الكتيبة": s.subUnitId ? getSubUnitName(s.subUnitId) : "",
      "العنبر": s.barracksId ? getBarracksName(s.barracksId) : "",
      "التمام الرئيسي": getAttName(s.attendanceTypeId) || "",
      "التمام الفرعي": s.subAttendanceType?.name || s.secondaryAttendance || "",
      "الديانة": s.religionAr || s.religion || "",
      "الحالة الاجتماعية": s.maritalStatusAr || s.maritalStatus || "",
      "الحالة الاقتصادية": s.economicStatusAr || s.economicStatus || "",
      "المحافظة": s.governorate ? apiToGovernorate(s.governorate) : "",
      "التخصص": s.specialization || "",
    }));
    exportToExcel(data, `جنود_${currentUnitName}`);
    toast({ title: "تم التصدير", description: `تم تصدير ${data.length} جندي` });
  };

  const loadBarracksSoldiers = async (b: Barracks) => {
    const allSoldiers: Soldier[] = [];
    let page = 1;
    let totalPages = 1;

    do {
      const response = await soldiersService.getSoldiers({
        phaseId: selectedPhaseId || undefined,
        unitId: currentUnitId || undefined,
        barracksId: b.id,
        housingStatus: "housed",
        limit: 500,
        page,
        sortBy: "createdAt",
        sortOrder: "desc",
      });

      allSoldiers.push(...response.data);
      totalPages = response.meta?.totalPages ?? 1;
      page += 1;
    } while (page <= totalPages);

    return allSoldiers;
  };

  const exportBarracksSoldiers = async (b: Barracks) => {
    const bSoldiers = await loadBarracksSoldiers(b);
    const data = bSoldiers.map((s, i) => ({
      "م": i + 1,
      "رقم السجل": s.registryNumber,
      "الرقم العسكري": s.militaryNumber,
      "الاسم": s.name,
      "الجناح/الكتيبة": s.subUnit?.name || (s.subUnitId ? getSubUnitName(String(s.subUnitId)) : ""),
      "العنبر": s.barracks?.name || (s.barracksId ? getBarracksName(String(s.barracksId)) : ""),
      "السلاح": typeof s.weapon === "string" ? s.weapon : s.weapon?.name || "",
      "التمام الرئيسي": s.attendanceType?.name || getAttName(s.attendanceTypeId) || "",
      "التمام الفرعي": s.subAttendanceType?.name || s.secondaryAttendance || "",
    }));
    exportToExcel(data, `عنبر_${b.name}`);
    toast({ title: "تم التصدير", description: `تم تصدير ${data.length} جندي من ${b.name}` });
  };

  const handleSmartImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";
    setUnitImportResult(null);
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const wb = XLSX.read(evt.target?.result, { type: "binary" });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rows: Record<string, any>[] = XLSX.utils.sheet_to_json(ws);
        if (!rows.length) {
          toast({ title: "الملف فارغ", variant: "destructive" });
          return;
        }

        const [specializationResponse] = await Promise.all([
          personnelSettingsService.getSpecializations({ limit: 10000, page: 1 }),
        ]);

        let page = 1;
        let totalPages = 1;
        const allUnitPhaseSoldiers: Soldier[] = [];
        do {
          const response = await soldiersService.getSoldiers({
            page,
            limit: 100,
            unitId: currentUnitId || undefined,
            phaseId: selectedPhaseId || undefined,
            sortBy: "createdAt",
            sortOrder: "desc",
          });
          allUnitPhaseSoldiers.push(...response.data);
          totalPages = response.meta?.totalPages ?? 1;
          page += 1;
        } while (page <= totalPages);

        const soldiersByRegistry = new Map<string, Soldier[]>();
        allUnitPhaseSoldiers.forEach((soldier) => {
          const registrySoldiers = soldiersByRegistry.get(soldier.registryNumber) || [];
          registrySoldiers.push(soldier);
          soldiersByRegistry.set(soldier.registryNumber, registrySoldiers);
        });
        const specializationByName = new Map(
          specializationResponse.data.map((item) => [item.name, item.id]),
        );
        const religionToApiMap = { مسلم: "MUSLIM", مسيحى: "CHRISTIAN" } as const;
        const maritalToApiMap = { أعزب: "SINGLE", متزوج: "MARRIED" } as const;
        const ecoToApiMap = { منخفض: "LOW", متوسط: "MEDIUM", مرتفع: "HIGH" } as const;
        const bulkUpdates: Record<string, unknown>[] = [];
        const errors: UnitImportError[] = [];

        rows.forEach((row, index) => {
          const registryNumber = (row["رقم السجل"] || "").toString().trim();
          if (!registryNumber) {
            errors.push({ row: index + 2, registryNumber: "", reason: "رقم السجل مطلوب", data: row });
            return;
          }

          const matchingSoldiers = soldiersByRegistry.get(registryNumber) || [];
          if (matchingSoldiers.length === 0) {
            errors.push({ row: index + 2, registryNumber, reason: "رقم السجل غير موجود في هذه الوحدة", data: row });
            return;
          }
          if (matchingSoldiers.length > 1) {
            const militaryNumbers = matchingSoldiers.map((soldier) => soldier.militaryNumber).join("، ");
            errors.push({ row: index + 2, registryNumber, reason: `رقم السجل مكرر لأكثر من جندي: ${militaryNumbers}`, data: row });
            return;
          }

          const currentSoldier = matchingSoldiers[0];

          const updates: Record<string, unknown> = { registryNumber };
          if (selectedPhaseId) {
            updates.phaseId = Number(selectedPhaseId);
          }
          const reasons: string[] = [];

          const subUnitName = (row["الجناح/الكتيبة"] || "").toString().trim();
          const barracksName = (row["العنبر"] || "").toString().trim();
          const mainAttendance = (row["التمام الرئيسي"] || "").toString().trim();
          const subAttendance = (row["التمام الفرعي"] || "").toString().trim();
          const religion = (row["الديانة"] || "").toString().trim();
          const maritalStatus = (row["الحالة الاجتماعية"] || "").toString().trim();
          const economicStatus = (row["الحالة الاقتصادية"] || "").toString().trim();
          const governorate = (row["المحافظة"] || "").toString().trim();
          const specialization = (row["التخصص"] || "").toString().trim();
          const currentSubUnitName =
            currentSoldier.subUnit?.name ||
            (currentSoldier.subUnitId ? getSubUnitName(String(currentSoldier.subUnitId)) : "");
          const currentBarracksName =
            currentSoldier.barracks?.name ||
            (currentSoldier.barracksId ? getBarracksName(String(currentSoldier.barracksId)) : "");
          const currentMainAttendance =
            currentSoldier.attendanceType?.name || getAttName(currentSoldier.attendanceTypeId) || "";
          const currentSubAttendance =
            currentSoldier.subAttendanceType?.name || currentSoldier.secondaryAttendance || "";
          const currentReligion = currentSoldier.religionAr || currentSoldier.religion || "";
          const currentMaritalStatus = currentSoldier.maritalStatusAr || currentSoldier.maritalStatus || "";
          const currentEconomicStatus = currentSoldier.economicStatusAr || currentSoldier.economicStatus || "";
          const currentGovernorate = currentSoldier.governorate ? apiToGovernorate(currentSoldier.governorate) : "";
          const currentSpecialization =
            typeof currentSoldier.specialization === "string"
              ? currentSoldier.specialization
              : currentSoldier.specialization?.name || "";

          let effectiveSubUnitId = currentSoldier.subUnitId
            ? String(currentSoldier.subUnitId)
            : undefined;
          let effectiveAttendanceTypeId = currentSoldier.attendanceTypeId
            ? Number(currentSoldier.attendanceTypeId)
            : undefined;

          if (subUnitName && subUnitName !== currentSubUnitName) {
            const matchedSubUnit = subUnits.find((item) => item.name === subUnitName);
            if (!matchedSubUnit) {
              reasons.push(`الجناح/الكتيبة "${subUnitName}" غير موجود`);
            } else {
              updates.subUnitId = Number(matchedSubUnit.id);
              effectiveSubUnitId = String(matchedSubUnit.id);
            }
          }

          if (barracksName && barracksName !== currentBarracksName) {
            const matchingBarracks = unitBarracks.filter((item) => item.name === barracksName);
            const barracksInSubUnit = effectiveSubUnitId
              ? matchingBarracks.filter((item) => String(item.subUnitId) === effectiveSubUnitId)
              : matchingBarracks;

            if (barracksInSubUnit.length === 0) {
              reasons.push(
                effectiveSubUnitId
                  ? `العنبر "${barracksName}" غير موجود داخل الجناح/الكتيبة المحددة`
                  : `العنبر "${barracksName}" غير موجود`,
              );
            } else if (barracksInSubUnit.length > 1 && !effectiveSubUnitId) {
              reasons.push(`العنبر "${barracksName}" مكرر - اختر الجناح/الكتيبة أيضاً`);
            } else {
              const matchedBarracks = barracksInSubUnit[0];
              updates.barracksId = Number(matchedBarracks.id);
              if (updates.subUnitId === undefined && !effectiveSubUnitId) {
                updates.subUnitId = Number(matchedBarracks.subUnitId);
              }
            }
          }

          if (mainAttendance && mainAttendance !== currentMainAttendance) {
            const attendanceType = attendanceTypes.find(
              (item) => item.name === mainAttendance && !item.parentId,
            );
            if (!attendanceType) {
              reasons.push(`التمام الرئيسي "${mainAttendance}" غير موجود`);
            } else {
              updates.attendanceTypeId = Number(attendanceType.id);
              effectiveAttendanceTypeId = Number(attendanceType.id);
            }
          }

          if (subAttendance && subAttendance !== currentSubAttendance) {
            const subAttendanceType = attendanceTypes.find(
              (item) => item.name === subAttendance && item.parentId,
            );
            if (!subAttendanceType) {
              reasons.push(`التمام الفرعي "${subAttendance}" غير موجود`);
            } else {
              updates.subAttendanceTypeId = Number(subAttendanceType.id);
            }
          }

          if (religion && religion !== currentReligion) {
            if (!(RELIGIONS as readonly string[]).includes(religion)) {
              reasons.push(`الديانة "${religion}" غير صحيحة`);
            } else {
              updates.religion = religionToApiMap[religion as keyof typeof religionToApiMap];
            }
          }

          if (maritalStatus && maritalStatus !== currentMaritalStatus) {
            if (!(MARITAL as readonly string[]).includes(maritalStatus)) {
              reasons.push(`الحالة الاجتماعية "${maritalStatus}" غير صحيحة`);
            } else {
              updates.maritalStatus = maritalToApiMap[maritalStatus as keyof typeof maritalToApiMap];
            }
          }

          if (economicStatus && economicStatus !== currentEconomicStatus) {
            if (!ECONOMIC_STATUSES.includes(economicStatus as EconomicStatus)) {
              reasons.push(`الحالة الاقتصادية "${economicStatus}" غير صحيحة`);
            } else {
              updates.economicStatus = ecoToApiMap[economicStatus as keyof typeof ecoToApiMap];
            }
          }

          if (governorate && governorate !== currentGovernorate) {
            if (!EGYPTIAN_GOVERNORATES.includes(governorate)) {
              reasons.push(`المحافظة "${governorate}" غير موجودة`);
            } else {
              updates.governorate = governorateToApi(governorate);
            }
          }

          if (specialization && specialization !== currentSpecialization) {
            const specializationId = specializationByName.get(specialization);
            if (specializationId === undefined) {
              reasons.push(`التخصص "${specialization}" غير موجود`);
            } else {
              updates.specializationId = specializationId;
            }
          }

          if (reasons.length > 0) {
            errors.push({ row: index + 2, registryNumber, reason: reasons.join(" | "), data: row });
            return;
          }

          if (Object.keys(updates).length > 1) {
            bulkUpdates.push(updates);
          }
        });

        let updated = 0;
        if (bulkUpdates.length > 0) {
          const response = await soldiersService.bulkUpdateByRegistry({
            updates: bulkUpdates as any,
          });

          const responseUpdated =
            typeof response?.updated === "number"
              ? response.updated
              : typeof response?.data?.updated === "number"
                ? response.data.updated
                : bulkUpdates.length;
          updated = responseUpdated;

          const responseErrors = Array.isArray(response?.errors)
            ? response.errors
            : Array.isArray(response?.data?.errors)
              ? response.data.errors
              : [];

          if (responseErrors.length > 0) {
            responseErrors.forEach((error) => {
              const rowIndex = rows.findIndex(
                (row) => (row["رقم السجل"] || "").toString().trim() === error.registryNumber,
              );
              errors.push({
                row:
                  typeof error.index === "number"
                    ? error.index + 2
                    : rowIndex >= 0
                      ? rowIndex + 2
                      : 0,
                registryNumber: error.registryNumber || "",
                reason: `${error.field}: ${error.message}`,
                data: rowIndex >= 0 ? rows[rowIndex] : {},
              });
            });

            if (typeof response?.updated !== "number" && typeof response?.data?.updated !== "number") {
              updated = Math.max(0, bulkUpdates.length - responseErrors.length);
            }
          }
        }

        await reloadSoldiers();
        await reloadBarracks();
        setUnitImportResult({ updated, errors });
        setUnitSoldiersRefreshKey((current) => current + 1);

        const firstError = errors[0]
          ? ` أول خطأ في صف ${errors[0].row}: ${errors[0].reason}`
          : "";
        toast({
          title: errors.length > 0 ? "تم الاستيراد مع أخطاء" : "تم الاستيراد بنجاح",
          description:
            errors.length > 0
              ? `تم تحديث ${updated} جندي. فشل ${errors.length} صف.${firstError}`
              : updated > 0
                ? `تم تحديث ${updated} جندي بنجاح.`
                : "تم فحص الملف بنجاح ولا توجد تعديلات جديدة للتطبيق.",
          variant: errors.length > 0 ? "destructive" : undefined,
        });
      } catch {
        toast({ title: "خطأ في قراءة الملف", variant: "destructive" });
      }
    };
    reader.readAsBinaryString(file);
  };

  const downloadUnitImportErrors = () => {
    if (!unitImportResult?.errors.length) return;

    const headers = [
      "رقم الصف",
      "رقم السجل",
      "الجناح/الكتيبة",
      "العنبر",
      "التمام الرئيسي",
      "التمام الفرعي",
      "الديانة",
      "الحالة الاجتماعية",
      "الحالة الاقتصادية",
      "المحافظة",
      "التخصص",
      "سبب الخطأ",
    ];
    const data = unitImportResult.errors.map((error) => [
      error.row,
      error.registryNumber,
      error.data["الجناح/الكتيبة"] || "",
      error.data["العنبر"] || "",
      error.data["التمام الرئيسي"] || "",
      error.data["التمام الفرعي"] || "",
      error.data["الديانة"] || "",
      error.data["الحالة الاجتماعية"] || "",
      error.data["الحالة الاقتصادية"] || "",
      error.data["المحافظة"] || "",
      error.data["التخصص"] || "",
      error.reason,
    ]);
    const ws = XLSX.utils.aoa_to_sheet([headers, ...data]);
    ws["!cols"] = headers.map(() => ({ wch: 24 }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "أخطاء تحديث الجنود");
    XLSX.writeFile(wb, "أخطاء_تحديث_جنود_الوحدة.xlsx");
  };

  const printBarracks = async (b: Barracks) => {
    const bSoldiers = await loadBarracksSoldiers(b);
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    printWindow.document.write(`
      <html dir="rtl"><head><title>عنبر ${b.name}</title>
      <style>
        @page { size: A4 portrait; margin: 8mm; }
        body { font-family: Arial, sans-serif; padding: 8px; font-size: 10px; }
        .header { text-align: center; margin-bottom: 8px; }
        h1 { margin: 0 0 2px; font-size: 16px; }
        h3 { margin: 0; color: #666; font-size: 11px; font-weight: 600; }
        table { width: 100%; border-collapse: collapse; margin-top: 8px; }
        th, td { border: 1px solid #333; padding: 4px; text-align: right; font-size: 10px; }
        th { background: #f0f0f0; font-weight: bold; }
        .info { display: flex; justify-content: space-between; gap: 8px; margin-top: 6px; font-size: 10px; flex-wrap: wrap; }
        .info span { white-space: nowrap; }
        @media print { body { padding: 4px; } }
      </style></head><body>
      <div class="header">
        <h1>عنبر: ${b.name}</h1>
        <h3>${getSubUnitName(b.subUnitId)} - ${currentUnitName}</h3>
      </div>
      <div class="info">
        <span>السعة: ${b.capacity}</span>
        <span>صالح: ${b.capacity - Math.max(b.brokenBeds, b.brokenLockers)}</span>
        <span>أسِرّة خارج الخدمة: ${b.brokenBeds}</span>
        <span>دواليب خارج الخدمة: ${b.brokenLockers}</span>
        <span>مشغول: ${bSoldiers.length}</span>
      </div>
      <table>
        <thead><tr><th>م</th><th>رقم السجل</th><th>الاسم</th><th>الرقم العسكري</th><th>السلاح</th><th>التمام الرئيسي</th><th>التمام الفرعي</th></tr></thead>
        <tbody>${bSoldiers.map((s, i) => `<tr><td>${i + 1}</td><td>${s.registryNumber || ""}</td><td>${s.name || ""}</td><td>${s.militaryNumber}</td><td>${typeof s.weapon === "string" ? s.weapon : s.weapon?.name || ""}</td><td>${s.attendanceType?.name || getAttName(s.attendanceTypeId) || ""}</td><td>${s.subAttendanceType?.name || s.secondaryAttendance || ""}</td></tr>`).join("")}</tbody>
      </table>
      </body></html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <div className="min-h-screen bg-background flex" dir="rtl">
      <UnitPersonnelSidebar activeTab={activeTab} setActiveTab={setActiveTab} unitName={currentUnitName} />

      <main className="flex-1 min-h-screen">
        <UnitPersonnelHeader activeTab={activeTab} />

        <div className="p-8">
          {isViewingArchived && (
            <div className="bg-destructive/10 border border-destructive/30 rounded-2xl p-4 mb-6 flex items-center gap-3">
              <Archive className="w-5 h-5 text-destructive shrink-0" />
              <div>
                <p className="font-bold text-destructive text-sm">المرحلة منتهية - وضع العرض فقط</p>
                <p className="text-xs text-muted-foreground">لا يمكن تعديل البيانات. تواصل مع الأدمن لإعادة فتح المرحلة.</p>
              </div>
            </div>
          )}

          {activeTab === "soldiers" && <UnitSoldiersTab soldierFilters={soldierFilters} setSoldierFilters={setSoldierFilters} setSoldiersPage={setSoldiersPage} filteredSoldiers={filteredSoldiers} exportFilteredSoldiers={exportFilteredSoldiers} handleSmartImport={handleSmartImport} unitImportResult={unitImportResult} downloadUnitImportErrors={downloadUnitImportErrors} clearUnitImportResult={() => setUnitImportResult(null)} importRefreshKey={unitSoldiersRefreshKey} subUnits={subUnits} unitBarracks={unitBarracks} attendanceTypes={attendanceTypes} transferUnits={transferUnits} soldiersPage={soldiersPage} pageSize={pageSize} setPageSize={setPageSize} getSubUnitName={getSubUnitName} getBarracksName={getBarracksName} getAttName={getAttName} getAttColor={getAttColor} setViewingSoldier={setViewingSoldier} setEditingSoldier={setEditingSoldier} isViewingArchived={isViewingArchived} editingSoldier={editingSoldier} viewingSoldier={viewingSoldier} updateSoldier={updateSoldier} specializations={availableSpecializations} getBarracksAvailable={getBarracksAvailable} toast={toast} setEditingSoldierState={setEditingSoldier} setViewingSoldierState={setViewingSoldier} currentUnitId={currentUnitId} selectedPhaseId={selectedPhaseId} reloadBarracks={reloadBarracks} />}
          {activeTab === "housing" && <UnitHousingTab unitSoldiers={unitSoldiers} unassignedSoldiers={unassignedSoldiers} isViewingArchived={isViewingArchived} housingMode={housingMode} setHousingMode={setHousingMode} autoSubUnitId={autoSubUnitId} setAutoSubUnitId={setAutoSubUnitId} subUnits={subUnits} unitBarracks={unitBarracks} getSubUnitName={getSubUnitName} getBarracksAvailable={getBarracksAvailable} getBarracksUsable={getBarracksUsable} handleAutoHousing={handleAutoHousing} transferSubUnitId={transferSubUnitId} setTransferSubUnitId={setTransferSubUnitId} transferSourceBarracks={transferSourceBarracks} setTransferSourceBarracks={setTransferSourceBarracks} transferSelectedIds={transferSelectedIds} setTransferSelectedIds={setTransferSelectedIds} transferSearch={transferSearch} setTransferSearch={setTransferSearch} getBarracksName={getBarracksName} transferTargetSubUnitId={transferTargetSubUnitId} setTransferTargetSubUnitId={setTransferTargetSubUnitId} transferTargetBarracksId={transferTargetBarracksId} setTransferTargetBarracksId={setTransferTargetBarracksId} handleTransfer={handleTransfer} handleUnhouse={handleUnhouse} housingSubUnitId={housingSubUnitId} setHousingSubUnitId={setHousingSubUnitId} targetBarracksId={targetBarracksId} setTargetBarracksId={setTargetBarracksId} selectedSoldierIds={selectedSoldierIds} setSelectedSoldierIds={setSelectedSoldierIds} housingSearch={housingSearch} setHousingSearch={setHousingSearch} currentUnitId={currentUnitId} selectedPhaseId={selectedPhaseId} reloadSoldiers={reloadSoldiers} reloadBarracks={reloadBarracks} toast={toast} />}
          {activeTab === "attendance" && <UnitAttendanceTab bulkSubUnit={bulkSubUnit} setBulkSubUnit={setBulkSubUnit} bulkBarracksFilter={bulkBarracksFilter} setBulkBarracksFilter={setBulkBarracksFilter} bulkSearch={bulkSearch} setBulkSearch={setBulkSearch} bulkMainAttendanceTypeId={bulkMainAttendanceTypeId} setBulkMainAttendanceTypeId={setBulkMainAttendanceTypeId} bulkSubAttendanceTypeId={bulkSubAttendanceTypeId} setBulkSubAttendanceTypeId={setBulkSubAttendanceTypeId} bulkReligion={bulkReligion} setBulkReligion={setBulkReligion} bulkMaritalStatus={bulkMaritalStatus} setBulkMaritalStatus={setBulkMaritalStatus} bulkGovernorate={bulkGovernorate} setBulkGovernorate={setBulkGovernorate} bulkEconomicStatus={bulkEconomicStatus} setBulkEconomicStatus={setBulkEconomicStatus} bulkHousingStatus={bulkHousingStatus} setBulkHousingStatus={setBulkHousingStatus} bulkTransferUnit={bulkTransferUnit} setBulkTransferUnit={setBulkTransferUnit} transferUnits={transferUnits} subUnits={subUnits} unitBarracks={unitBarracks} bulkSelectedIds={bulkSelectedIds} setBulkSelectedIds={setBulkSelectedIds} bulkFiltered={bulkFiltered} getAttName={getAttName} getAttColor={getAttColor} attendanceTypes={attendanceTypes} bulkAttendance={bulkAttendance} setBulkAttendance={setBulkAttendance} bulkSecondaryAttendance={bulkSecondaryAttendance} setBulkSecondaryAttendance={setBulkSecondaryAttendance} attNameToId={attNameToId} bulkUpdateSoldiers={bulkUpdateSoldiers} toast={toast} unitSoldiers={unitSoldiers} showAddAttType={showAddAttType} setShowAddAttType={setShowAddAttType} attTypeForm={attTypeForm} setAttTypeForm={setAttTypeForm} editAttType={editAttType} setEditAttType={setEditAttType} addAttendanceType={addAttendanceType} updateAttendanceType={updateAttendanceType} deleteAttendanceType={deleteAttendanceType} confirm={confirm} statsData={statsData} currentUnitId={currentUnitId} selectedPhaseId={selectedPhaseId} reloadSoldiers={reloadSoldiers} />}
          {activeTab === "punishments" && <UnitPunishmentsTab setShowPunishmentSettings={setShowPunishmentSettings} setPunishmentForm={setPunishmentForm} setShowAddPunishment={setShowAddPunishment} punishmentSearch={punishmentSearch} setPunishmentSearch={setPunishmentSearch} setPunishmentPage={setPunishmentPage} filteredPunishments={filteredPunishments} punishmentPage={punishmentPage} unitSoldiers={unitSoldiers} setEditPunishment={setEditPunishment} confirm={confirm} deletePunishmentRecord={deletePunishmentRecord} toast={toast} showAddPunishment={showAddPunishment} punishmentForm={punishmentForm} soldierComboOpen={soldierComboOpen} setSoldierComboOpen={setSoldierComboOpen} soldierComboSearch={soldierComboSearch} setSoldierComboSearch={setSoldierComboSearch} punishmentTypes={punishmentTypes} addPunishmentRecord={addPunishmentRecord} editPunishment={editPunishment} updatePunishmentRecord={updatePunishmentRecord} showPunishmentSettings={showPunishmentSettings} newPunishmentTypeName={newPunishmentTypeName} setNewPunishmentTypeName={setNewPunishmentTypeName} addPunishmentType={addPunishmentType} editPunishmentType={editPunishmentType} setEditPunishmentType={setEditPunishmentType} updatePunishmentType={updatePunishmentType} deletePunishmentType={deletePunishmentType} currentUnitId={currentUnitId} selectedPhaseId={selectedPhaseId} />}
          {activeTab === "barracks" && <UnitBarracksTab unitBarracks={unitBarracks} unitSoldiers={unitSoldiers} getBarracksUsable={getBarracksUsable} getSubUnitName={getSubUnitName} printBarracks={printBarracks} exportBarracksSoldiers={exportBarracksSoldiers} setEditBarracks={setEditBarracks} confirm={confirm} deleteBarracks={deleteBarracks} toast={toast} showAddBarracks={showAddBarracks} setShowAddBarracks={setShowAddBarracks} barracksForm={barracksForm} setBarracksForm={setBarracksForm} subUnits={subUnits} handleAddBarracks={handleAddBarracks} editBarracks={editBarracks} updateBarracks={updateBarracks} setEditBarracksState={setEditBarracks} />}
          {activeTab === "resources" && <UnitResourcesTab unitBathrooms={unitBathrooms} unitCustomItems={unitCustomItems} reloadBathrooms={reloadBathrooms} reloadCustomItems={reloadCustomItems} getSubUnitName={getSubUnitName} setShowAddBathroom={setShowAddBathroom} setEditBathroom={setEditBathroom} confirm={confirm} deleteBathroom={deleteBathroom} toast={toast} setShowAddCustom={setShowAddCustom} setEditCustom={setEditCustom} deleteCustomItem={deleteCustomItem} showAddBathroom={showAddBathroom} setShowAddBathroomState={setShowAddBathroom} bathroomForm={bathroomForm} setBathroomForm={setBathroomForm} subUnits={subUnits} addBathroom={addBathroom} showAddCustom={showAddCustom} setShowAddCustomState={setShowAddCustom} customForm={customForm} setCustomForm={setCustomForm} addCustomItem={addCustomItem} editBathroom={editBathroom} updateBathroom={updateBathroom} setEditBathroomState={setEditBathroom} editCustom={editCustom} updateCustomItem={updateCustomItem} setEditCustomState={setEditCustom} />}
          {activeTab === "medical" && <UnitMedicalTabContainer unitSoldiers={unitSoldiers} currentUnitId={currentUnitId} selectedPhaseId={selectedPhaseId} medDateFrom={medDateFrom} setMedDateFrom={setMedDateFrom} medDateTo={medDateTo} setMedDateTo={setMedDateTo} medClinicFilter={medClinicFilter} setMedClinicFilter={setMedClinicFilter} />}
          {activeTab === "stats" && <UnitStatsTab attendanceTypes={attendanceTypes} currentUnitId={currentUnitId} selectedPhaseId={selectedPhaseId} />}
          {activeTab === "settings" && <UnitSettingsTab newSpecName={newSpecName} setNewSpecName={setNewSpecName} addSpecialization={addSpecialization} specializations={availableSpecializations} removeSpecialization={removeSpecialization} confirm={confirm} toast={toast} />}
        </div>
      </main>
    </div>
  );
};

const UnitMedicalTabContainer = ({
  unitSoldiers,
  currentUnitId,
  selectedPhaseId,
  medDateFrom,
  setMedDateFrom,
  medDateTo,
  setMedDateTo,
  medClinicFilter,
  setMedClinicFilter,
}) => {
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!currentUnitId) {
      setVisits([]);
      return;
    }

    let cancelled = false;

    const loadUnitVisits = async () => {
      setLoading(true);
      setError("");

      try {
        const firstPage = await MedicalVisitsService.getAll({
          page: 1,
          limit: 500,
          startDate: medDateFrom || undefined,
          endDate: medDateTo || undefined,
          unitId: currentUnitId,
          phaseId: selectedPhaseId || undefined,
          clinic: medClinicFilter || undefined,
          resultStatus: "pending",
        });
        const allVisits = [...firstPage.data];

        for (let nextPage = 2; nextPage <= firstPage.meta.totalPages; nextPage += 1) {
          const response = await MedicalVisitsService.getAll({
            page: nextPage,
            limit: 500,
            startDate: medDateFrom || undefined,
            endDate: medDateTo || undefined,
            unitId: currentUnitId,
            phaseId: selectedPhaseId || undefined,
            clinic: medClinicFilter || undefined,
            resultStatus: "pending",
          });
          allVisits.push(...response.data);
        }

        if (!cancelled) setVisits(allVisits);
      } catch (loadError) {
        if (!cancelled) {
          setVisits([]);
          setError(loadError instanceof Error ? loadError.message : "فشل تحميل مواعيد العيادات");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadUnitVisits();

    return () => {
      cancelled = true;
    };
  }, [currentUnitId, selectedPhaseId, medDateFrom, medDateTo, medClinicFilter]);

  return (
    <UnitMedicalTab
      unitSoldiers={unitSoldiers}
      visits={visits}
      loading={loading}
      error={error}
      medDateFrom={medDateFrom}
      setMedDateFrom={setMedDateFrom}
      medDateTo={medDateTo}
      setMedDateTo={setMedDateTo}
      clinicFilter={medClinicFilter}
      setClinicFilter={setMedClinicFilter}
    />
  );
};

export default UnitPersonnel;
