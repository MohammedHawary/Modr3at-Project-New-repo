import { useState, useMemo, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  useSoldiers,
  EGYPTIAN_GOVERNORATES,
  Soldier,
  EconomicStatus,
} from "@/contexts/SoldiersContext";
import { useAttendance, AttendanceType } from "@/contexts/AttendanceContext";
import { useUnits } from "@/contexts/UnitsContext";
import { usePhases } from "@/contexts/PhasesContext";
import {
  registerSoldiersService,
  type CreateSoldierPayload,
} from "@/services/Personnel/RegisterSoldiersService";
import {
  personnelSettingsService,
  type Weapon,
  type Specialization,
  type TransferUnit,
} from "@/services/Personnel/SettingsService";
import * as XLSX from "xlsx";
import {
  LogOut,
  Home,
  UserPlus,
  BarChart3,
  Users,
  Search,
  X,
  Trash2,
  Edit2,
  Eye,
  Settings,
  Archive,
  Play,
  AlertTriangle,
  Download,
  Upload,
  FileSpreadsheet,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ClipboardList,
  Plus,
  Check,
  ChevronsUpDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { useToast } from "@/hooks/use-toast";
import { useConfirm } from "@/components/ConfirmDialog";
import SettingsPanel from "@/components/SettingsPanel";

const RELIGIONS = ["مسلم", "مسيحى"] as const;
const MARITAL = ["أعزب", "متزوج", "أخرى"] as const;

const selectClass =
  "w-full h-10 rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const toOptionalNumber = (value?: string) => {
  if (!value) return undefined;
  const numberValue = Number(value);
  return Number.isFinite(numberValue) ? numberValue : undefined;
};

const religionToApi = (
  religion: Soldier["religion"],
): CreateSoldierPayload["religion"] => {
  switch (religion) {
    case "مسيحى":
      return "CHRISTIAN";
    case "مسلم":
    default:
      return "MUSLIM";
  }
};

const maritalStatusToApi = (
  status: Soldier["maritalStatus"],
): CreateSoldierPayload["maritalStatus"] => {
  switch (status) {
    case "متزوج":
      return "MARRIED";
    case "أخرى":
      return undefined;
    case "أعزب":
    default:
      return "SINGLE";
  }
};

const getAttName = (id: number | null | undefined, types: AttendanceType[]) =>
  types.find((t) => t.id === String(id))?.name || "";

const Personnel = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const {
    soldiers,
    addSoldier,
    updateSoldier,
    deleteSoldier,
    bulkUpdateSoldiers,
    reloadSoldiers,
  } = useSoldiers();
  const {
    attendanceTypes,
    addAttendanceType,
    updateAttendanceType,
    deleteAttendanceType,
  } = useAttendance();
  const { units } = useUnits();
  const {
    phases,
    activePhase,
    addPhase,
    updatePhaseExpectedCount,
    endPhase,
    selectedPhaseId,
    setSelectedPhaseId,
    isViewingArchived,
  } = usePhases();
  const { toast } = useToast();
  const confirm = useConfirm();
  const [activeTab, setActiveTab] = useState<
    "register" | "soldiers" | "transfers" | "attendance" | "stats" | "settings"
  >("soldiers");

  // Attendance state
  const [bulkUnitFilter, setBulkUnitFilter] = useState("");
  const [bulkGovFilter, setBulkGovFilter] = useState("");
  const [bulkSearch, setBulkSearch] = useState("");
  const [bulkSelectedIds, setBulkSelectedIds] = useState<string[]>([]);
  const [bulkAttendance, setBulkAttendance] = useState("");
  const [bulkSecondaryAttendance, setBulkSecondaryAttendance] = useState("");
  const [showAddAttType, setShowAddAttType] = useState(false);
  const [attTypeForm, setAttTypeForm] = useState<{
    name: string;
    affectsStrength: boolean;
    color: string;
    parentId: string | null;
  }>({ name: "", affectsStrength: false, color: "#6b7280", parentId: null });
  const [editAttType, setEditAttType] = useState<AttendanceType | null>(null);

  const emptyForm = {
    name: "",
    militaryNumber: "",
    registryNumber: "",
    unitId: "",
    weapon: "",
    specialization: "",
    religion: "مسلم" as Soldier["religion"],
    governorate: "",
    maritalStatus: "أعزب" as Soldier["maritalStatus"],
    attendanceTypeId: undefined,
    secondaryAttendance: "",
    transferUnit: "",
    transferDate: "",
  };
  const [form, setForm] = useState(emptyForm);
  const [weaponOptions, setWeaponOptions] = useState<Weapon[]>([]);
  const [specializationOptions, setSpecializationOptions] = useState<
    Specialization[]
  >([]);
  const [transferUnitOptions, setTransferUnitOptions] = useState<
    TransferUnit[]
  >([]);
  const weaponNames = useMemo(
    () => weaponOptions.map((weapon) => weapon.name),
    [weaponOptions],
  );
  const specializationNames = useMemo(
    () => specializationOptions.map((specialization) => specialization.name),
    [specializationOptions],
  );
  const transferUnitNames = useMemo(
    () => transferUnitOptions.map((unit) => unit.name),
    [transferUnitOptions],
  );

  // Edit dialog
  const [editSoldier, setEditSoldier] = useState<Soldier | null>(null);
  const [editForm, setEditForm] = useState(emptyForm);

  // View dialog
  const [viewSoldier, setViewSoldier] = useState<Soldier | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Soldier | null>(null);

  // Filters
  const [filters, setFilters] = useState({
    unit: "",
    governorate: "",
    religion: "",
    maritalStatus: "",
    search: "",
    attendanceTypeId: "",
    transferUnit: "",
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Transfer unit combobox
  const [transferUnitOpen, setTransferUnitOpen] = useState(false);

  // Bulk transfer by registry range
  const [transferRangeFrom, setTransferRangeFrom] = useState("");
  const [transferRangeTo, setTransferRangeTo] = useState("");
  const [transferRangeUnit, setTransferRangeUnit] = useState("");
  const [transferRangeUnitOpen, setTransferRangeUnitOpen] = useState(false);

  // Excel upload
  const fileInputRef = useRef<HTMLInputElement>(null);
  const updateFileInputRef = useRef<HTMLInputElement>(null);
  const transferUnitsFileRef = useRef<HTMLInputElement>(null);
  const [importResult, setImportResult] = useState<{
    added: number;
    errors: { row: number; data: Record<string, string>; reason: string }[];
  } | null>(null);
  const [updateResult, setUpdateResult] = useState<{
    updated: number;
    errors: { row: number; militaryNumber: string; reason: string }[];
  } | null>(null);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  useEffect(() => {
    const loadWeaponOptions = async () => {
      try {
        const response = await personnelSettingsService.getWeapons();
        setWeaponOptions(response.data);
      } catch (error) {
        toast({
          title: "خطأ",
          description:
            error instanceof Error ? error.message : "تعذر تحميل الأسلحة",
          variant: "destructive",
        });
      }
    };

    loadWeaponOptions();
  }, [toast]);

  const reloadWeaponOptions = async () => {
    const response = await personnelSettingsService.getWeapons();
    setWeaponOptions(response.data);
  };

  const createWeapon = async (name: string) => {
    await personnelSettingsService.createWeapon(name);
    await reloadWeaponOptions();
  };

  const deleteWeapon = async (id: number) => {
    await personnelSettingsService.deleteWeapon(id);
    await reloadWeaponOptions();
  };

  const loadSpecializationOptions = async () => {
    try {
      const response = await personnelSettingsService.getSpecializations();
      setSpecializationOptions(response.data);
    } catch (error) {
      toast({
        title: "خطأ",
        description:
          error instanceof Error ? error.message : "تعذر تحميل التخصصات",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    loadSpecializationOptions();
  }, []);

  const createSpecialization = async (name: string) => {
    await personnelSettingsService.createSpecialization(name);
    await loadSpecializationOptions();
  };

  const deleteSpecialization = async (id: number) => {
    await personnelSettingsService.deleteSpecialization(id);
    await loadSpecializationOptions();
  };

  const loadTransferUnitOptions = async () => {
    try {
      const response = await personnelSettingsService.getTransferUnits();
      setTransferUnitOptions(response.data);
    } catch (error) {
      toast({
        title: "خطأ",
        description:
          error instanceof Error ? error.message : "تعذر تحميل وحدات الترحيل",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    loadTransferUnitOptions();
  }, []);

  const createTransferUnit = async (name: string) => {
    await personnelSettingsService.createTransferUnit(name);
    await loadTransferUnitOptions();
  };

  const deleteTransferUnit = async (id: number) => {
    await personnelSettingsService.deleteTransferUnit(id);
    await loadTransferUnitOptions();
  };

  const downloadTemplate = () => {
    const headers = [
      "الاسم الكامل",
      "الرقم العسكري",
      "رقم السجل",
      "الوحدة",
      "السلاح",
      "الديانة",
      "المحافظة",
      "الحالة الاجتماعية",
    ];
    const exampleRow = [
      "محمد أحمد",
      "123456",
      "789",
      units[0]?.name || "اسم الوحدة",
      weaponNames[0] || "اسم السلاح",
      "مسلم",
      "القاهرة",
      "أعزب",
    ];
    const ws = XLSX.utils.aoa_to_sheet([headers, exampleRow]);
    ws["!cols"] = headers.map(() => ({ wch: 20 }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "بيانات الجنود");
    XLSX.writeFile(wb, "نموذج_بيانات_الجنود.xlsx");
  };

  const handleExcelUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!selectedPhaseId) {
      toast({
        title: "خطأ",
        description: "لا توجد مرحلة محددة",
        variant: "destructive",
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const wb = XLSX.read(evt.target?.result, { type: "binary" });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json<Record<string, string>>(ws, {
          defval: "",
        });

        const errors: {
          row: number;
          data: Record<string, string>;
          reason: string;
        }[] = [];
        let added = 0;
        const existingMilNums = new Set(soldiers.map((s) => s.militaryNumber));

        rows.forEach((row, i) => {
          const name = (row["الاسم الكامل"] || "").toString().trim();
          const militaryNumber = (row["الرقم العسكري"] || "").toString().trim();
          const registryNumber = (row["رقم السجل"] || "").toString().trim();
          const unitName = (row["الوحدة"] || "").toString().trim();
          const weapon = (row["السلاح"] || "").toString().trim();
          const religion = (row["الديانة"] || "").toString().trim();
          const governorate = (row["المحافظة"] || "").toString().trim();
          const maritalStatus = (row["الحالة الاجتماعية"] || "")
            .toString()
            .trim();

          const reasons: string[] = [];
          if (!name) reasons.push("الاسم مطلوب");
          if (!militaryNumber) reasons.push("الرقم العسكري مطلوب");
          if (!registryNumber) reasons.push("رقم السجل مطلوب");

          const unit = units.find((u) => u.name === unitName);
          if (!unitName) reasons.push("الوحدة مطلوبة");
          else if (!unit) reasons.push(`الوحدة "${unitName}" غير موجودة`);

          if (weapon && !weaponNames.includes(weapon))
            reasons.push(`السلاح "${weapon}" غير موجود`);
          if (religion && !["مسلم", "مسيحى"].includes(religion))
            reasons.push(`الديانة "${religion}" غير صحيحة`);
          if (governorate && !EGYPTIAN_GOVERNORATES.includes(governorate))
            reasons.push(`المحافظة "${governorate}" غير موجودة`);
          if (
            maritalStatus &&
            !["أعزب", "متزوج", "أخرى"].includes(maritalStatus)
          )
            reasons.push(`الحالة "${maritalStatus}" غير صحيحة`);

          if (existingMilNums.has(militaryNumber))
            reasons.push("الرقم العسكري مسجل مسبقاً");

          if (reasons.length > 0) {
            errors.push({ row: i + 2, data: row, reason: reasons.join(" | ") });
          } else {
            addSoldier({
              name,
              militaryNumber,
              registryNumber,
              unitId: unit!.id,
              weapon: weapon || "",
              specialization: "",
              religion: (religion || "مسلم") as Soldier["religion"],
              governorate: governorate || "",
              maritalStatus: (maritalStatus ||
                "أعزب") as Soldier["maritalStatus"],
              phaseId: selectedPhaseId!,
            });
            existingMilNums.add(militaryNumber);
            added++;
          }
        });

        setImportResult({ added, errors });
        if (added > 0)
          toast({ title: "تم", description: `تم تسجيل ${added} جندي بنجاح` });
        if (errors.length > 0)
          toast({
            title: "تنبيه",
            description: `${errors.length} صف بهم أخطاء`,
            variant: "destructive",
          });
      } catch {
        toast({
          title: "خطأ",
          description: "تعذر قراءة الملف",
          variant: "destructive",
        });
      }
    };
    reader.readAsBinaryString(file);
    e.target.value = "";
  };

  const downloadErrors = () => {
    if (!importResult?.errors.length) return;
    const headers = [
      "رقم الصف",
      "الاسم الكامل",
      "الرقم العسكري",
      "رقم السجل",
      "الوحدة",
      "السلاح",
      "الديانة",
      "المحافظة",
      "الحالة الاجتماعية",
      "سبب الخطأ",
    ];
    const data = importResult.errors.map((e) => [
      e.row,
      e.data["الاسم الكامل"] || "",
      e.data["الرقم العسكري"] || "",
      e.data["رقم السجل"] || "",
      e.data["الوحدة"] || "",
      e.data["السلاح"] || "",
      e.data["الديانة"] || "",
      e.data["المحافظة"] || "",
      e.data["الحالة الاجتماعية"] || "",
      e.reason,
    ]);
    const ws = XLSX.utils.aoa_to_sheet([headers, ...data]);
    ws["!cols"] = headers.map(() => ({ wch: 22 }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "أخطاء الاستيراد");
    XLSX.writeFile(wb, "أخطاء_استيراد_الجنود.xlsx");
  };

  const downloadUpdateTemplate = () => {
    const headers = [
      "الرقم العسكري",
      "الاسم الكامل",
      "رقم السجل",
      "الوحدة",
      "السلاح",
      "التخصص",
      "الديانة",
      "المحافظة",
      "الحالة الاجتماعية",
      "الحالة الاقتصادية",
      "التمام",
      "وحدة الترحيل",
      "تاريخ الترحيل",
    ];
    const data = phaseSoldiers.map((s) => [
      s.militaryNumber,
      s.name,
      s.registryNumber,
      units.find((u) => u.id === s.unitId)?.name || "",
      s.weapon || "",
      s.specialization || "",
      s.religion,
      s.governorate,
      s.maritalStatus,
      s.economicStatus || "",
      getAttName(s.attendanceTypeId, attendanceTypes) || "",
      s.transferUnit || "",
      s.transferDate || "",
    ]);
    const ws = XLSX.utils.aoa_to_sheet([headers, ...data]);
    ws["!cols"] = headers.map(() => ({ wch: 22 }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "تحديث بيانات الجنود");
    XLSX.writeFile(wb, "نموذج_تحديث_الجنود.xlsx");
  };

  const handleExcelUpdate = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const wb = XLSX.read(evt.target?.result, { type: "binary" });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json<Record<string, string>>(ws, {
          defval: "",
        });
        const errors: {
          row: number;
          militaryNumber: string;
          reason: string;
        }[] = [];
        let updated = 0;

        rows.forEach((row, i) => {
          const milNum = (row["الرقم العسكري"] || "").toString().trim();
          if (!milNum) {
            errors.push({
              row: i + 2,
              militaryNumber: "",
              reason: "الرقم العسكري مطلوب",
            });
            return;
          }

          const soldier = phaseSoldiers.find(
            (s) => s.militaryNumber === milNum,
          );
          if (!soldier) {
            errors.push({
              row: i + 2,
              militaryNumber: milNum,
              reason: "الرقم العسكري غير موجود",
            });
            return;
          }

          const updates: Partial<Omit<Soldier, "id">> = {};
          const reasons: string[] = [];

          const name = (row["الاسم الكامل"] || "").toString().trim();
          if (name) updates.name = name;

          const regNum = (row["رقم السجل"] || "").toString().trim();
          if (regNum) updates.registryNumber = regNum;

          const unitName = (row["الوحدة"] || "").toString().trim();
          if (unitName) {
            const unit = units.find((u) => u.name === unitName);
            if (!unit) reasons.push(`الوحدة "${unitName}" غير موجودة`);
            else updates.unitId = unit.id;
          }

          const weapon = (row["السلاح"] || "").toString().trim();
          if (weapon) {
            if (!weaponNames.includes(weapon))
              reasons.push(`السلاح "${weapon}" غير موجود`);
            else updates.weapon = weapon;
          }

          const specialization = (row["التخصص"] || "").toString().trim();
          if (specialization) {
            if (!specializationNames.includes(specialization))
              reasons.push(`التخصص "${specialization}" غير موجود`);
            else updates.specialization = specialization;
          }

          const religion = (row["الديانة"] || "").toString().trim();
          if (religion) {
            if (!(RELIGIONS as readonly string[]).includes(religion))
              reasons.push(`الديانة "${religion}" غير صحيحة`);
            else updates.religion = religion as Soldier["religion"];
          }

          const gov = (row["المحافظة"] || "").toString().trim();
          if (gov) {
            if (!EGYPTIAN_GOVERNORATES.includes(gov))
              reasons.push(`المحافظة "${gov}" غير موجودة`);
            else updates.governorate = gov;
          }

          const marital = (row["الحالة الاجتماعية"] || "").toString().trim();
          if (marital) {
            if (!(MARITAL as readonly string[]).includes(marital))
              reasons.push(`الحالة "${marital}" غير صحيحة`);
            else updates.maritalStatus = marital as Soldier["maritalStatus"];
          }

          const ecoStatus = (row["الحالة الاقتصادية"] || "").toString().trim();
          if (ecoStatus) updates.economicStatus = ecoStatus as EconomicStatus;

          const att = (row["التمام"] || "").toString().trim();
          if (att) {
            const attType = attendanceTypes.find((a) => a.name === att);
            if (!attType) reasons.push(`التمام "${att}" غير موجود`);
            else updates.attendanceTypeId = Number(attType.id);
          }

          const tUnit = (row["وحدة الترحيل"] || "").toString().trim();
          if (tUnit) {
            if (!transferUnitNames.includes(tUnit))
              reasons.push(`وحدة الترحيل "${tUnit}" غير موجودة`);
            else updates.transferUnit = tUnit;
          }

          const tDate = (row["تاريخ الترحيل"] || "").toString().trim();
          if (tDate) updates.transferDate = tDate;

          if (reasons.length > 0) {
            errors.push({
              row: i + 2,
              militaryNumber: milNum,
              reason: reasons.join(" | "),
            });
          } else if (Object.keys(updates).length > 0) {
            updateSoldier(soldier.id, updates);
            updated++;
          }
        });

        setUpdateResult({ updated, errors });
        if (updated > 0)
          toast({ title: "تم", description: `تم تحديث ${updated} جندي بنجاح` });
        if (errors.length > 0)
          toast({
            title: "تنبيه",
            description: `${errors.length} صف بهم أخطاء`,
            variant: "destructive",
          });
      } catch {
        toast({
          title: "خطأ",
          description: "تعذر قراءة الملف",
          variant: "destructive",
        });
      }
    };
    reader.readAsBinaryString(file);
    e.target.value = "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.militaryNumber || !form.registryNumber) {
      toast({
        title: "خطأ",
        description: "يرجى ملء جميع الحقول المطلوبة",
        variant: "destructive",
      });
      return;
    }
    if (soldiers.some((s) => s.militaryNumber === form.militaryNumber)) {
      toast({
        title: "خطأ",
        description: "الرقم العسكري مسجل مسبقاً",
        variant: "destructive",
      });
      return;
    }
    try {
      const payload: CreateSoldierPayload = {
        name: form.name.trim(),
        militaryNumber: form.militaryNumber.trim(),
        registryNumber: form.registryNumber.trim(),
        unitId: toOptionalNumber(form.unitId),
        phaseId: selectedPhaseId || activePhase?.id,
        weaponId: toOptionalNumber(form.weapon),
        specializationId: toOptionalNumber(form.specialization),
        religion: religionToApi(form.religion),
        governorate: form.governorate || undefined,
        maritalStatus: maritalStatusToApi(form.maritalStatus),
        attendanceTypeId: form.attendanceTypeId || undefined,
        transferDate: form.transferDate || undefined,
        arrivalDate: form.arrivalDate || undefined,
      };

      await registerSoldiersService.createSoldier(payload);
      await reloadSoldiers();
      toast({ title: "تم", description: `تم تسجيل الجندي ${form.name} بنجاح` });
      setForm(emptyForm);
    } catch (error) {
      toast({
        title: "خطأ",
        description:
          error instanceof Error ? error.message : "تعذر تسجيل الجندي",
        variant: "destructive",
      });
    }
  };

  const openEdit = (s: Soldier) => {
    setEditSoldier(s);
    setEditForm({
      name: s.name,
      militaryNumber: s.militaryNumber,
      registryNumber: s.registryNumber,
      unitId: s.unitId,
      weapon: s.weapon || "",
      specialization: s.specialization || "",
      religion: s.religion,
      governorate: s.governorate,
      maritalStatus: s.maritalStatus,
      attendanceTypeId: s.attendanceTypeId,
      secondaryAttendance: s.secondaryAttendance || "",
      transferUnit: s.transferUnit || "",
      transferDate: s.transferDate || "",
    });
  };

  const saveEdit = () => {
    if (!editSoldier) return;
    updateSoldier(editSoldier.id, editForm);
    toast({ title: "تم تعديل البيانات" });
    setEditSoldier(null);
  };

  // Filter by selected phase first, then by filters
  const phaseSoldiers = useMemo(() => {
    if (!selectedPhaseId) return soldiers;
    return soldiers.filter((s) => s.phaseId === selectedPhaseId);
  }, [soldiers, selectedPhaseId]);

  const filtered = useMemo(() => {
    return phaseSoldiers.filter((s) => {
      if (filters.unit && s.unitId !== filters.unit) return false;
      if (filters.governorate && s.governorate !== filters.governorate)
        return false;
      if (filters.religion && s.religion !== filters.religion) return false;
      if (filters.maritalStatus && s.maritalStatus !== filters.maritalStatus)
        return false;
      if (
        filters.attendanceTypeId &&
        String(s.attendanceTypeId ?? "") !== filters.attendanceTypeId
      )
        return false;
      if (
        filters.transferUnit &&
        (s.transferUnit || "") !== filters.transferUnit
      )
        return false;
      if (
        filters.search &&
        !s.name.includes(filters.search) &&
        !s.militaryNumber.includes(filters.search)
      )
        return false;
      return true;
    });
  }, [phaseSoldiers, filters]);

  const stats = useMemo(() => {
    const byUnit: Record<string, number> = {};
    const byGov: Record<string, number> = {};
    const byReligion: Record<string, number> = {};
    const byMarital: Record<string, number> = {};
    const byWeapon: Record<string, number> = {};
    phaseSoldiers.forEach((s) => {
      byUnit[s.unitId] = (byUnit[s.unitId] || 0) + 1;
      if (s.governorate) byGov[s.governorate] = (byGov[s.governorate] || 0) + 1;
      byReligion[s.religion] = (byReligion[s.religion] || 0) + 1;
      byMarital[s.maritalStatus] = (byMarital[s.maritalStatus] || 0) + 1;
      if (s.weapon) byWeapon[s.weapon] = (byWeapon[s.weapon] || 0) + 1;
    });
    return {
      total: phaseSoldiers.length,
      byUnit,
      byGov,
      byReligion,
      byMarital,
      byWeapon,
    };
  }, [phaseSoldiers]);

  const getUnitName = (id: string) =>
    units.find((u) => u.id === id)?.name || "غير محدد";

  const exportFilteredSoldiers = () => {
    const data = filtered.map((s) => ({
      الاسم: s.name,
      "الرقم العسكري": s.militaryNumber,
      "رقم السجل": s.registryNumber,
      الوحدة: getUnitName(s.unitId),
      السلاح: s.weapon,
      التخصص: s.specialization || "",
      الديانة: s.religion,
      المحافظة: s.governorate,
      "الحالة الاجتماعية": s.maritalStatus,
      "الحالة الاقتصادية": s.economicStatus || "",
      "التمام الرئيسي": getAttName(s.attendanceTypeId, attendanceTypes) || "",
      "التمام الفرعي": s.secondaryAttendance || "",
      "وحدة الترحيل": s.transferUnit || "",
      "تاريخ الترحيل": s.transferDate || "",
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    ws["!cols"] = Object.keys(data[0] || {}).map(() => ({ wch: 20 }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "الجنود");
    const hasFilters = Object.values(filters).some((v) => v);
    XLSX.writeFile(wb, hasFilters ? "جنود_مفلترة.xlsx" : "كل_الجنود.xlsx");
  };

  const handleBulkTransferByRange = async () => {
    if (!transferRangeFrom || !transferRangeTo || !transferRangeUnit) {
      toast({
        title: "خطأ",
        description: "يرجى ملء جميع الحقول (من سجل، إلى سجل، وحدة الترحيل)",
        variant: "destructive",
      });
      return;
    }
    const fromNum = parseInt(transferRangeFrom);
    const toNum = parseInt(transferRangeTo);
    if (isNaN(fromNum) || isNaN(toNum) || fromNum > toNum) {
      toast({
        title: "خطأ",
        description: "نطاق أرقام السجل غير صحيح",
        variant: "destructive",
      });
      return;
    }
    const today = new Date().toISOString().split("T")[0];
    const matching = phaseSoldiers.filter((s) => {
      const regNum = parseInt(s.registryNumber);
      return !isNaN(regNum) && regNum >= fromNum && regNum <= toNum;
    });
    if (matching.length === 0) {
      toast({
        title: "تنبيه",
        description: "لا يوجد جنود في هذا النطاق من أرقام السجل",
        variant: "destructive",
      });
      return;
    }
    for (const s of matching) {
      await updateSoldier(s.id, {
        transferUnit: transferRangeUnit,
        transferDate: today,
      });
    }
    toast({
      title: "تم",
      description: `تم ترحيل ${matching.length} جندي إلى "${transferRangeUnit}"`,
    });
    setTransferRangeFrom("");
    setTransferRangeTo("");
    setTransferRangeUnit("");
  };

  const bulkFiltered = useMemo(() => {
    return phaseSoldiers.filter((s) => {
      if (bulkUnitFilter && s.unitId !== bulkUnitFilter) return false;
      if (bulkGovFilter && s.governorate !== bulkGovFilter) return false;
      if (
        bulkSearch &&
        !s.name.includes(bulkSearch) &&
        !s.militaryNumber.includes(bulkSearch)
      )
        return false;
      return true;
    });
  }, [phaseSoldiers, bulkUnitFilter, bulkGovFilter, bulkSearch]);

  // Attendance stats
  const attendanceStats = useMemo(() => {
    const strengthAffectingTypeIds = new Set(
      attendanceTypes.filter((t) => t.affectsStrength).map((t) => t.id),
    );
    let absentCount = 0;
    const byAttendance: Record<string, number> = {};
    phaseSoldiers.forEach((s) => {
      const attName =
        getAttName(s.attendanceTypeId, attendanceTypes) || "غير محدد";
      byAttendance[attName] = (byAttendance[attName] || 0) + 1;
      if (
        s.attendanceTypeId &&
        strengthAffectingTypeIds.has(String(s.attendanceTypeId))
      )
        absentCount++;
    });
    return {
      total: phaseSoldiers.length,
      effectiveStrength: phaseSoldiers.length - absentCount,
      absentCount,
      byAttendance,
    };
  }, [phaseSoldiers, attendanceTypes]);

  const navItems = [
    { id: "soldiers" as const, label: "سجل الجنود", icon: Users },
    { id: "register" as const, label: "تسجيل جندي", icon: UserPlus },
    { id: "transfers" as const, label: "الترحيلات", icon: Archive },
    { id: "attendance" as const, label: "التمامات", icon: ClipboardList },
    { id: "stats" as const, label: "الإحصائيات", icon: BarChart3 },
    { id: "settings" as const, label: "الإعدادات", icon: Settings },
  ];

  const BATCHES = [
    "الدفعة الأولى",
    "الدفعة الثانية",
    "الدفعة الثالثة",
    "الدفعة الرابعة",
  ] as const;
  const [newBatch, setNewBatch] = useState(BATCHES[0] as string);
  const [newPhaseYear, setNewPhaseYear] = useState(
    new Date().getFullYear().toString(),
  );
  const [endPhaseTarget, setEndPhaseTarget] = useState<string | null>(null);
  const [newExpectedCount, setNewExpectedCount] = useState("");
  const currentPhase = phases.find((p) => p.id === selectedPhaseId);

  const InfoRow = ({ label, value }: { label: string; value: string }) => (
    <div className="flex items-start gap-3 py-3 border-b border-border/50 last:border-0">
      <span className="text-sm text-muted-foreground min-w-[100px] shrink-0">
        {label}
      </span>
      <span className="text-sm font-medium text-foreground">{value}</span>
    </div>
  );

  return (
    <div className="min-h-screen bg-background flex" dir="rtl">
      {/* Sidebar */}
      <aside className="w-64 bg-card border-l border-border flex flex-col shrink-0 sticky top-0 h-screen">
        <div className="p-6 border-b border-border">
          <div className="flex items-center gap-3">
            <Users className="w-8 h-8 text-primary" />
            <div>
              <h1 className="font-heading text-lg font-bold text-foreground">
                فوج الأفراد
              </h1>
              <p className="text-xs text-muted-foreground">
                تسجيل وإدارة الجنود
              </p>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all ${activeTab === item.id ? "bg-primary/10 text-primary font-bold border border-primary/20" : "text-muted-foreground hover:bg-accent hover:text-foreground"}`}
            >
              <item.icon className="w-5 h-5 shrink-0" />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="p-3 border-t border-border space-y-1">
          <button
            onClick={() => navigate("/")}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-muted-foreground hover:bg-accent hover:text-foreground transition-all"
          >
            <Home className="w-5 h-5" />
            <span>الصفحة الرئيسية</span>
          </button>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-destructive hover:bg-destructive/10 transition-all"
          >
            <LogOut className="w-5 h-5" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 min-h-screen">
        <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-xl px-8 py-4 flex items-center justify-between">
          <h2 className="font-heading text-xl font-bold text-foreground flex items-center gap-2">
            {(() => {
              const Icon = navItems.find((n) => n.id === activeTab)!.icon;
              return <Icon className="w-5 h-5 text-primary" />;
            })()}
            {navItems.find((n) => n.id === activeTab)?.label}
          </h2>
          {phases.length > 0 &&
            activeTab !== "settings" &&
            (() => {
              const years = [...new Set(phases.map((p) => p.year))]
                .sort()
                .reverse();
              const selectedPhase = phases.find(
                (p) => p.id === selectedPhaseId,
              );
              const filterYear = selectedPhase?.year || years[0] || "";
              const yearPhases = phases.filter((p) => p.year === filterYear);

              return (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">السنة:</span>
                  <select
                    value={filterYear}
                    onChange={(e) => {
                      const firstInYear = phases.find(
                        (p) => p.year === e.target.value,
                      );
                      if (firstInYear) setSelectedPhaseId(firstInYear.id);
                    }}
                    className="h-8 rounded-lg border border-input bg-background px-3 text-sm"
                  >
                    {years.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                  <span className="text-xs text-muted-foreground">الدفعة:</span>
                  <select
                    value={selectedPhaseId || ""}
                    onChange={(e) => setSelectedPhaseId(e.target.value)}
                    className="h-8 rounded-lg border border-input bg-background px-3 text-sm"
                  >
                    {yearPhases.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name.replace(` - ${p.year}`, "")}{" "}
                        {p.status === "ended" ? "(منتهية)" : ""}
                      </option>
                    ))}
                  </select>
                  {isViewingArchived && (
                    <span className="text-xs bg-destructive/10 text-destructive px-2 py-1 rounded-lg flex items-center gap-1">
                      <Archive className="w-3 h-3" /> أرشيف
                    </span>
                  )}
                </div>
              );
            })()}
        </header>

        <div className="p-8">
          {/* ===== SOLDIERS LIST ===== */}
          {activeTab === "soldiers" && (
            <div className="space-y-6">
              {/* Filters */}
              <div className="bg-card border border-border rounded-2xl p-5">
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-3">
                  <div className="relative lg:col-span-2">
                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      value={filters.search}
                      onChange={(e) =>
                        setFilters({ ...filters, search: e.target.value })
                      }
                      placeholder="بحث بالاسم أو الرقم العسكري..."
                      className="rounded-xl pr-9"
                    />
                  </div>
                  <select
                    value={filters.unit}
                    onChange={(e) =>
                      setFilters({ ...filters, unit: e.target.value })
                    }
                    className={selectClass}
                  >
                    <option value="">الوحدات</option>
                    {units.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={filters.governorate}
                    onChange={(e) =>
                      setFilters({ ...filters, governorate: e.target.value })
                    }
                    className={selectClass}
                  >
                    <option value="">المحافظات</option>
                    {EGYPTIAN_GOVERNORATES.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                  <select
                    value={filters.religion}
                    onChange={(e) =>
                      setFilters({ ...filters, religion: e.target.value })
                    }
                    className={selectClass}
                  >
                    <option value="">الديانة</option>
                    {RELIGIONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                  <select
                    value={filters.maritalStatus}
                    onChange={(e) =>
                      setFilters({ ...filters, maritalStatus: e.target.value })
                    }
                    className={selectClass}
                  >
                    <option value="">الحالات</option>
                    {MARITAL.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                  <select
                    value={filters.attendanceTypeId}
                    onChange={(e) =>
                      setFilters({
                        ...filters,
                        attendanceTypeId: e.target.value,
                      })
                    }
                    className={selectClass}
                  >
                    <option value="">التمامات</option>
                    {attendanceTypes.map((a) => (
                      <option key={a.id} value={String(a.id)}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        className={`${selectClass} justify-between overflow-hidden ${!filters.transferUnit ? "text-muted-foreground" : ""}`}
                      >
                        <span className="truncate">
                          {filters.transferUnit || "كل وحدات الترحيل"}
                        </span>
                        <ChevronsUpDown className="mr-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[250px] p-0" align="start">
                      <Command>
                        <CommandInput
                          placeholder="بحث عن وحدة..."
                          className="text-right"
                          dir="rtl"
                        />
                        <CommandList>
                          <CommandEmpty>لا توجد نتائج</CommandEmpty>
                          <CommandGroup>
                            <CommandItem
                              value="__all__"
                              onSelect={() =>
                                setFilters({ ...filters, transferUnit: "" })
                              }
                            >
                              <Check
                                className={`ml-2 h-4 w-4 ${!filters.transferUnit ? "opacity-100" : "opacity-0"}`}
                              />
                              كل وحدات الترحيل
                            </CommandItem>
                            {transferUnitNames.map((t) => (
                              <CommandItem
                                key={t}
                                value={t}
                                onSelect={() =>
                                  setFilters({ ...filters, transferUnit: t })
                                }
                              >
                                <Check
                                  className={`ml-2 h-4 w-4 ${filters.transferUnit === t ? "opacity-100" : "opacity-0"}`}
                                />
                                {t}
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>
                {Object.values(filters).some(Boolean) && (
                  <button
                    onClick={() =>
                      setFilters({
                        unit: "",
                        governorate: "",
                        religion: "",
                        maritalStatus: "",
                        search: "",
                        attendanceTypeId: "",
                        transferUnit: "",
                      })
                    }
                    className="mt-3 text-sm text-primary hover:underline flex items-center gap-1"
                  >
                    <X className="w-3 h-3" /> مسح الفلاتر
                  </button>
                )}
              </div>

              <div className="bg-card border border-border rounded-2xl overflow-hidden">
                <div className="px-6 py-4 border-b border-border flex items-center justify-between">
                  <h3 className="font-heading text-lg font-bold text-foreground">
                    سجل الجنود
                  </h3>
                  <div className="flex items-center gap-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={exportFilteredSoldiers}
                      disabled={filtered.length === 0}
                    >
                      <Download className="w-4 h-4 ml-1" />
                      تحميل Excel ({filtered.length})
                    </Button>
                    <span className="text-sm text-muted-foreground">
                      {filtered.length} جندي
                    </span>
                  </div>
                </div>
                {filtered.length === 0 ? (
                  <div className="text-center py-16 text-muted-foreground">
                    <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p>
                      {soldiers.length === 0
                        ? "لا يوجد جنود مسجلين بعد"
                        : "لا توجد نتائج مطابقة للفلاتر"}
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="bg-muted/30 border-b border-border">
                            <th className="text-right py-3 px-4 text-muted-foreground font-medium">
                              الاسم
                            </th>
                            <th className="text-right py-3 px-4 text-muted-foreground font-medium">
                              الرقم العسكري
                            </th>
                            <th className="text-right py-3 px-4 text-muted-foreground font-medium">
                              الوحدة
                            </th>
                            <th className="text-right py-3 px-4 text-muted-foreground font-medium">
                              السلاح
                            </th>
                            <th className="text-right py-3 px-4 text-muted-foreground font-medium">
                              المحافظة
                            </th>
                            <th className="text-right py-3 px-4 text-muted-foreground font-medium">
                              الحالة
                            </th>
                            <th className="text-center py-3 px-4 text-muted-foreground font-medium w-[120px]">
                              إجراءات
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {filtered
                            .slice(
                              (Math.min(
                                currentPage,
                                Math.ceil(filtered.length / pageSize) || 1,
                              ) -
                                1) *
                                pageSize,
                              Math.min(
                                currentPage,
                                Math.ceil(filtered.length / pageSize) || 1,
                              ) * pageSize,
                            )
                            .map((s) => (
                              <tr
                                key={s.id}
                                className="border-b border-border/50 hover:bg-muted/20 transition-colors"
                              >
                                <td className="py-3 px-4 text-foreground font-medium">
                                  {s.name}
                                </td>
                                <td className="py-3 px-4 text-foreground font-mono text-xs">
                                  {s.militaryNumber}
                                </td>
                                <td className="py-3 px-4 text-foreground">
                                  {getUnitName(s.unitId)}
                                </td>
                                <td className="py-3 px-4 text-foreground">
                                  {s.weapon || "—"}
                                </td>
                                <td className="py-3 px-4 text-foreground">
                                  {s.governorate}
                                </td>
                                <td className="py-3 px-4 text-foreground">
                                  {s.maritalStatus}
                                </td>
                                <td className="py-3 px-4">
                                  <div className="flex items-center justify-center gap-1">
                                    <button
                                      onClick={() => setViewSoldier(s)}
                                      className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                                      title="عرض"
                                    >
                                      <Eye className="w-4 h-4" />
                                    </button>
                                    {!isViewingArchived && (
                                      <>
                                        <button
                                          onClick={() => openEdit(s)}
                                          className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                                          title="تعديل"
                                        >
                                          <Edit2 className="w-4 h-4" />
                                        </button>
                                        <button
                                          onClick={() => setDeleteTarget(s)}
                                          className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                                          title="حذف"
                                        >
                                          <Trash2 className="w-4 h-4" />
                                        </button>
                                      </>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                    {(() => {
                      const totalPages = Math.ceil(filtered.length / pageSize);
                      const page = Math.min(currentPage, totalPages || 1);
                      return (
                        <div className="flex items-center justify-between px-4 py-3 border-t border-border">
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">
                              صفحة {page} من {totalPages || 1}
                            </span>
                            <select
                              value={pageSize}
                              onChange={(e) => {
                                setPageSize(Number(e.target.value));
                                setCurrentPage(1);
                              }}
                              className="h-7 rounded-lg border border-input bg-background px-2 text-xs"
                            >
                              {[10, 25, 50, 100].map((n) => (
                                <option key={n} value={n}>
                                  {n} صف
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
                                disabled={page <= 1}
                                onClick={() => setCurrentPage(page - 1)}
                              >
                                <ChevronRight className="w-4 h-4" />
                              </Button>
                              {Array.from(
                                { length: Math.min(totalPages, 5) },
                                (_, i) => {
                                  const start = Math.max(
                                    1,
                                    Math.min(page - 2, totalPages - 4),
                                  );
                                  const p = start + i;
                                  if (p > totalPages) return null;
                                  return (
                                    <Button
                                      key={p}
                                      size="sm"
                                      variant={
                                        p === page ? "default" : "outline"
                                      }
                                      className="h-8 w-8 p-0 text-xs"
                                      onClick={() => setCurrentPage(p)}
                                    >
                                      {p}
                                    </Button>
                                  );
                                },
                              )}
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-8 w-8 p-0"
                                disabled={page >= totalPages}
                                onClick={() => setCurrentPage(page + 1)}
                              >
                                <ChevronLeft className="w-4 h-4" />
                              </Button>
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </>
                )}
              </div>
            </div>
          )}

          {/* ===== REGISTER ===== */}
          {activeTab === "register" && (
            <div className="max-w-3xl">
              {isViewingArchived ? (
                <div className="bg-card border border-destructive/30 rounded-2xl p-8 text-center space-y-3">
                  <Archive className="w-12 h-12 mx-auto text-destructive/50" />
                  <h3 className="font-heading text-lg font-bold text-foreground">
                    المرحلة منتهية
                  </h3>
                  <p className="text-muted-foreground">
                    لا يمكن تسجيل جنود جدد في مرحلة منتهية. اختر مرحلة نشطة أو
                    تواصل مع الأدمن لإعادة فتح المرحلة.
                  </p>
                </div>
              ) : (
                <>
                  <div className="bg-card border border-border rounded-2xl p-6">
                    <h3 className="font-heading text-lg font-bold text-foreground mb-6">
                      بيانات الجندي الجديد
                    </h3>
                    <form
                      onSubmit={handleSubmit}
                      className="grid grid-cols-1 md:grid-cols-2 gap-5"
                    >
                      <div>
                        <label className="block text-sm font-medium text-foreground/80 mb-1.5">
                          الاسم الكامل *
                        </label>
                        <Input
                          value={form.name}
                          onChange={(e) =>
                            setForm({ ...form, name: e.target.value })
                          }
                          placeholder="أدخل الاسم الكامل"
                          className="rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground/80 mb-1.5">
                          الرقم العسكري *
                        </label>
                        <Input
                          value={form.militaryNumber}
                          onChange={(e) =>
                            setForm({ ...form, militaryNumber: e.target.value })
                          }
                          placeholder="أدخل الرقم العسكري"
                          className="rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground/80 mb-1.5">
                          رقم السجل *
                        </label>
                        <Input
                          value={form.registryNumber}
                          onChange={(e) =>
                            setForm({ ...form, registryNumber: e.target.value })
                          }
                          placeholder="أدخل رقم السجل"
                          className="rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground/80 mb-1.5">
                          الوحدة
                        </label>
                        <select
                          value={form.unitId}
                          onChange={(e) =>
                            setForm({ ...form, unitId: e.target.value })
                          }
                          className={selectClass}
                        >
                          <option value="">اختر الوحدة</option>
                          {units.map((u) => (
                            <option key={u.id} value={u.id}>
                              {u.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground/80 mb-1.5">
                          السلاح
                        </label>
                        <select
                          value={form.weapon}
                          onChange={(e) =>
                            setForm({ ...form, weapon: e.target.value })
                          }
                          className={selectClass}
                        >
                          <option value="">اختر السلاح</option>
                          {weaponOptions.map((weapon) => (
                            <option key={weapon.id} value={weapon.id}>
                              {weapon.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground/80 mb-1.5">
                          التخصص
                        </label>
                        <select
                          value={form.specialization}
                          onChange={(e) =>
                            setForm({ ...form, specialization: e.target.value })
                          }
                          className={selectClass}
                        >
                          <option value="">اختر التخصص</option>
                          {specializationOptions.map((sp) => (
                            <option key={sp.id} value={sp.id}>
                              {sp.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground/80 mb-1.5">
                          الديانة
                        </label>
                        <select
                          value={form.religion}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              religion: e.target.value as Soldier["religion"],
                            })
                          }
                          className={selectClass}
                        >
                          {RELIGIONS.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground/80 mb-1.5">
                          المحافظة
                        </label>
                        <select
                          value={form.governorate}
                          onChange={(e) =>
                            setForm({ ...form, governorate: e.target.value })
                          }
                          className={selectClass}
                        >
                          <option value="">اختر المحافظة</option>
                          {EGYPTIAN_GOVERNORATES.map((g) => (
                            <option key={g} value={g}>
                              {g}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground/80 mb-1.5">
                          الحالة الاجتماعية
                        </label>
                        <select
                          value={form.maritalStatus}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              maritalStatus: e.target
                                .value as Soldier["maritalStatus"],
                            })
                          }
                          className={selectClass}
                        >
                          {MARITAL.map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="md:col-span-2 flex justify-end pt-2">
                        <Button type="submit" className="rounded-xl px-8">
                          <UserPlus className="w-4 h-4 ml-2" />
                          تسجيل الجندي
                        </Button>
                      </div>
                    </form>
                  </div>

                  {/* Excel Import Section */}
                  <div className="bg-card border border-border rounded-2xl p-6 mt-6">
                    <h3 className="font-heading text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                      <FileSpreadsheet className="w-5 h-5 text-primary" />
                      استيراد من ملف Excel
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      حمّل النموذج، املأ بيانات الجنود، ثم ارفع الملف لتسجيلهم
                      دفعة واحدة.
                    </p>
                    <div className="flex flex-wrap gap-3">
                      <Button
                        variant="outline"
                        className="rounded-xl"
                        onClick={downloadTemplate}
                      >
                        <Download className="w-4 h-4 ml-2" />
                        تحميل النموذج
                      </Button>
                      <Button
                        className="rounded-xl"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <Upload className="w-4 h-4 ml-2" />
                        رفع ملف Excel
                      </Button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".xlsx,.xls"
                        className="hidden"
                        onChange={handleExcelUpload}
                      />
                    </div>

                    {importResult && (
                      <div className="mt-5 space-y-3">
                        <div className="flex items-center gap-4 text-sm">
                          {importResult.added > 0 && (
                            <span className="text-primary font-medium">
                              ✅ تم تسجيل {importResult.added} جندي
                            </span>
                          )}
                          {importResult.errors.length > 0 && (
                            <span className="text-destructive font-medium">
                              ❌ {importResult.errors.length} صف بهم أخطاء
                            </span>
                          )}
                        </div>
                        {importResult.errors.length > 0 && (
                          <div className="bg-destructive/5 border border-destructive/20 rounded-xl p-4">
                            <div className="flex items-center justify-between mb-3">
                              <h4 className="text-sm font-bold text-destructive flex items-center gap-1">
                                <AlertTriangle className="w-4 h-4" /> الصفوف
                                التي لم يتم تسجيلها
                              </h4>
                              <Button
                                variant="outline"
                                size="sm"
                                className="rounded-lg text-xs"
                                onClick={downloadErrors}
                              >
                                <Download className="w-3 h-3 ml-1" />
                                تحميل ملف الأخطاء
                              </Button>
                            </div>
                            <div className="max-h-48 overflow-y-auto space-y-2">
                              {importResult.errors.map((err, i) => (
                                <div
                                  key={i}
                                  className="text-xs bg-background rounded-lg p-2 flex items-start gap-2"
                                >
                                  <span className="text-muted-foreground shrink-0">
                                    صف {err.row}:
                                  </span>
                                  <span className="text-destructive">
                                    {err.reason}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        <button
                          onClick={() => setImportResult(null)}
                          className="text-xs text-muted-foreground hover:underline"
                        >
                          إخفاء النتائج
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Excel Update Section */}
                  <div className="bg-card border border-border rounded-2xl p-6 mt-6">
                    <h3 className="font-heading text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                      <FileSpreadsheet className="w-5 h-5 text-primary" />
                      تحديث بيانات جماعي من Excel
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      حمّل نموذج التحديث (يحتوي بيانات الجنود الحاليين)، عدّل
                      الحقول المطلوبة فقط واترك الباقي فارغاً، ثم ارفع الملف.
                    </p>
                    <div className="flex flex-wrap gap-3">
                      <Button
                        variant="outline"
                        className="rounded-xl"
                        onClick={downloadUpdateTemplate}
                      >
                        <Download className="w-4 h-4 ml-2" />
                        تحميل نموذج التحديث
                      </Button>
                      <Button
                        className="rounded-xl"
                        onClick={() => updateFileInputRef.current?.click()}
                      >
                        <Upload className="w-4 h-4 ml-2" />
                        رفع ملف التحديث
                      </Button>
                      <input
                        ref={updateFileInputRef}
                        type="file"
                        accept=".xlsx,.xls"
                        className="hidden"
                        onChange={handleExcelUpdate}
                      />
                    </div>

                    {updateResult && (
                      <div className="mt-5 space-y-3">
                        <div className="flex items-center gap-4 text-sm">
                          {updateResult.updated > 0 && (
                            <span className="text-primary font-medium">
                              ✅ تم تحديث {updateResult.updated} جندي
                            </span>
                          )}
                          {updateResult.errors.length > 0 && (
                            <span className="text-destructive font-medium">
                              ❌ {updateResult.errors.length} صف بهم أخطاء
                            </span>
                          )}
                        </div>
                        {updateResult.errors.length > 0 && (
                          <div className="bg-destructive/5 border border-destructive/20 rounded-xl p-4">
                            <h4 className="text-sm font-bold text-destructive flex items-center gap-1 mb-3">
                              <AlertTriangle className="w-4 h-4" /> الصفوف التي
                              لم يتم تحديثها
                            </h4>
                            <div className="max-h-48 overflow-y-auto space-y-2">
                              {updateResult.errors.map((err, i) => (
                                <div
                                  key={i}
                                  className="text-xs bg-background rounded-lg p-2 flex items-start gap-2"
                                >
                                  <span className="text-muted-foreground shrink-0">
                                    صف {err.row} (
                                    {err.militaryNumber || "بدون رقم"}):
                                  </span>
                                  <span className="text-destructive">
                                    {err.reason}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        <button
                          onClick={() => setUpdateResult(null)}
                          className="text-xs text-muted-foreground hover:underline"
                        >
                          إخفاء النتائج
                        </button>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          {/* ===== TRANSFERS TAB ===== */}
          {activeTab === "transfers" && (
            <div className="space-y-6">
              <div className="bg-card border border-border rounded-2xl p-5">
                <h3 className="font-heading text-base font-bold text-foreground mb-4 flex items-center gap-2">
                  <Archive className="w-4 h-4" /> ترحيل بنطاق أرقام السجل
                </h3>
                <div className="flex flex-wrap items-end gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-muted-foreground">
                      من سجل
                    </label>
                    <Input
                      value={transferRangeFrom}
                      onChange={(e) => setTransferRangeFrom(e.target.value)}
                      placeholder="مثال: 1"
                      className="rounded-xl w-32"
                      type="number"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-muted-foreground">
                      إلى سجل
                    </label>
                    <Input
                      value={transferRangeTo}
                      onChange={(e) => setTransferRangeTo(e.target.value)}
                      placeholder="مثال: 50"
                      className="rounded-xl w-32"
                      type="number"
                    />
                  </div>
                  <div className="flex flex-col gap-1 min-w-[200px]">
                    <label className="text-xs text-muted-foreground">
                      وحدة الترحيل
                    </label>
                    <Popover
                      open={transferRangeUnitOpen}
                      onOpenChange={setTransferRangeUnitOpen}
                    >
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          className={`${selectClass} justify-between overflow-hidden ${!transferRangeUnit ? "text-muted-foreground" : ""}`}
                        >
                          <span className="truncate">
                            {transferRangeUnit || "اختر وحدة الترحيل"}
                          </span>
                          <ChevronsUpDown className="mr-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-[250px] p-0" align="start">
                        <Command>
                          <CommandInput
                            placeholder="بحث عن وحدة..."
                            className="text-right"
                            dir="rtl"
                          />
                          <CommandList>
                            <CommandEmpty>لا توجد نتائج</CommandEmpty>
                            <CommandGroup>
                              {transferUnitNames.map((t) => (
                                <CommandItem
                                  key={t}
                                  value={t}
                                  onSelect={() => {
                                    setTransferRangeUnit(t);
                                    setTransferRangeUnitOpen(false);
                                  }}
                                >
                                  <Check
                                    className={`ml-2 h-4 w-4 ${transferRangeUnit === t ? "opacity-100" : "opacity-0"}`}
                                  />
                                  {t}
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>
                  <Button
                    onClick={handleBulkTransferByRange}
                    className="rounded-xl"
                  >
                    <Archive className="w-4 h-4 ml-1" /> ترحيل
                  </Button>
                  {transferRangeFrom &&
                    transferRangeTo &&
                    (() => {
                      const fromNum = parseInt(transferRangeFrom);
                      const toNum = parseInt(transferRangeTo);
                      if (
                        !isNaN(fromNum) &&
                        !isNaN(toNum) &&
                        fromNum <= toNum
                      ) {
                        const count = phaseSoldiers.filter((s) => {
                          const regNum = parseInt(s.registryNumber);
                          return (
                            !isNaN(regNum) &&
                            regNum >= fromNum &&
                            regNum <= toNum
                          );
                        }).length;
                        return (
                          <span className="text-sm text-muted-foreground self-center">
                            ({count} جندي في النطاق)
                          </span>
                        );
                      }
                      return null;
                    })()}
                </div>
              </div>

              {/* Transferred soldiers list */}
              {(() => {
                const transferred = phaseSoldiers.filter((s) => s.transferUnit);
                const byUnit: Record<string, typeof transferred> = {};
                transferred.forEach((s) => {
                  const key = s.transferUnit || "غير محدد";
                  if (!byUnit[key]) byUnit[key] = [];
                  byUnit[key].push(s);
                });
                return transferred.length > 0 ? (
                  <div className="bg-card border border-border rounded-2xl overflow-hidden">
                    <div className="px-6 py-4 border-b border-border flex items-center justify-between">
                      <h3 className="font-heading text-lg font-bold text-foreground">
                        الجنود المرحّلون
                      </h3>
                      <span className="text-sm text-muted-foreground">
                        {transferred.length} جندي
                      </span>
                    </div>
                    <div className="divide-y divide-border">
                      {Object.entries(byUnit).map(([unit, sols]) => (
                        <details key={unit} className="group">
                          <summary className="px-6 py-4 cursor-pointer list-none flex items-center justify-between hover:bg-muted/30 transition-colors">
                            <div className="flex items-center gap-2">
                              <ChevronDown className="w-4 h-4 text-muted-foreground transition-transform group-open:rotate-180" />
                              <h4 className="font-bold text-foreground">
                                {unit}
                              </h4>
                            </div>
                            <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-lg">
                              {sols.length} جندي
                            </span>
                          </summary>
                          <div className="px-6 pb-4 overflow-x-auto">
                            <table className="w-full text-sm">
                              <thead>
                                <tr className="bg-muted/30 border-b border-border">
                                  <th className="text-right py-2 px-3 text-muted-foreground font-medium">
                                    الاسم
                                  </th>
                                  <th className="text-right py-2 px-3 text-muted-foreground font-medium">
                                    الرقم العسكري
                                  </th>
                                  <th className="text-right py-2 px-3 text-muted-foreground font-medium">
                                    رقم السجل
                                  </th>
                                  <th className="text-right py-2 px-3 text-muted-foreground font-medium">
                                    تاريخ الترحيل
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                {sols.map((s) => (
                                  <tr
                                    key={s.id}
                                    className="border-b border-border last:border-0"
                                  >
                                    <td className="py-2 px-3">{s.name}</td>
                                    <td className="py-2 px-3">
                                      {s.militaryNumber}
                                    </td>
                                    <td className="py-2 px-3">
                                      {s.registryNumber}
                                    </td>
                                    <td className="py-2 px-3">
                                      {s.transferDate || "-"}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </details>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="bg-card border border-border rounded-2xl p-12 text-center text-muted-foreground">
                    <Archive className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p>لا يوجد جنود مرحّلون حالياً</p>
                  </div>
                );
              })()}
            </div>
          )}

          {/* ===== ATTENDANCE TAB ===== */}
          {activeTab === "attendance" && (
            <div className="space-y-6">
              {/* Bulk attendance update */}
              <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
                <h3 className="font-heading text-lg font-bold flex items-center gap-2">
                  <ClipboardList className="w-5 h-5 text-primary" />
                  تحديث التمام الجماعي
                </h3>
                <p className="text-sm text-muted-foreground">
                  اختر الجنود وحدد نوع التمام لتحديثهم دفعة واحدة
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <select
                    value={bulkUnitFilter}
                    onChange={(e) => setBulkUnitFilter(e.target.value)}
                    className={selectClass}
                  >
                    <option value="">الوحدات</option>
                    {units.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={bulkGovFilter}
                    onChange={(e) => setBulkGovFilter(e.target.value)}
                    className={selectClass}
                  >
                    <option value="">المحافظات</option>
                    {EGYPTIAN_GOVERNORATES.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                  <div className="relative">
                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      value={bulkSearch}
                      onChange={(e) => setBulkSearch(e.target.value)}
                      placeholder="بحث بالاسم أو الرقم العسكري..."
                      className="rounded-xl pr-9"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    {bulkSelectedIds.length} محدد من {bulkFiltered.length}
                  </span>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setBulkSelectedIds(bulkFiltered.map((s) => s.id))
                      }
                    >
                      تحديد الكل
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setBulkSelectedIds([])}
                    >
                      إلغاء الكل
                    </Button>
                  </div>
                </div>
                <div className="max-h-64 overflow-y-auto border border-border rounded-xl p-2 space-y-1">
                  {bulkFiltered.map((s) => (
                    <label
                      key={s.id}
                      className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors ${bulkSelectedIds.includes(s.id) ? "bg-primary/10 border border-primary/20" : "hover:bg-muted/30"}`}
                    >
                      <input
                        type="checkbox"
                        checked={bulkSelectedIds.includes(s.id)}
                        onChange={(e) => {
                          if (e.target.checked)
                            setBulkSelectedIds((prev) => [...prev, s.id]);
                          else
                            setBulkSelectedIds((prev) =>
                              prev.filter((i) => i !== s.id),
                            );
                        }}
                        className="rounded"
                      />
                      <span className="text-sm font-medium">{s.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {s.militaryNumber}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {getUnitName(s.unitId)}
                      </span>
                      <div className="flex items-center gap-1 mr-auto">
                        {s.attendanceTypeId && (
                          <span
                            className="text-xs px-2 py-0.5 rounded-full"
                            style={{
                              backgroundColor:
                                (attendanceTypes.find(
                                  (t) => t.id === String(s.attendanceTypeId),
                                )?.color || "#6b7280") + "20",
                              color:
                                attendanceTypes.find(
                                  (t) => t.id === String(s.attendanceTypeId),
                                )?.color || "#6b7280",
                            }}
                          >
                            {getAttName(s.attendanceTypeId, attendanceTypes)}
                          </span>
                        )}
                        {s.secondaryAttendance && (
                          <span
                            className="text-xs px-2 py-0.5 rounded-full border border-dashed"
                            style={{
                              borderColor:
                                attendanceTypes.find(
                                  (t) => t.name === s.secondaryAttendance,
                                )?.color || "#6b7280",
                              color:
                                attendanceTypes.find(
                                  (t) => t.name === s.secondaryAttendance,
                                )?.color || "#6b7280",
                            }}
                          >
                            {s.secondaryAttendance}
                          </span>
                        )}
                      </div>
                    </label>
                  ))}
                </div>
                {bulkSelectedIds.length > 0 && (
                  <div className="space-y-3 border-t border-border pt-4">
                    <div className="flex items-center gap-3">
                      <div className="flex-1">
                        <label className="block text-xs font-medium text-muted-foreground mb-1">
                          التمام الرئيسي
                        </label>
                        <select
                          value={bulkAttendance}
                          onChange={(e) => {
                            setBulkAttendance(e.target.value);
                            setBulkSecondaryAttendance("");
                          }}
                          className={selectClass}
                        >
                          <option value="">اختر التمام الرئيسي</option>
                          {attendanceTypes
                            .filter((a) => !a.parentId)
                            .map((a) => (
                              <option key={a.id} value={a.name}>
                                {a.name}{" "}
                                {a.affectsStrength ? "(يؤثر على القوة)" : ""}
                              </option>
                            ))}
                        </select>
                      </div>
                      <div className="flex-1">
                        <label className="block text-xs font-medium text-muted-foreground mb-1">
                          التمام الفرعي{" "}
                          <span className="text-muted-foreground/60">
                            (اختياري)
                          </span>
                        </label>
                        <select
                          value={bulkSecondaryAttendance}
                          onChange={(e) =>
                            setBulkSecondaryAttendance(e.target.value)
                          }
                          className={selectClass}
                          disabled={!bulkAttendance}
                        >
                          <option value="">
                            {bulkAttendance
                              ? "بدون تمام فرعي"
                              : "اختر التمام الرئيسي أولاً"}
                          </option>
                          <option value="__clear__">
                            🗑️ مسح التمام الفرعي
                          </option>
                          {(() => {
                            const parent = attendanceTypes.find(
                              (a) => a.name === bulkAttendance && !a.parentId,
                            );
                            const subs = parent
                              ? attendanceTypes.filter(
                                  (a) => a.parentId === parent.id,
                                )
                              : [];
                            return subs.map((a) => (
                              <option key={a.id} value={a.name}>
                                {a.name}
                              </option>
                            ));
                          })()}
                        </select>
                      </div>
                    </div>
                    <Button
                      onClick={() => {
                        if (!bulkAttendance && !bulkSecondaryAttendance) {
                          toast({
                            title: "اختر نوع التمام",
                            variant: "destructive",
                          });
                          return;
                        }
                        const updates: Partial<Omit<Soldier, "id">> = {};
                        if (bulkAttendance) {
                          const attType = attendanceTypes.find(
                            (a) => a.name === bulkAttendance,
                          );
                          if (attType)
                            updates.attendanceTypeId = Number(attType.id);
                        }
                        if (bulkSecondaryAttendance === "__clear__")
                          updates.secondaryAttendance = "";
                        else if (bulkSecondaryAttendance)
                          updates.secondaryAttendance = bulkSecondaryAttendance;
                        bulkUpdateSoldiers(bulkSelectedIds, updates);
                        const parts: string[] = [];
                        if (bulkAttendance)
                          parts.push(`الرئيسي: "${bulkAttendance}"`);
                        if (bulkSecondaryAttendance === "__clear__")
                          parts.push("تم مسح الفرعي");
                        else if (bulkSecondaryAttendance)
                          parts.push(`الفرعي: "${bulkSecondaryAttendance}"`);
                        toast({
                          title: "تم التحديث",
                          description: `تم تحديث ${bulkSelectedIds.length} جندي — ${parts.join(" / ")}`,
                        });
                        setBulkSelectedIds([]);
                        setBulkAttendance("");
                        setBulkSecondaryAttendance("");
                      }}
                      disabled={!bulkAttendance && !bulkSecondaryAttendance}
                      className="w-full"
                    >
                      <Check className="w-4 h-4 ml-2" />
                      تطبيق
                    </Button>
                  </div>
                )}
              </div>

              {/* Attendance types management */}
              <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-heading text-lg font-bold">
                      أنواع التمام
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      إضافة وتعديل أنواع التمامات وتحديد تأثيرها على القوة
                      الفعلية
                    </p>
                  </div>
                  <Button onClick={() => setShowAddAttType(true)}>
                    <Plus className="w-4 h-4 ml-2" />
                    إضافة نوع
                  </Button>
                </div>
                <div className="space-y-4">
                  {attendanceTypes
                    .filter((t) => !t.parentId)
                    .map((parent) => {
                      const children = attendanceTypes.filter(
                        (c) => c.parentId === parent.id,
                      );
                      return (
                        <div
                          key={parent.id}
                          className="border border-border rounded-xl p-3 bg-muted/10"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <div
                                className="w-4 h-4 rounded-full"
                                style={{ backgroundColor: parent.color }}
                              />
                              <span className="font-bold text-foreground">
                                {parent.name}
                              </span>
                              {parent.affectsStrength && (
                                <span className="text-[10px] bg-destructive/10 text-destructive px-1.5 py-0.5 rounded">
                                  يؤثر ⚡
                                </span>
                              )}
                              <span className="text-xs text-muted-foreground">
                                —{" "}
                                {
                                  phaseSoldiers.filter(
                                    (s) =>
                                      String(s.attendanceTypeId) ===
                                        parent.id ||
                                      s.secondaryAttendance === parent.name,
                                  ).length
                                }{" "}
                                جندي
                              </span>
                            </div>
                            <div className="flex gap-1">
                              <button
                                onClick={() => setEditAttType(parent)}
                                className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() =>
                                  confirm({
                                    description: `هل أنت متأكد من حذف نوع التمام "${parent.name}"؟ سيتم حذف جميع التمامات الفرعية التابعة له.`,
                                    onConfirm: () => {
                                      deleteAttendanceType(parent.id);
                                      toast({ title: "تم الحذف" });
                                    },
                                  })
                                }
                                className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                          {children.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pr-4 border-r-2 border-dashed border-border/60">
                              {children.map((c) => (
                                <div
                                  key={c.id}
                                  className="flex items-center justify-between border border-border/60 rounded-lg px-2 py-1.5 bg-card"
                                >
                                  <div className="flex items-center gap-2 min-w-0">
                                    <div
                                      className="w-3 h-3 rounded-full shrink-0"
                                      style={{ backgroundColor: c.color }}
                                    />
                                    <span className="text-sm text-foreground truncate">
                                      {c.name}
                                    </span>
                                    {c.affectsStrength && (
                                      <span className="text-[10px] text-destructive">
                                        ⚡
                                      </span>
                                    )}
                                    <span className="text-xs text-muted-foreground shrink-0">
                                      (
                                      {
                                        phaseSoldiers.filter(
                                          (s) =>
                                            String(s.attendanceTypeId) ===
                                              c.id ||
                                            s.secondaryAttendance === c.name,
                                        ).length
                                      }
                                      )
                                    </span>
                                  </div>
                                  <div className="flex gap-1">
                                    <button
                                      onClick={() => setEditAttType(c)}
                                      className="p-1 rounded text-muted-foreground hover:text-primary"
                                    >
                                      <Edit2 className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      onClick={() =>
                                        confirm({
                                          description: `حذف "${c.name}"؟`,
                                          onConfirm: () => {
                                            deleteAttendanceType(c.id);
                                            toast({ title: "تم الحذف" });
                                          },
                                        })
                                      }
                                      className="p-1 rounded text-muted-foreground hover:text-destructive"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-xs text-muted-foreground pr-4">
                              لا توجد تمامات فرعية. أضف تمامات فرعية تابعة لهذا
                              التمام.
                            </p>
                          )}
                        </div>
                      );
                    })}
                  {/* Orphan sub-attendances (parent missing) */}
                  {attendanceTypes
                    .filter(
                      (t) =>
                        t.parentId &&
                        !attendanceTypes.find((p) => p.id === t.parentId),
                    )
                    .map((t) => (
                      <div
                        key={t.id}
                        className="border border-amber-500/30 rounded-xl p-3 bg-amber-500/5 flex items-center justify-between"
                      >
                        <span className="text-sm">
                          ⚠️ {t.name} — تمام فرعي بدون رئيسي
                        </span>
                        <div className="flex gap-1">
                          <button
                            onClick={() => setEditAttType(t)}
                            className="p-1.5 text-muted-foreground hover:text-primary"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() =>
                              confirm({
                                description: `حذف "${t.name}"؟`,
                                onConfirm: () => deleteAttendanceType(t.id),
                              })
                            }
                            className="p-1.5 text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              {/* Attendance summary */}
              <div className="bg-card border border-border rounded-2xl p-6">
                <h3 className="font-heading text-lg font-bold mb-4">
                  ملخص التمامات
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div className="text-center p-4 bg-primary/5 border border-primary/20 rounded-xl">
                    <p className="text-3xl font-heading font-bold text-primary">
                      {attendanceStats.total}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      إجمالي القوة
                    </p>
                  </div>
                  <div className="text-center p-4 bg-primary/5 border border-primary/20 rounded-xl">
                    <p className="text-3xl font-heading font-bold text-primary">
                      {attendanceStats.effectiveStrength}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      القوة الفعلية
                    </p>
                  </div>
                  <div className="text-center p-4 bg-destructive/5 border border-destructive/20 rounded-xl">
                    <p className="text-3xl font-heading font-bold text-destructive">
                      {attendanceStats.absentCount}
                    </p>
                    <p className="text-sm text-muted-foreground">خارج القوة</p>
                  </div>
                  <div className="text-center p-4 bg-muted/30 border border-border rounded-xl">
                    <p className="text-3xl font-heading font-bold text-foreground">
                      {attendanceStats.total > 0
                        ? Math.round(
                            (attendanceStats.effectiveStrength /
                              attendanceStats.total) *
                              100,
                          )
                        : 0}
                      %
                    </p>
                    <p className="text-sm text-muted-foreground">
                      نسبة التواجد
                    </p>
                  </div>
                </div>
                <div className="space-y-3">
                  {attendanceTypes.map((t) => {
                    const count = phaseSoldiers.filter(
                      (s) =>
                        String(s.attendanceTypeId) === t.id ||
                        s.secondaryAttendance === t.name,
                    ).length;
                    return (
                      <div key={t.id} className="flex items-center gap-3">
                        <div
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: t.color }}
                        />
                        <span className="text-sm text-foreground min-w-[100px]">
                          {t.name}
                        </span>
                        {t.affectsStrength && (
                          <span className="text-xs text-destructive">⚡</span>
                        )}
                        <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${attendanceStats.total > 0 ? (count / attendanceStats.total) * 100 : 0}%`,
                              backgroundColor: t.color,
                            }}
                          />
                        </div>
                        <span className="text-sm font-bold text-foreground min-w-[40px] text-left">
                          {count}
                        </span>
                      </div>
                    );
                  })}
                  {(() => {
                    const unsetCount = phaseSoldiers.filter(
                      (s) =>
                        !s.attendanceTypeId ||
                        !attendanceTypes.some(
                          (t) => t.id === String(s.attendanceTypeId),
                        ),
                    ).length;
                    if (unsetCount === 0) return null;
                    return (
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 rounded-full shrink-0 bg-muted-foreground/30" />
                        <span className="text-sm text-muted-foreground min-w-[100px]">
                          غير محدد
                        </span>
                        <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all bg-muted-foreground/30"
                            style={{
                              width: `${(unsetCount / attendanceStats.total) * 100}%`,
                            }}
                          />
                        </div>
                        <span className="text-sm font-bold text-muted-foreground min-w-[40px] text-left">
                          {unsetCount}
                        </span>
                      </div>
                    );
                  })()}
                </div>
              </div>

              {/* Add attendance type dialog */}
              <Dialog open={showAddAttType} onOpenChange={setShowAddAttType}>
                <DialogContent dir="rtl" className="max-w-md">
                  <DialogHeader>
                    <DialogTitle className="font-heading text-xl">
                      إضافة نوع تمام جديد
                    </DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-foreground/80 mb-1.5">
                        اسم التمام
                      </label>
                      <Input
                        value={attTypeForm.name}
                        onChange={(e) =>
                          setAttTypeForm({
                            ...attTypeForm,
                            name: e.target.value,
                          })
                        }
                        placeholder="مثال: إجازة عارضة"
                        className="rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground/80 mb-1.5">
                        تابع لتمام رئيسي{" "}
                        <span className="text-muted-foreground/60 text-xs">
                          (اختياري — اتركه فارغاً ليكون رئيسياً)
                        </span>
                      </label>
                      <select
                        value={attTypeForm.parentId || ""}
                        onChange={(e) =>
                          setAttTypeForm({
                            ...attTypeForm,
                            parentId: e.target.value || null,
                          })
                        }
                        className={selectClass}
                      >
                        <option value="">— تمام رئيسي —</option>
                        {attendanceTypes
                          .filter((a) => !a.parentId)
                          .map((a) => (
                            <option key={a.id} value={a.id}>
                              {a.name}
                            </option>
                          ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground/80 mb-1.5">
                        اللون
                      </label>
                      <div className="flex items-center gap-3">
                        <input
                          type="color"
                          value={attTypeForm.color}
                          onChange={(e) =>
                            setAttTypeForm({
                              ...attTypeForm,
                              color: e.target.value,
                            })
                          }
                          className="w-10 h-10 rounded-lg border border-input cursor-pointer"
                        />
                        <span className="text-sm text-muted-foreground">
                          {attTypeForm.color}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-xl">
                      <input
                        type="checkbox"
                        id="personnel-affects-str"
                        checked={attTypeForm.affectsStrength}
                        onChange={(e) =>
                          setAttTypeForm({
                            ...attTypeForm,
                            affectsStrength: e.target.checked,
                          })
                        }
                        className="rounded"
                      />
                      <label
                        htmlFor="personnel-affects-str"
                        className="text-sm cursor-pointer"
                      >
                        <span className="font-medium text-foreground">
                          يؤثر على القوة الفعلية
                        </span>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          عند التفعيل، الجنود بهذا التمام لن يُحسبوا ضمن القوة
                          الفعلية
                        </p>
                      </label>
                    </div>
                    <Button
                      onClick={() => {
                        if (!attTypeForm.name.trim()) {
                          toast({
                            title: "أدخل اسم التمام",
                            variant: "destructive",
                          });
                          return;
                        }
                        addAttendanceType({
                          name: attTypeForm.name,
                          affectsStrength: attTypeForm.affectsStrength,
                          color: attTypeForm.color,
                          sortOrder: attendanceTypes.length,
                          parentId: attTypeForm.parentId,
                        });
                        toast({ title: "تم إضافة نوع التمام" });
                        setAttTypeForm({
                          name: "",
                          affectsStrength: false,
                          color: "#6b7280",
                          parentId: null,
                        });
                        setShowAddAttType(false);
                      }}
                      className="w-full rounded-xl"
                    >
                      إضافة
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>

              {/* Edit attendance type dialog */}
              <Dialog
                open={!!editAttType}
                onOpenChange={() => setEditAttType(null)}
              >
                <DialogContent dir="rtl" className="max-w-md">
                  <DialogHeader>
                    <DialogTitle className="font-heading text-xl">
                      تعديل نوع التمام
                    </DialogTitle>
                  </DialogHeader>
                  {editAttType && (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-foreground/80 mb-1.5">
                          اسم التمام
                        </label>
                        <Input
                          value={editAttType.name}
                          onChange={(e) =>
                            setEditAttType({
                              ...editAttType,
                              name: e.target.value,
                            })
                          }
                          className="rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground/80 mb-1.5">
                          تابع لتمام رئيسي
                        </label>
                        <select
                          value={editAttType.parentId || ""}
                          onChange={(e) =>
                            setEditAttType({
                              ...editAttType,
                              parentId: e.target.value || null,
                            })
                          }
                          className={selectClass}
                        >
                          <option value="">— تمام رئيسي —</option>
                          {attendanceTypes
                            .filter(
                              (a) => !a.parentId && a.id !== editAttType.id,
                            )
                            .map((a) => (
                              <option key={a.id} value={a.id}>
                                {a.name}
                              </option>
                            ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground/80 mb-1.5">
                          اللون
                        </label>
                        <div className="flex items-center gap-3">
                          <input
                            type="color"
                            value={editAttType.color}
                            onChange={(e) =>
                              setEditAttType({
                                ...editAttType,
                                color: e.target.value,
                              })
                            }
                            className="w-10 h-10 rounded-lg border border-input cursor-pointer"
                          />
                          <span className="text-sm text-muted-foreground">
                            {editAttType.color}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-xl">
                        <input
                          type="checkbox"
                          id="personnel-edit-affects-str"
                          checked={editAttType.affectsStrength}
                          onChange={(e) =>
                            setEditAttType({
                              ...editAttType,
                              affectsStrength: e.target.checked,
                            })
                          }
                          className="rounded"
                        />
                        <label
                          htmlFor="personnel-edit-affects-str"
                          className="text-sm cursor-pointer"
                        >
                          <span className="font-medium text-foreground">
                            يؤثر على القوة الفعلية
                          </span>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            عند التفعيل، الجنود بهذا التمام لن يُحسبوا ضمن القوة
                            الفعلية
                          </p>
                        </label>
                      </div>
                      <Button
                        onClick={() => {
                          updateAttendanceType(editAttType.id, {
                            name: editAttType.name,
                            affectsStrength: editAttType.affectsStrength,
                            color: editAttType.color,
                            parentId: editAttType.parentId,
                          });
                          toast({ title: "تم التعديل" });
                          setEditAttType(null);
                        }}
                        className="w-full rounded-xl"
                      >
                        حفظ
                      </Button>
                    </div>
                  )}
                </DialogContent>
              </Dialog>
            </div>
          )}

          {/* ===== STATS ===== */}
          {activeTab === "stats" && (
            <div className="space-y-6">
              {currentPhase && currentPhase.expectedCount > 0 && (
                <div className="bg-card border border-primary/30 rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-heading text-lg font-bold text-foreground">
                      حالة الوصول
                    </h3>
                    <span className="text-sm text-muted-foreground">
                      {currentPhase.name}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="text-center">
                      <p className="text-2xl font-heading font-bold text-primary">
                        {currentPhase.expectedCount}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        مقرر الوصول
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-heading font-bold text-green-600">
                        {stats.total}
                      </p>
                      <p className="text-xs text-muted-foreground">وصل فعلاً</p>
                    </div>
                    <div className="text-center">
                      <p
                        className={`text-2xl font-heading font-bold ${currentPhase.expectedCount - stats.total > 0 ? "text-destructive" : "text-green-600"}`}
                      >
                        {Math.max(0, currentPhase.expectedCount - stats.total)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        متبقي لم يصل
                      </p>
                    </div>
                  </div>
                  <div className="h-4 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all"
                      style={{
                        width: `${Math.min(100, (stats.total / currentPhase.expectedCount) * 100)}%`,
                      }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-2 text-center">
                    {Math.round(
                      (stats.total / currentPhase.expectedCount) * 100,
                    )}
                    % من المقرر
                  </p>
                </div>
              )}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-card border border-border rounded-2xl p-5 text-center">
                  <p className="text-3xl font-heading font-bold text-primary">
                    {stats.total}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    إجمالي الجنود
                  </p>
                </div>
                <div className="bg-card border border-border rounded-2xl p-5 text-center">
                  <p className="text-3xl font-heading font-bold text-primary">
                    {Object.keys(stats.byUnit).length}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    وحدات مشغولة
                  </p>
                </div>
                <div className="bg-card border border-border rounded-2xl p-5 text-center">
                  <p className="text-3xl font-heading font-bold text-primary">
                    {Object.keys(stats.byGov).length}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">محافظات</p>
                </div>
                <div className="bg-card border border-border rounded-2xl p-5 text-center">
                  <p className="text-3xl font-heading font-bold text-primary">
                    {
                      phaseSoldiers.filter(
                        (s) =>
                          new Date(s.createdAt).toDateString() ===
                          new Date().toDateString(),
                      ).length
                    }
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    تسجيلات اليوم
                  </p>
                </div>
              </div>
              {/* Attendance in stats */}
              <div className="bg-card border border-border rounded-2xl p-6">
                <h3 className="font-heading text-lg font-bold text-foreground mb-4">
                  القوة الفعلية والتمامات
                </h3>
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div className="text-center p-3 bg-primary/5 border border-primary/20 rounded-xl">
                    <p className="text-2xl font-heading font-bold text-primary">
                      {attendanceStats.effectiveStrength}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      القوة الفعلية
                    </p>
                  </div>
                  <div className="text-center p-3 bg-destructive/5 border border-destructive/20 rounded-xl">
                    <p className="text-2xl font-heading font-bold text-destructive">
                      {attendanceStats.absentCount}
                    </p>
                    <p className="text-xs text-muted-foreground">خارج القوة</p>
                  </div>
                  <div className="text-center p-3 bg-muted/30 border border-border rounded-xl">
                    <p className="text-2xl font-heading font-bold text-foreground">
                      {attendanceStats.total > 0
                        ? Math.round(
                            (attendanceStats.effectiveStrength /
                              attendanceStats.total) *
                              100,
                          )
                        : 0}
                      %
                    </p>
                    <p className="text-xs text-muted-foreground">
                      نسبة التواجد
                    </p>
                  </div>
                </div>
                <div className="space-y-2">
                  {attendanceTypes.map((t) => {
                    const count = phaseSoldiers.filter(
                      (s) =>
                        String(s.attendanceTypeId) === t.id ||
                        s.secondaryAttendance === t.name,
                    ).length;
                    return (
                      <div key={t.id} className="flex items-center gap-3">
                        <div
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: t.color }}
                        />
                        <span className="text-sm text-foreground min-w-[80px]">
                          {t.name}
                        </span>
                        {t.affectsStrength && (
                          <span className="text-xs text-destructive">⚡</span>
                        )}
                        <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${attendanceStats.total > 0 ? (count / attendanceStats.total) * 100 : 0}%`,
                              backgroundColor: t.color,
                            }}
                          />
                        </div>
                        <span className="text-sm font-bold text-foreground min-w-[30px] text-left">
                          {count}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
              {Object.keys(stats.byUnit).length > 0 && (
                <div className="bg-card border border-border rounded-2xl p-6">
                  <h3 className="font-heading text-lg font-bold text-foreground mb-4">
                    التوزيع حسب الوحدة
                  </h3>
                  <div className="space-y-3">
                    {Object.entries(stats.byUnit)
                      .sort(([, a], [, b]) => b - a)
                      .map(([unitId, count]) => (
                        <div key={unitId} className="flex items-center gap-3">
                          <span className="text-sm text-foreground min-w-[120px]">
                            {getUnitName(unitId)}
                          </span>
                          <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                            <div
                              className="h-full bg-primary rounded-full transition-all"
                              style={{
                                width: `${(count / soldiers.length) * 100}%`,
                              }}
                            />
                          </div>
                          <span className="text-sm font-bold text-foreground min-w-[40px] text-left">
                            {count}
                          </span>
                        </div>
                      ))}
                  </div>
                </div>
              )}
              {Object.keys(stats.byGov).length > 0 && (
                <div className="bg-card border border-border rounded-2xl p-6">
                  <h3 className="font-heading text-lg font-bold text-foreground mb-4">
                    التوزيع حسب المحافظة
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {Object.entries(stats.byGov)
                      .sort(([, a], [, b]) => b - a)
                      .map(([gov, count]) => (
                        <div
                          key={gov}
                          className="bg-muted/50 rounded-xl p-3 text-center"
                        >
                          <p className="text-lg font-bold text-primary">
                            {count}
                          </p>
                          <p className="text-xs text-muted-foreground">{gov}</p>
                        </div>
                      ))}
                  </div>
                </div>
              )}
              {Object.keys(stats.byWeapon).length > 0 && (
                <div className="bg-card border border-border rounded-2xl p-6">
                  <h3 className="font-heading text-lg font-bold text-foreground mb-4">
                    التوزيع حسب السلاح
                  </h3>
                  <div className="space-y-3">
                    {Object.entries(stats.byWeapon)
                      .sort(([, a], [, b]) => b - a)
                      .map(([weapon, count]) => (
                        <div key={weapon} className="flex items-center gap-3">
                          <span className="text-sm text-foreground min-w-[120px]">
                            {weapon}
                          </span>
                          <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                            <div
                              className="h-full bg-primary rounded-full transition-all"
                              style={{
                                width: `${(count / stats.total) * 100}%`,
                              }}
                            />
                          </div>
                          <span className="text-sm font-bold text-foreground min-w-[40px] text-left">
                            {count}
                          </span>
                        </div>
                      ))}
                  </div>
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.keys(stats.byReligion).length > 0 && (
                  <div className="bg-card border border-border rounded-2xl p-6">
                    <h3 className="font-heading text-base font-bold text-foreground mb-3">
                      حسب الديانة
                    </h3>
                    <div className="space-y-2">
                      {Object.entries(stats.byReligion).map(([k, v]) => (
                        <div key={k} className="flex justify-between">
                          <span className="text-sm text-foreground">{k}</span>
                          <span className="text-sm font-bold text-primary">
                            {v}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {Object.keys(stats.byMarital).length > 0 && (
                  <div className="bg-card border border-border rounded-2xl p-6">
                    <h3 className="font-heading text-base font-bold text-foreground mb-3">
                      حسب الحالة الاجتماعية
                    </h3>
                    <div className="space-y-2">
                      {Object.entries(stats.byMarital).map(([k, v]) => (
                        <div key={k} className="flex justify-between">
                          <span className="text-sm text-foreground">{k}</span>
                          <span className="text-sm font-bold text-primary">
                            {v}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ===== SETTINGS TAB ===== */}
          {activeTab === "settings" && (
            <SettingsPanel>
              <div className="max-w-3xl space-y-6">
                {/* Create new phase */}
                <div className="bg-card border border-border rounded-2xl p-6">
                  <h3 className="font-heading text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                    <Play className="w-5 h-5 text-primary" /> إنشاء مرحلة جديدة
                  </h3>
                  {activePhase && (
                    <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-3 mb-4 flex items-center gap-2 text-sm text-destructive">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      يجب إنهاء المرحلة الحالية ({activePhase.name}) قبل إنشاء
                      مرحلة جديدة
                    </div>
                  )}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-foreground/80 mb-1.5">
                        الدفعة
                      </label>
                      <select
                        value={newBatch}
                        onChange={(e) => setNewBatch(e.target.value)}
                        className={selectClass}
                      >
                        {BATCHES.map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground/80 mb-1.5">
                        السنة
                      </label>
                      <Input
                        value={newPhaseYear}
                        onChange={(e) => setNewPhaseYear(e.target.value)}
                        placeholder="2026"
                        className="rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground/80 mb-1.5">
                        مقرر الوصول
                      </label>
                      <Input
                        type="number"
                        value={newExpectedCount}
                        onChange={(e) => setNewExpectedCount(e.target.value)}
                        placeholder="مثلاً 200"
                        className="rounded-xl"
                      />
                    </div>
                    <div className="flex items-end">
                      <Button
                        onClick={async () => {
                          const activeCount = phases.filter(
                            (p) => p.status === "active",
                          ).length;
                          if (activeCount >= 2) {
                            toast({
                              title: "خطأ",
                              description:
                                "لا يمكن فتح أكثر من مرحلتين في نفس الوقت",
                              variant: "destructive",
                            });
                            return;
                          }
                          const expected = parseInt(newExpectedCount) || 0;
                          const name = `${newBatch} - ${newPhaseYear}`;
                          const result = await addPhase(
                            name,
                            newPhaseYear,
                            expected,
                          );
                          if (result.success) {
                            setNewExpectedCount("");
                            toast({
                              title: "تم",
                              description: `تم إنشاء: ${name}`,
                            });
                          } else {
                            toast({
                              title: "خطأ",
                              description: result.error || "حدث خطأ",
                              variant: "destructive",
                            });
                          }
                        }}
                        disabled={
                          phases.filter((p) => p.status === "active").length >=
                          2
                        }
                        className="rounded-xl w-full"
                      >
                        إنشاء المرحلة
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Phases list */}
                <div className="bg-card border border-border rounded-2xl p-6">
                  <h3 className="font-heading text-lg font-bold text-foreground mb-4">
                    المراحل
                  </h3>
                  {phases.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">
                      لا توجد مراحل بعد. أنشئ مرحلة جديدة للبدء.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {[...phases].reverse().map((phase) => {
                        const phaseCount = soldiers.filter(
                          (s) => s.phaseId === phase.id,
                        ).length;
                        return (
                          <div
                            key={phase.id}
                            className={`border rounded-xl p-4 flex items-center justify-between ${phase.status === "active" ? "border-primary/30 bg-primary/5" : "border-border bg-muted/30"}`}
                          >
                            <div className="flex items-center gap-3">
                              <div
                                className={`w-3 h-3 rounded-full ${phase.status === "active" ? "bg-green-500 animate-pulse" : "bg-muted-foreground/30"}`}
                              />
                              <div>
                                <p className="font-medium text-foreground">
                                  {phase.name}{" "}
                                  <span className="text-muted-foreground">
                                    ({phase.year})
                                  </span>
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {phaseCount} جندي{" "}
                                  {phase.expectedCount > 0 &&
                                    `من ${phase.expectedCount} مقرر`}{" "}
                                  • أُنشئت{" "}
                                  {new Date(phase.createdAt).toLocaleDateString(
                                    "ar-EG",
                                  )}
                                </p>
                                {phase.endedAt && (
                                  <p className="text-xs text-muted-foreground">
                                    انتهت{" "}
                                    {new Date(phase.endedAt).toLocaleDateString(
                                      "ar-EG",
                                    )}
                                  </p>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              {phase.status === "active" && (
                                <div className="flex items-center gap-1">
                                  <label className="text-xs text-muted-foreground">
                                    مقرر:
                                  </label>
                                  <Input
                                    type="number"
                                    defaultValue={phase.expectedCount || ""}
                                    placeholder="0"
                                    className="rounded-lg w-20 h-8 text-xs"
                                    onBlur={(e) =>
                                      updatePhaseExpectedCount(
                                        phase.id,
                                        parseInt(e.target.value) || 0,
                                      )
                                    }
                                  />
                                </div>
                              )}
                              <Button
                                variant="outline"
                                size="sm"
                                className="rounded-lg"
                                onClick={() => {
                                  setSelectedPhaseId(phase.id);
                                  setActiveTab("soldiers");
                                }}
                              >
                                عرض السجل
                              </Button>
                              {phase.status === "active" && (
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  className="rounded-lg"
                                  onClick={() => setEndPhaseTarget(phase.id)}
                                >
                                  إنهاء المرحلة
                                </Button>
                              )}
                              {phase.status === "ended" && (
                                <span className="text-xs bg-muted px-3 py-1.5 rounded-lg text-muted-foreground flex items-center gap-1">
                                  <Archive className="w-3 h-3" /> منتهية
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Weapons management */}
                <div className="bg-card border border-border rounded-2xl p-6">
                  <h3 className="font-heading text-lg font-bold text-foreground mb-4">
                    إدارة الأسلحة
                  </h3>
                  <div className="flex gap-3 mb-4">
                    <Input
                      id="new-weapon"
                      placeholder="اسم السلاح الجديد"
                      className="rounded-xl flex-1"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          const val = (
                            e.target as HTMLInputElement
                          ).value.trim();
                          if (!val) return;
                          if (weaponNames.includes(val)) {
                            toast({
                              title: "السلاح موجود بالفعل",
                              variant: "destructive",
                            });
                            return;
                          }
                          createWeapon(val)
                            .then(() => {
                              (e.target as HTMLInputElement).value = "";
                              toast({ title: "تم إضافة السلاح" });
                            })
                            .catch((error) => {
                              toast({
                                title: "خطأ",
                                description:
                                  error instanceof Error
                                    ? error.message
                                    : "تعذر إضافة السلاح",
                                variant: "destructive",
                              });
                            });
                        }
                      }}
                    />
                    <Button
                      className="rounded-xl"
                      onClick={() => {
                        const input = document.getElementById(
                          "new-weapon",
                        ) as HTMLInputElement;
                        const val = input?.value.trim();
                        if (!val) return;
                        if (weaponNames.includes(val)) {
                          toast({
                            title: "السلاح موجود بالفعل",
                            variant: "destructive",
                          });
                          return;
                        }
                        createWeapon(val)
                          .then(() => {
                            input.value = "";
                            toast({ title: "تم إضافة السلاح" });
                          })
                          .catch((error) => {
                            toast({
                              title: "خطأ",
                              description:
                                error instanceof Error
                                  ? error.message
                                  : "تعذر إضافة السلاح",
                              variant: "destructive",
                            });
                          });
                      }}
                    >
                      إضافة
                    </Button>
                  </div>
                  {weaponOptions.length === 0 ? (
                    <p className="text-center text-muted-foreground py-4">
                      لا توجد أسلحة مضافة بعد
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {weaponOptions.map((weapon) => (
                        <span
                          key={weapon.id}
                          className="inline-flex items-center gap-1.5 bg-muted/50 border border-border rounded-lg px-3 py-1.5 text-sm text-foreground"
                        >
                          {weapon.name}
                          <button
                            onClick={() =>
                              confirm({
                                description: `هل أنت متأكد من حذف السلاح "${weapon.name}"؟`,
                                onConfirm: () => {
                                  deleteWeapon(weapon.id)
                                    .then(() =>
                                      toast({ title: "تم حذف السلاح" }),
                                    )
                                    .catch((error) =>
                                      toast({
                                        title: "خطأ",
                                        description:
                                          error instanceof Error
                                            ? error.message
                                            : "تعذر حذف السلاح",
                                        variant: "destructive",
                                      }),
                                    );
                                },
                              })
                            }
                            className="text-muted-foreground hover:text-destructive transition-colors"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Specializations management */}
                <div className="bg-card border border-border rounded-2xl p-6">
                  <h3 className="font-heading text-lg font-bold text-foreground mb-4">
                    إدارة التخصصات
                  </h3>
                  <div className="flex gap-3 mb-4">
                    <Input
                      id="new-specialization"
                      placeholder="اسم التخصص"
                      className="rounded-xl flex-1"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          const val = (
                            e.target as HTMLInputElement
                          ).value.trim();
                          if (!val) return;
                          if (
                            specializationOptions.some((sp) => sp.name === val)
                          ) {
                            toast({
                              title: "التخصص موجود بالفعل",
                              variant: "destructive",
                            });
                            return;
                          }
                          createSpecialization(val)
                            .then(() => {
                              (e.target as HTMLInputElement).value = "";
                              toast({ title: "تم إضافة التخصص" });
                            })
                            .catch((error) =>
                              toast({
                                title: "خطأ",
                                description:
                                  error instanceof Error
                                    ? error.message
                                    : "تعذر إضافة التخصص",
                                variant: "destructive",
                              }),
                            );
                        }
                      }}
                    />
                    <Button
                      className="rounded-xl"
                      onClick={() => {
                        const input = document.getElementById(
                          "new-specialization",
                        ) as HTMLInputElement;
                        const val = input?.value.trim();
                        if (!val) return;
                        if (
                          specializationOptions.some((sp) => sp.name === val)
                        ) {
                          toast({
                            title: "التخصص موجود بالفعل",
                            variant: "destructive",
                          });
                          return;
                        }
                        createSpecialization(val)
                          .then(() => {
                            input.value = "";
                            toast({ title: "تم إضافة التخصص" });
                          })
                          .catch((error) =>
                            toast({
                              title: "خطأ",
                              description:
                                error instanceof Error
                                  ? error.message
                                  : "تعذر إضافة التخصص",
                              variant: "destructive",
                            }),
                          );
                      }}
                    >
                      إضافة
                    </Button>
                  </div>
                  {specializationOptions.length === 0 ? (
                    <p className="text-center text-muted-foreground py-4">
                      لا توجد تخصصات مضافة بعد
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {specializationOptions.map((sp) => (
                        <span
                          key={sp.id}
                          className="inline-flex items-center gap-1.5 bg-muted/50 border border-border rounded-lg px-3 py-1.5 text-sm text-foreground"
                        >
                          {sp.name}
                          <button
                            onClick={() =>
                              confirm({
                                description: `هل أنت متأكد من حذف التخصص "${sp.name}"؟`,
                                onConfirm: () => {
                                  deleteSpecialization(sp.id)
                                    .then(() =>
                                      toast({ title: "تم حذف التخصص" }),
                                    )
                                    .catch((error) =>
                                      toast({
                                        title: "خطأ",
                                        description:
                                          error instanceof Error
                                            ? error.message
                                            : "تعذر حذف التخصص",
                                        variant: "destructive",
                                      }),
                                    );
                                },
                              })
                            }
                            className="text-muted-foreground hover:text-destructive transition-colors"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Transfer units management */}
                <div className="bg-card border border-border rounded-2xl p-6">
                  <h3 className="font-heading text-lg font-bold text-foreground mb-4">
                    إدارة وحدات الترحيل
                  </h3>
                  <div className="flex gap-3 mb-4">
                    <Input
                      id="new-transfer-unit"
                      placeholder="اسم وحدة الترحيل"
                      className="rounded-xl flex-1"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          const val = (
                            e.target as HTMLInputElement
                          ).value.trim();
                          if (!val) return;
                          if (
                            transferUnitOptions.some(
                              (unit) => unit.name === val,
                            )
                          ) {
                            toast({
                              title: "الوحدة موجودة بالفعل",
                              variant: "destructive",
                            });
                            return;
                          }
                          createTransferUnit(val)
                            .then(() => {
                              (e.target as HTMLInputElement).value = "";
                              toast({ title: "تم إضافة وحدة الترحيل" });
                            })
                            .catch((error) =>
                              toast({
                                title: "خطأ",
                                description:
                                  error instanceof Error
                                    ? error.message
                                    : "تعذر إضافة وحدة الترحيل",
                                variant: "destructive",
                              }),
                            );
                        }
                      }}
                    />
                    <Button
                      className="rounded-xl"
                      onClick={() => {
                        const input = document.getElementById(
                          "new-transfer-unit",
                        ) as HTMLInputElement;
                        const val = input?.value.trim();
                        if (!val) return;
                        if (
                          transferUnitOptions.some((unit) => unit.name === val)
                        ) {
                          toast({
                            title: "الوحدة موجودة بالفعل",
                            variant: "destructive",
                          });
                          return;
                        }
                        createTransferUnit(val)
                          .then(() => {
                            input.value = "";
                            toast({ title: "تم إضافة وحدة الترحيل" });
                          })
                          .catch((error) =>
                            toast({
                              title: "خطأ",
                              description:
                                error instanceof Error
                                  ? error.message
                                  : "تعذر إضافة وحدة الترحيل",
                              variant: "destructive",
                            }),
                          );
                      }}
                    >
                      إضافة
                    </Button>
                    <Button
                      variant="outline"
                      className="rounded-xl"
                      onClick={() => {
                        const wb = XLSX.utils.book_new();
                        const ws = XLSX.utils.aoa_to_sheet([
                          ["اسم وحدة الترحيل"],
                        ]);
                        ws["!cols"] = [{ wch: 30 }];
                        XLSX.utils.book_append_sheet(wb, ws, "وحدات الترحيل");
                        XLSX.writeFile(wb, "نموذج_وحدات_الترحيل.xlsx");
                      }}
                    >
                      <Download className="w-4 h-4 ml-2" />
                      تحميل نموذج
                    </Button>
                    <Button
                      variant="outline"
                      className="rounded-xl"
                      onClick={() => transferUnitsFileRef.current?.click()}
                    >
                      <Upload className="w-4 h-4 ml-2" />
                      استيراد من Excel
                    </Button>
                    <input
                      ref={transferUnitsFileRef}
                      type="file"
                      accept=".xlsx,.xls"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = (evt) => {
                          try {
                            const wb = XLSX.read(evt.target?.result, {
                              type: "binary",
                            });
                            const ws = wb.Sheets[wb.SheetNames[0]];
                            const rows = XLSX.utils.sheet_to_json<
                              Record<string, string>
                            >(ws, { defval: "" });
                            const existingNames = new Set(
                              transferUnitOptions.map((unit) => unit.name),
                            );
                            const names = Array.from(
                              new Set(
                                rows
                                  .map((row) => {
                                    const name = (
                                      row["اسم وحدة الترحيل"] ||
                                      row["الاسم"] ||
                                      Object.values(row)[0] ||
                                      ""
                                    )
                                      .toString()
                                      .trim();
                                    return name;
                                  })
                                  .filter(Boolean),
                              ),
                            );

                            if (names.length === 0) {
                              toast({
                                title: "خطأ",
                                description:
                                  "لا توجد وحدات ترحيل صالحة في الملف",
                                variant: "destructive",
                              });
                              return;
                            }

                            const skipped = names.filter((name) =>
                              existingNames.has(name),
                            ).length;

                            personnelSettingsService
                              .bulkCreateTransferUnits(names)
                              .then(async (created) => {
                                await loadTransferUnitOptions();
                                toast({
                                  title: "تم الاستيراد",
                                  description: `تم إضافة ${created.length} وحدة${skipped > 0 ? ` (${skipped} موجودة مسبقاً)` : ""}`,
                                });
                              })
                              .catch((error) => {
                                toast({
                                  title: "خطأ",
                                  description:
                                    error instanceof Error
                                      ? error.message
                                      : "تعذر استيراد وحدات الترحيل",
                                  variant: "destructive",
                                });
                              });
                          } catch {
                            toast({
                              title: "خطأ",
                              description: "تعذر قراءة الملف",
                              variant: "destructive",
                            });
                          }
                        };
                        reader.readAsBinaryString(file);
                        e.target.value = "";
                      }}
                    />
                  </div>
                  {transferUnitOptions.length === 0 ? (
                    <p className="text-center text-muted-foreground py-4">
                      لا توجد وحدات ترحيل مضافة بعد
                    </p>
                  ) : (
                    <details className="group">
                      <summary className="cursor-pointer list-none flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors py-2">
                        <ChevronDown className="w-4 h-4 transition-transform group-open:rotate-180" />
                        <span>
                          عرض وحدات الترحيل ({transferUnitOptions.length} وحدة)
                        </span>
                      </summary>
                      <div className="flex flex-wrap gap-2 mt-3">
                        {transferUnitOptions.map((unit) => (
                          <span
                            key={unit.id}
                            className="inline-flex items-center gap-1.5 bg-muted/50 border border-border rounded-lg px-3 py-1.5 text-sm text-foreground"
                          >
                            {unit.name}
                            <button
                              onClick={() =>
                                confirm({
                                  description: `هل أنت متأكد من حذف وحدة الترحيل "${unit.name}"؟`,
                                  onConfirm: () => {
                                    deleteTransferUnit(unit.id)
                                      .then(() =>
                                        toast({ title: "تم حذف وحدة الترحيل" }),
                                      )
                                      .catch((error) =>
                                        toast({
                                          title: "خطأ",
                                          description:
                                            error instanceof Error
                                              ? error.message
                                              : "تعذر حذف وحدة الترحيل",
                                          variant: "destructive",
                                        }),
                                      );
                                  },
                                })
                              }
                              className="text-muted-foreground hover:text-destructive transition-colors"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </span>
                        ))}
                      </div>
                    </details>
                  )}
                </div>
              </div>
            </SettingsPanel>
          )}
        </div>
      </main>

      {/* ===== VIEW SOLDIER DIALOG ===== */}
      <Dialog open={!!viewSoldier} onOpenChange={() => setViewSoldier(null)}>
        <DialogContent className="max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl">
              بيانات الجندي
            </DialogTitle>
          </DialogHeader>
          {viewSoldier && (
            <div className="space-y-0">
              {[
                { label: "الاسم", value: viewSoldier.name },
                { label: "الرقم العسكري", value: viewSoldier.militaryNumber },
                { label: "رقم السجل", value: viewSoldier.registryNumber },
                { label: "الوحدة", value: getUnitName(viewSoldier.unitId) },
                { label: "السلاح", value: viewSoldier.weapon || "—" },
                { label: "التخصص", value: viewSoldier.specialization || "—" },
                { label: "الديانة", value: viewSoldier.religion },
                { label: "المحافظة", value: viewSoldier.governorate || "—" },
                {
                  label: "الحالة الاجتماعية",
                  value: viewSoldier.maritalStatus,
                },
                {
                  label: "التمام الرئيسي",
                  value:
                    getAttName(viewSoldier.attendanceTypeId, attendanceTypes) ||
                    "—",
                },
                {
                  label: "التمام الفرعي",
                  value: viewSoldier.secondaryAttendance || "—",
                },
                {
                  label: "وحدة الترحيل",
                  value: viewSoldier.transferUnit || "—",
                },
                {
                  label: "تاريخ الترحيل",
                  value: viewSoldier.transferDate || "—",
                },
                {
                  label: "تاريخ التسجيل",
                  value: new Date(viewSoldier.createdAt).toLocaleDateString(
                    "ar-EG",
                    { year: "numeric", month: "long", day: "numeric" },
                  ),
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-start gap-3 py-3 border-b border-border/50 last:border-0"
                >
                  <span className="text-sm text-muted-foreground min-w-[110px] shrink-0">
                    {row.label}
                  </span>
                  <span className="text-sm font-medium text-foreground">
                    {row.value}
                  </span>
                </div>
              ))}
              <div className="flex gap-2 mt-4 pt-2">
                <Button
                  variant="outline"
                  className="flex-1 rounded-xl"
                  onClick={() => {
                    setViewSoldier(null);
                    openEdit(viewSoldier);
                  }}
                >
                  <Edit2 className="w-4 h-4 ml-2" /> تعديل
                </Button>
                <Button
                  variant="ghost"
                  className="flex-1 rounded-xl"
                  onClick={() => setViewSoldier(null)}
                >
                  إغلاق
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* ===== EDIT SOLDIER DIALOG ===== */}
      <Dialog open={!!editSoldier} onOpenChange={() => setEditSoldier(null)}>
        <DialogContent dir="rtl" className="max-w-2xl p-0 overflow-hidden">
          {editSoldier &&
            (() => {
              const mainAttType = attendanceTypes.find(
                (a) =>
                  a.id === String(editForm.attendanceTypeId) && !a.parentId,
              );
              const subAttOptions = mainAttType
                ? attendanceTypes.filter((a) => a.parentId === mainAttType.id)
                : [];
              const fieldLabel =
                "text-[11px] font-medium text-muted-foreground mb-1 block";
              const fieldWrap =
                "rounded-lg border border-border/60 bg-muted/30 p-3 hover:bg-muted/50 transition-colors";
              return (
                <>
                  <div className="bg-gradient-to-l from-primary/10 via-primary/5 to-transparent border-b border-border px-6 py-4">
                    <DialogHeader>
                      <DialogTitle className="font-heading text-lg flex items-center gap-2">
                        <Edit2 className="w-5 h-5 text-primary" />
                        تعديل بيانات الجندي
                      </DialogTitle>
                      <p className="text-xs text-muted-foreground mt-1">
                        {editSoldier.name} — {editSoldier.militaryNumber}
                      </p>
                    </DialogHeader>
                  </div>
                  <div className="px-6 py-4 max-h-[70vh] overflow-y-auto space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className={fieldWrap}>
                        <label className={fieldLabel}>الاسم الكامل</label>
                        <Input
                          value={editForm.name}
                          onChange={(e) =>
                            setEditForm({ ...editForm, name: e.target.value })
                          }
                          className="rounded-lg h-9"
                        />
                      </div>
                      <div className={fieldWrap}>
                        <label className={fieldLabel}>الرقم العسكري</label>
                        <Input
                          value={editForm.militaryNumber}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              militaryNumber: e.target.value,
                            })
                          }
                          className="rounded-lg h-9"
                        />
                      </div>
                      <div className={fieldWrap}>
                        <label className={fieldLabel}>رقم السجل</label>
                        <Input
                          value={editForm.registryNumber}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              registryNumber: e.target.value,
                            })
                          }
                          className="rounded-lg h-9"
                        />
                      </div>
                      <div className={fieldWrap}>
                        <label className={fieldLabel}>الوحدة</label>
                        <select
                          value={editForm.unitId}
                          onChange={(e) =>
                            setEditForm({ ...editForm, unitId: e.target.value })
                          }
                          className={selectClass}
                        >
                          <option value="">اختر الوحدة</option>
                          {units.map((u) => (
                            <option key={u.id} value={u.id}>
                              {u.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className={fieldWrap}>
                        <label className={fieldLabel}>التمام الرئيسي</label>
                        <select
                          value={editForm.attendanceTypeId ?? ""}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              attendanceTypeId: e.target.value
                                ? Number(e.target.value)
                                : undefined,
                              secondaryAttendance: "",
                            })
                          }
                          className={selectClass}
                        >
                          <option value="">—</option>
                          {attendanceTypes
                            .filter((t) => !t.parentId)
                            .map((t) => (
                              <option key={t.id} value={t.id}>
                                {t.name}
                              </option>
                            ))}
                        </select>
                      </div>
                      <div className={fieldWrap}>
                        <label className={fieldLabel}>
                          التمام الفرعي{" "}
                          {!mainAttType && (
                            <span className="text-muted-foreground/60">
                              (اختر التمام الرئيسي أولاً)
                            </span>
                          )}
                        </label>
                        <select
                          value={editForm.secondaryAttendance}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              secondaryAttendance: e.target.value,
                            })
                          }
                          className={selectClass}
                          disabled={!mainAttType || subAttOptions.length === 0}
                        >
                          <option value="">—</option>
                          {subAttOptions.map((a) => (
                            <option key={a.id} value={a.name}>
                              {a.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className={fieldWrap}>
                        <label className={fieldLabel}>الديانة</label>
                        <select
                          value={editForm.religion}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              religion: e.target.value as Soldier["religion"],
                            })
                          }
                          className={selectClass}
                        >
                          {RELIGIONS.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className={fieldWrap}>
                        <label className={fieldLabel}>السلاح</label>
                        <select
                          value={editForm.weapon}
                          onChange={(e) =>
                            setEditForm({ ...editForm, weapon: e.target.value })
                          }
                          className={selectClass}
                        >
                          <option value="">اختر السلاح</option>
                          {weaponOptions.map((weapon) => (
                            <option key={weapon.id} value={weapon.name}>
                              {weapon.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className={fieldWrap}>
                        <label className={fieldLabel}>التخصص</label>
                        <select
                          value={editForm.specialization}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              specialization: e.target.value,
                            })
                          }
                          className={selectClass}
                        >
                          <option value="">اختر التخصص</option>
                          {specializationOptions.map((sp) => (
                            <option key={sp.id} value={sp.name}>
                              {sp.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className={fieldWrap}>
                        <label className={fieldLabel}>المحافظة</label>
                        <select
                          value={editForm.governorate}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              governorate: e.target.value,
                            })
                          }
                          className={selectClass}
                        >
                          <option value="">اختر المحافظة</option>
                          {EGYPTIAN_GOVERNORATES.map((g) => (
                            <option key={g} value={g}>
                              {g}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className={fieldWrap}>
                        <label className={fieldLabel}>الحالة الاجتماعية</label>
                        <select
                          value={editForm.maritalStatus}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              maritalStatus: e.target
                                .value as Soldier["maritalStatus"],
                            })
                          }
                          className={selectClass}
                        >
                          {MARITAL.map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className={fieldWrap}>
                        <label className={fieldLabel}>وحدة الترحيل</label>
                        <Popover
                          open={transferUnitOpen}
                          onOpenChange={setTransferUnitOpen}
                        >
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              role="combobox"
                              aria-expanded={transferUnitOpen}
                              className={`w-full justify-between rounded-lg h-9 font-normal overflow-hidden ${!editForm.transferUnit ? "text-muted-foreground" : ""}`}
                            >
                              <span className="truncate">
                                {editForm.transferUnit || "بدون"}
                              </span>
                              <ChevronsUpDown className="mr-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent
                            className="w-[--radix-popover-trigger-width] p-0"
                            align="start"
                          >
                            <Command>
                              <CommandInput placeholder="ابحث عن وحدة ترحيل..." />
                              <CommandList>
                                <CommandEmpty>لا توجد نتائج</CommandEmpty>
                                <CommandGroup>
                                  <CommandItem
                                    value="بدون"
                                    onSelect={() => {
                                      setEditForm({
                                        ...editForm,
                                        transferUnit: "",
                                        transferDate: "",
                                      });
                                      setTransferUnitOpen(false);
                                    }}
                                  >
                                    <Check
                                      className={`ml-2 h-4 w-4 ${!editForm.transferUnit ? "opacity-100" : "opacity-0"}`}
                                    />
                                    بدون
                                  </CommandItem>
                                  {transferUnitNames.map((t) => (
                                    <CommandItem
                                      key={t}
                                      value={t}
                                      onSelect={() => {
                                        setEditForm({
                                          ...editForm,
                                          transferUnit: t,
                                          transferDate: new Date()
                                            .toISOString()
                                            .split("T")[0],
                                        });
                                        setTransferUnitOpen(false);
                                      }}
                                    >
                                      <Check
                                        className={`ml-2 h-4 w-4 ${editForm.transferUnit === t ? "opacity-100" : "opacity-0"}`}
                                      />
                                      {t}
                                    </CommandItem>
                                  ))}
                                </CommandGroup>
                              </CommandList>
                            </Command>
                          </PopoverContent>
                        </Popover>
                      </div>
                      <div className={fieldWrap}>
                        <label className={fieldLabel}>تاريخ الترحيل</label>
                        <Input
                          type="date"
                          value={editForm.transferDate}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              transferDate: e.target.value,
                            })
                          }
                          className="rounded-lg h-9"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="border-t border-border bg-muted/20 px-6 py-3 flex gap-2 justify-end">
                    <Button
                      variant="outline"
                      onClick={() => setEditSoldier(null)}
                    >
                      إلغاء
                    </Button>
                    <Button onClick={saveEdit}>حفظ التعديلات</Button>
                  </div>
                </>
              );
            })()}
        </DialogContent>
      </Dialog>

      {/* ===== DELETE CONFIRMATION ===== */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={() => setDeleteTarget(null)}
      >
        <AlertDialogContent dir="rtl">
          <AlertDialogHeader>
            <AlertDialogTitle>تأكيد الحذف</AlertDialogTitle>
            <AlertDialogDescription>
              هل أنت متأكد من حذف الجندي{" "}
              <span className="font-bold text-foreground">
                {deleteTarget?.name}
              </span>
              ؟ لا يمكن التراجع عن هذا الإجراء.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-row-reverse gap-2">
            <AlertDialogAction
              onClick={() => {
                if (deleteTarget) {
                  deleteSoldier(deleteTarget.id);
                  toast({ title: "تم حذف الجندي" });
                  setDeleteTarget(null);
                }
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              حذف
            </AlertDialogAction>
            <AlertDialogCancel>إلغاء</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* ===== END PHASE CONFIRMATION ===== */}
      <AlertDialog
        open={!!endPhaseTarget}
        onOpenChange={() => setEndPhaseTarget(null)}
      >
        <AlertDialogContent dir="rtl">
          <AlertDialogHeader>
            <AlertDialogTitle>إنهاء المرحلة</AlertDialogTitle>
            <AlertDialogDescription>
              هل أنت متأكد من إنهاء هذه المرحلة؟ بعد الإنهاء لن تتمكن من تعديل
              أو حذف الجنود المسجلين فيها.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-row-reverse gap-2">
            <AlertDialogAction
              onClick={() => {
                if (endPhaseTarget) {
                  endPhase(endPhaseTarget);
                  toast({ title: "تم إنهاء المرحلة" });
                  setEndPhaseTarget(null);
                }
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              إنهاء المرحلة
            </AlertDialogAction>
            <AlertDialogCancel>إلغاء</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Personnel;
