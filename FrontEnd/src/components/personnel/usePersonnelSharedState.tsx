import { useState, useMemo, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  useSoldiers,
  EGYPTIAN_GOVERNORATES,
  Soldier,
  EconomicStatus,
} from "@/contexts/SoldiersContext";
import {
  getAttendanceName,
  getAttendanceColor,
  attendanceTypeNameToId,
  governorateToApi,
  apiToGovernorate,
} from "./personnel.utils";
import { useAttendance, AttendanceType } from "@/contexts/AttendanceContext";
import { useUnits } from "@/contexts/UnitsContext";
import { usePhases } from "@/contexts/PhasesContext";
import {
  registerSoldiersService,
  type CreateSoldierPayload,
} from "@/services/Personnel/RegisterSoldiersService";
import {
  BulkCreateSoldiersError,
  soldiersService,
} from "@/services/Personnel/SoldiersService";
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

const qualificationFromApi = (value?: string) => {
  switch (value) {
    case "HIGH":
      return "عالي";
    case "ABOVE_AVERAGE":
      return "فوق المتوسط";
    case "AVERAGE":
      return "متوسط";
    case "NORMAL":
      return "عاده";
    default:
      return value || "";
  }
};

const emptyIfDash = (value?: string | null) => {
  if (!value || value === "-" || value === "—") return "";
  return value;
};

export const usePersonnelSharedState = () => {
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
    qualification: "",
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

  const getExcelValue = (row: Record<string, unknown>, keys: string[]) => {
    for (const key of keys) {
      const value = row[key];
      if (
        value !== undefined &&
        value !== null &&
        value.toString().trim() !== ""
      ) {
        return value.toString().trim();
      }
    }
    return "";
  };

  const resolveExcelId = <T extends { id: number | string; name: string }>(
    rawValue: string,
    items: T[],
  ) => {
    if (!rawValue) return undefined;

    const numericValue = Number(rawValue);
    if (Number.isFinite(numericValue)) return numericValue;

    const item = items.find((entry) => entry.name.trim() === rawValue.trim());
    return item ? Number(item.id) : undefined;
  };

  const downloadTemplate = () => {
    const headers = [
      "رقم السجل",
      "الرقم العسكري",
      "الاسم",
      "المؤهل",
      "السلاح",
      "الوحدة",
      "المحافظة",
      "الديانة",
    ];

    const exampleRow = [
      "00000",
      "01066430473",
      "محمد هواري",
      "عالي",
      "مدرعات",
      "الانتقاء",
      "الفيوم",
      "مسلم",
    ];
    const ws = XLSX.utils.aoa_to_sheet([headers, exampleRow]);
    ws["!cols"] = headers.map(() => ({ wch: 20 }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "الجنود");
    XLSX.writeFile(wb, "نموذج_تسجيل_الجنود.xlsx");
  };

  const handleExcelUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const wb = XLSX.read(evt.target?.result, { type: "binary" });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, {
          defval: "",
        });

        const errors: {
          row: number;
          data: Record<string, string>;
          reason: string;
        }[] = [];
        const qualToApi: Record<string, string> = {
          عالي: "HIGH",
          "فوق المتوسط": "ABOVE_AVERAGE",
          متوسط: "AVERAGE",
          عاده: "NORMAL",
        };
        const relToApi: Record<string, string> = {
          مسلم: "MUSLIM",
          مسيحى: "CHRISTIAN",
        };
        const payload: (BulkCreateSoldierPayload & { _rowIndex: number })[] =
          [];

        rows.forEach((row, index) => {
          const data = Object.fromEntries(
            Object.entries(row).map(([key, value]) => [
              key,
              String(value ?? ""),
            ]),
          );
          const rowNum = index + 2;
          const reasons: string[] = [];

          const name = getExcelValue(row, ["الاسم", "name", "الاسم الكامل"]);
          if (!name) reasons.push("الاسم مطلوب");

          const militaryNumber = getExcelValue(row, [
            "الرقم العسكري",
            "militaryNumber",
          ]);
          if (!militaryNumber) reasons.push("الرقم العسكري مطلوب");

          const registryNumber = getExcelValue(row, [
            "رقم السجل",
            "registryNumber",
          ]);
          if (!registryNumber) reasons.push("رقم السجل مطلوب");

          const unitRaw = getExcelValue(row, [
            "الوحدة",
            "unitId",
            "unit",
            "رقم الوحدة",
            "كود الوحدة",
          ]);
          if (!unitRaw) reasons.push("الوحدة مطلوبة");
          const unitId = resolveExcelId(unitRaw, units);
          if (unitRaw && unitId === undefined)
            reasons.push(`الوحدة "${unitRaw}" غير موجودة`);

          const specializationRaw = getExcelValue(row, [
            "التخصص",
            "specializationId",
            "specialization",
            "رقم التخصص",
            "كود التخصص",
          ]);
          const specializationId = specializationRaw
            ? resolveExcelId(specializationRaw, specializationOptions)
            : undefined;
          if (specializationRaw && specializationId === undefined)
            reasons.push(`التخصص "${specializationRaw}" غير موجود`);

          const weaponRaw = getExcelValue(row, [
            "السلاح",
            "weaponId",
            "weapon",
          ]);
          if (!weaponRaw) reasons.push("السلاح مطلوب");
          const weaponId = resolveExcelId(weaponRaw, weaponOptions);
          if (weaponRaw && weaponId === undefined)
            reasons.push(`السلاح "${weaponRaw}" غير موجود`);

          const religionVal = getExcelValue(row, ["الديانة", "religion"]);
          if (!religionVal) reasons.push("الديانة مطلوبة");
          const religion = relToApi[religionVal || ""];
          if (religionVal && !religion)
            reasons.push(`الديانة "${religionVal}" غير صحيحة`);

          const governorateVal = getExcelValue(row, [
            "المحافظة",
            "governorate",
          ]);
          if (!governorateVal) reasons.push("المحافظة مطلوبة");
          const governorate = governorateToApi(governorateVal);

          const qualificationVal = getExcelValue(row, [
            "المؤهل",
            "qualification",
          ]);
          if (!qualificationVal) reasons.push("المؤهل مطلوب");
          const qualification = qualToApi[qualificationVal || ""];
          if (qualificationVal && !qualification)
            reasons.push(`المؤهل "${qualificationVal}" غير صحيح`);

          if (reasons.length > 0) {
            errors.push({ row: rowNum, data, reason: reasons.join(" | ") });
          } else {
            payload.push({
              _rowIndex: rowNum,
              name,
              militaryNumber,
              registryNumber,
              unitId,
              phaseId: selectedPhaseId || activePhase?.id,
              specializationId,
              weaponId,
              religion,
              governorate,
              qualification,
            });
          }
        });

        if (payload.length === 0 && errors.length === 0) {
          setImportResult({
            added: 0,
            errors: [
              { row: 1, data: {}, reason: "ملف Excel لا يحتوي على بيانات" },
            ],
          });
          toast({
            title: "خطأ",
            description: "ملف Excel لا يحتوي على بيانات",
            variant: "destructive",
          });
          return;
        }

        if (errors.length > 0) {
          const added = payload.length;
          let sent = 0;
          if (payload.length > 0) {
            try {
              const created = await soldiersService.bulkCreateSoldiers(
                payload.map(({ _rowIndex, ...rest }) => rest),
              );
              sent = created.created;
              await reloadSoldiers();
            } catch {
              /* ignore send errors for now */
            }
          }
          setImportResult({ added: sent, errors });
          toast({
            title: "تنبيه",
            description: `تم تسجيل ${sent} جندي — ${errors.length} صف بهم أخطاء`,
            variant: sent > 0 ? "default" : "destructive",
          });
          return;
        }

        const sendPayload = payload.map(({ _rowIndex, ...rest }) => rest);

        if (payload.length > 0 && errors.length === 0) {
          try {
            const created =
              await soldiersService.bulkCreateSoldiers(sendPayload);
            await reloadSoldiers();
            const apiErrors = created.errors.map((apiError) => {
              const sourceRow = rows[apiError.index] || {};
              const data = Object.fromEntries(
                Object.entries(sourceRow).map(([key, value]) => [
                  key,
                  String(value ?? ""),
                ]),
              );

              return {
                row: apiError.index + 2,
                data,
                reason: `${apiError.field}: ${apiError.message}`,
              };
            });

            setImportResult({ added: created.created, errors: apiErrors });
            toast({
              title: created.errors.length > 0 ? "تنبيه" : "تم",
              description:
                created.errors.length > 0
                  ? `تم تسجيل ${created.created} جندي — ${created.errors.length} صف بهم أخطاء`
                  : `تم تسجيل ${created.created} جندي بنجاح`,
              variant: created.created > 0 ? "default" : "destructive",
            });
            if (created.errors.length > 0) return;
          } catch (error) {
            if (error instanceof BulkCreateSoldiersError) {
              const apiErrors = error.errors.map((apiError) => {
                const sourceRow = rows[apiError.index] || {};
                const data = Object.fromEntries(
                  Object.entries(sourceRow).map(([key, value]) => [
                    key,
                    String(value ?? ""),
                  ]),
                );

                return {
                  row: apiError.index + 2,
                  data,
                  reason: `${apiError.field}: ${apiError.message}`,
                };
              });

              setImportResult({ added: 0, errors: apiErrors });
              toast({
                title: "خطأ في الاستيراد",
                description: error.message,
                variant: "destructive",
              });
              return;
            }

            throw error;
          }
        }
      } catch (error) {
        toast({
          title: "خطأ",
          description:
            error instanceof Error ? error.message : "تعذر قراءة الملف",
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

  const fetchAllPhaseSoldiers = async (fetchAllPages = false) => {
    const phaseId = selectedPhaseId || activePhase?.id;
    if (!phaseId) return [];

    if (!fetchAllPages) {
      const res = await soldiersService.getSoldiers({
        phaseId: String(phaseId),
        limit: 100,
        page: 1,
        sortBy: "createdAt",
        sortOrder: "desc",
      });

      return res.data;
    }

    const allSoldiers: Awaited<
      ReturnType<typeof soldiersService.getSoldiers>
    >["data"] = [];
    let page = 1;
    let hasNextPage = true;

    while (hasNextPage) {
      const res = await soldiersService.getSoldiers({
        phaseId: String(phaseId),
        limit: 100,
        page,
        sortBy: "createdAt",
        sortOrder: "desc",
      });

      allSoldiers.push(...res.data);
      hasNextPage = res.meta.hasNextPage;
      page += 1;

      if (page > 1000) break;
    }

    return allSoldiers;
  };

  const downloadUpdateTemplate = async () => {
    const allPhaseSoldiers = await fetchAllPhaseSoldiers(true);

    if (allPhaseSoldiers.length === 0) {
      toast({
        title: "لا توجد بيانات",
        description: "لا يوجد جنود في المرحلة الحالية لتحميل نموذج التحديث",
        variant: "destructive",
      });
      return;
    }

    const headers = [
      "الاسم الكامل",
      "الرقم العسكري",
      "رقم السجل",
      "الوحدة",
      "السلاح",
      "التخصص",
      "الديانة",
      "المحافظة",
      "المؤهل",
      "الحالة الاجتماعية",
      "الحالة الاقتصادية",
      "التمام الرئيسي",
      "التمام الفرعي",
      "وحدة الترحيل",
      "تاريخ الترحيل",
    ];

    const data = allPhaseSoldiers.map((s) => [
      s.name,
      s.militaryNumber,
      s.registryNumber,
      s.unit?.name ||
        units.find((u) => String(u.id) === String(s.unitId))?.name ||
        "",
      s.weapon?.name || "",
      s.specialization?.name || "",
      emptyIfDash(s.religionAr || s.religion),
      emptyIfDash(apiToGovernorate(s.governorate)),
      qualificationFromApi(s.qualification),
      emptyIfDash(s.maritalStatusAr || s.maritalStatus),
      emptyIfDash(s.economicStatusAr || s.economicStatus || ""),
      emptyIfDash(
        s.attendanceType?.name ||
          getAttendanceName(s.attendanceTypeId, attendanceTypes),
      ),
      emptyIfDash(s.subAttendanceType?.name || s.secondaryAttendance || ""),
      emptyIfDash(s.transferUnitAr || s.transferUnit || ""),
      emptyIfDash(s.transferDate || ""),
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
    reader.onload = async (evt) => {
      try {
        const allPhaseSoldiers = await fetchAllPhaseSoldiers(true);
        if (allPhaseSoldiers.length === 0) {
          toast({
            title: "لا توجد بيانات",
            description: "لا يوجد جنود في المرحلة الحالية لتحديثهم",
            variant: "destructive",
          });
          return;
        }

        const wb = XLSX.read(evt.target?.result, { type: "binary" });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json<Record<string, string>>(ws, {
          defval: "",
          raw: false,
        });
        const soldiersByMilNum = new Map(
          allPhaseSoldiers.map((s) => [s.militaryNumber, s]),
        );
        const soldiersByRegistry = new Map(
          allPhaseSoldiers.map((s) => [s.registryNumber, s]),
        );
        const errors: {
          row: number;
          militaryNumber: string;
          reason: string;
        }[] = [];
        const bulkUpdates: Array<Record<string, unknown>> = [];

        const religionToApiMap: Record<string, string> = {
          مسلم: "MUSLIM",
          مسيحى: "CHRISTIAN",
        };
        const maritalToApiMap: Record<string, string> = {
          أعزب: "SINGLE",
          متزوج: "MARRIED",
        };
        const ecoToApiMap: Record<string, string> = {
          منخفض: "LOW",
          متوسط: "MEDIUM",
          مرتفع: "HIGH",
        };
        const qualToApiMap: Record<string, string> = {
          عالي: "HIGH",
          "فوق المتوسط": "ABOVE_AVERAGE",
          متوسط: "AVERAGE",
          عاده: "NORMAL",
        };

        rows.forEach((row, i) => {
          const milNum = (row["الرقم العسكري"] || "").toString().trim();
          const rowRegistryNumber = (row["رقم السجل"] || "").toString().trim();

          if (!milNum && !rowRegistryNumber) {
            errors.push({
              row: i + 2,
              militaryNumber: "",
              reason: "رقم السجل أو الرقم العسكري مطلوب",
            });
            return;
          }

          const soldier =
            soldiersByRegistry.get(rowRegistryNumber) ||
            soldiersByMilNum.get(milNum);
          if (!soldier) {
            errors.push({
              row: i + 2,
              militaryNumber: milNum,
              reason: rowRegistryNumber
                ? `رقم السجل غير موجود${milNum ? " أو الرقم العسكري غير مطابق" : ""}`
                : "الرقم العسكري غير موجود",
            });
            return;
          }

          const registryNumber = rowRegistryNumber || soldier.registryNumber;
          const updates: Record<string, unknown> = {
            registryNumber,
          };
          const reasons: string[] = [];

          const name = (row["الاسم الكامل"] || "").toString().trim();
          if (name) updates.name = name;

          const regNum = (row["رقم السجل"] || "").toString().trim();
          if (regNum) updates.registryNumber = regNum;

          const unitName = (row["الوحدة"] || "").toString().trim();
          if (unitName) {
            const unit = units.find((u) => u.name === unitName);
            if (!unit) reasons.push(`الوحدة "${unitName}" غير موجودة`);
            else updates.unitId = Number(unit.id);
          }

          const weapon = (row["السلاح"] || "").toString().trim();
          if (weapon) {
            if (!weaponNames.includes(weapon))
              reasons.push(`السلاح "${weapon}" غير موجود`);
            else {
              const weaponId = weaponOptions.find((w) => w.name === weapon)?.id;
              if (weaponId === undefined)
                reasons.push(`السلاح "${weapon}" غير موجود`);
              else updates.weaponId = weaponId;
            }
          }

          const specialization = (row["التخصص"] || "").toString().trim();
          if (specialization) {
            if (!specializationNames.includes(specialization))
              reasons.push(`التخصص "${specialization}" غير موجود`);
            else {
              const specializationId = specializationOptions.find(
                (sp) => sp.name === specialization,
              )?.id;
              if (specializationId === undefined)
                reasons.push(`التخصص "${specialization}" غير موجود`);
              else updates.specializationId = specializationId;
            }
          }

          const religion = (row["الديانة"] || "").toString().trim();
          if (religion) {
            if (!(RELIGIONS as readonly string[]).includes(religion))
              reasons.push(`الديانة "${religion}" غير صحيحة`);
            else updates.religion = religionToApiMap[religion];
          }

          const gov = (row["المحافظة"] || "").toString().trim();
          if (gov) {
            if (!EGYPTIAN_GOVERNORATES.includes(gov))
              reasons.push(`المحافظة "${gov}" غير موجودة`);
            else updates.governorate = governorateToApi(gov);
          }

          const marital = (row["الحالة الاجتماعية"] || "").toString().trim();
          if (marital) {
            if (!(MARITAL as readonly string[]).includes(marital))
              reasons.push(`الحالة "${marital}" غير صحيحة`);
            else updates.maritalStatus = maritalToApiMap[marital];
          }

          const ecoStatus = (row["الحالة الاقتصادية"] || "").toString().trim();
          if (ecoStatus) {
            const economicStatus = ecoToApiMap[ecoStatus] || ecoStatus;
            if (!ecoToApiMap[ecoStatus])
              reasons.push(`الحالة الاقتصادية "${ecoStatus}" غير صحيحة`);
            else updates.economicStatus = economicStatus;
          }

          const qualificationVal = (row["المؤهل"] || "").toString().trim();
          if (qualificationVal) {
            const qualification =
              qualToApiMap[qualificationVal] || qualificationVal;
            if (!qualToApiMap[qualificationVal])
              reasons.push(`المؤهل "${qualificationVal}" غير صحيح`);
            else updates.qualification = qualification;
          }

          const att = (row["التمام الرئيسي"] || row["التمام"] || "")
            .toString()
            .trim();
          if (att) {
            if (!attendanceTypes.find((a) => a.name === att))
              reasons.push(`التمام "${att}" غير موجود`);
            else
              updates.attendanceTypeId = attendanceTypeNameToId(
                att,
                attendanceTypes,
              );
          }

          const subAtt = (row["التمام الفرعي"] || "").toString().trim();
          if (subAtt) {
            const subAttendanceTypeId = attendanceTypes.find(
              (a) => a.name === subAtt,
            )?.id;
            if (!subAttendanceTypeId) {
              reasons.push(`التمام الفرعي "${subAtt}" غير موجود`);
            } else {
              updates.subAttendanceTypeId = Number(subAttendanceTypeId);
            }
          }

          const tUnit = (row["وحدة الترحيل"] || "").toString().trim();
          if (tUnit) {
            if (!transferUnitNames.includes(tUnit))
              reasons.push(`وحدة الترحيل "${tUnit}" غير موجودة`);
            else {
              const transferUnitId = transferUnitOptions.find(
                (t) => t.name === tUnit,
              )?.id;
              if (transferUnitId === undefined)
                reasons.push(`وحدة الترحيل "${tUnit}" غير موجودة`);
              else updates.transferUnitId = transferUnitId;
            }
          }

          if (reasons.length > 0) {
            errors.push({
              row: i + 2,
              militaryNumber: milNum,
              reason: reasons.join(" | "),
            });
          } else if (Object.keys(updates).length > 1) {
            bulkUpdates.push(updates);
          }
        });

        let updated = 0;
        if (bulkUpdates.length > 0) {
          const response = await soldiersService.bulkUpdateByRegistry({
            updates: bulkUpdates as any,
          });
          updated =
            typeof response.updated === "number"
              ? response.updated
              : bulkUpdates.length;

          if (response.errors?.length) {
            response.errors.forEach((error) => {
              const row = rows.findIndex(
                (row) =>
                  ((row["رقم السجل"] || "").toString().trim() ||
                    soldiersByMilNum.get(
                      (row["الرقم العسكري"] || "").toString().trim(),
                    )?.registryNumber ||
                    "") === error.registryNumber,
              );

              errors.push({
                row: row >= 0 ? row + 2 : 0,
                militaryNumber:
                  row >= 0
                    ? (rows[row]["الرقم العسكري"] || "").toString().trim()
                    : "",
                reason: `${error.field}: ${error.message}`,
              });
            });

            if (typeof response.updated !== "number") {
              updated = Math.max(
                0,
                bulkUpdates.length - response.errors.length,
              );
            }
          }
          await reloadSoldiers();
        }

        setUpdateResult({ updated, errors });
        if (updated > 0) {
          toast({ title: "تم", description: `تم تحديث ${updated} جندي بنجاح` });
        } else if (errors.length === 0) {
          toast({
            title: "تم",
            description: "تم فحص الملف بنجاح ولا توجد تعديلات جديدة للتطبيق",
          });
        }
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
    if (
      !form.name ||
      !form.militaryNumber ||
      !form.registryNumber ||
      !form.unitId ||
      !form.weapon ||
      !form.governorate ||
      !form.qualification
    ) {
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
        governorate: governorateToApi(form.governorate),
        maritalStatus: maritalStatusToApi(form.maritalStatus),
        qualification: form.qualification || undefined,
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
      weapon: typeof s.weapon === "string" ? s.weapon : s.weapon?.name || "",
      specialization: typeof s.specialization === "string" ? s.specialization : s.specialization?.name || "",
      religion: s.religion,
      governorate: s.governorate,
      maritalStatus: s.maritalStatus,
      attendanceTypeId: s.attendanceTypeId,
      secondaryAttendance: s.secondaryAttendance || "",
      qualification: s.qualification || "",
      transferUnit: typeof s.transferUnit === "string" ? s.transferUnit : s.transferUnit?.name || "",
      transferDate: s.transferDate || "",
    });
  };

  const saveEdit = async () => {
    if (!editSoldier) return;
    await updateSoldier(editSoldier.id, editForm);
    toast({ title: "تم تعديل البيانات" });
    setEditSoldier(null);
  };

  // Filter by selected phase first, then by filters
  const phaseSoldiers = useMemo(() => {
    if (!selectedPhaseId) return soldiers;
    return soldiers.filter(
      (s) => String(s.phaseId) === String(selectedPhaseId),
    );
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
      "التمام الرئيسي": getAttendanceName(s.attendanceTypeId, attendanceTypes),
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

  const attendanceStats = useMemo(() => {
    let effectiveStrength = 0;
    const byAttendance: Record<string, number> = {};
    phaseSoldiers.forEach((s) => {
      const attName =
        getAttendanceName(s.attendanceTypeId, attendanceTypes) || "غير محدد";
      byAttendance[attName] = (byAttendance[attName] || 0) + 1;
      if (s.subAttendanceType?.name === "موجود بالطابور" || s.secondaryAttendance === "موجود بالطابور")
        effectiveStrength++;
    });
    const absentCount = phaseSoldiers.length - effectiveStrength;
    return {
      total: phaseSoldiers.length,
      effectiveStrength,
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

  return {
    navigate,
    logout,
    soldiers,
    addSoldier,
    updateSoldier,
    deleteSoldier,
    bulkUpdateSoldiers,
    reloadSoldiers,
    attendanceTypes,
    addAttendanceType,
    updateAttendanceType,
    deleteAttendanceType,
    units,
    phases,
    activePhase,
    addPhase,
    updatePhaseExpectedCount,
    endPhase,
    selectedPhaseId,
    setSelectedPhaseId,
    isViewingArchived,
    toast,
    confirm,
    activeTab,
    setActiveTab,
    bulkUnitFilter,
    setBulkUnitFilter,
    bulkGovFilter,
    setBulkGovFilter,
    bulkSearch,
    setBulkSearch,
    bulkSelectedIds,
    setBulkSelectedIds,
    bulkAttendance,
    setBulkAttendance,
    bulkSecondaryAttendance,
    setBulkSecondaryAttendance,
    showAddAttType,
    setShowAddAttType,
    attTypeForm,
    setAttTypeForm,
    editAttType,
    setEditAttType,
    emptyForm,
    form,
    setForm,
    weaponOptions,
    setWeaponOptions,
    specializationOptions,
    setSpecializationOptions,
    transferUnitOptions,
    setTransferUnitOptions,
    weaponNames,
    specializationNames,
    transferUnitNames,
    editSoldier,
    setEditSoldier,
    editForm,
    setEditForm,
    viewSoldier,
    setViewSoldier,
    deleteTarget,
    setDeleteTarget,
    filters,
    setFilters,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    transferUnitOpen,
    setTransferUnitOpen,
    transferRangeFrom,
    setTransferRangeFrom,
    transferRangeTo,
    setTransferRangeTo,
    transferRangeUnit,
    setTransferRangeUnit,
    transferRangeUnitOpen,
    setTransferRangeUnitOpen,
    fileInputRef,
    updateFileInputRef,
    transferUnitsFileRef,
    importResult,
    setImportResult,
    updateResult,
    setUpdateResult,
    handleLogout,
    reloadWeaponOptions,
    createWeapon,
    deleteWeapon,
    loadSpecializationOptions,
    createSpecialization,
    deleteSpecialization,
    loadTransferUnitOptions,
    createTransferUnit,
    deleteTransferUnit,
    downloadTemplate,
    handleExcelUpload,
    downloadErrors,
    downloadUpdateTemplate,
    handleExcelUpdate,
    handleSubmit,
    openEdit,
    saveEdit,
    phaseSoldiers,
    filtered,
    stats,
    getUnitName,
    exportFilteredSoldiers,
    handleBulkTransferByRange,
    bulkFiltered,
    attendanceStats,
    navItems,
    BATCHES,
    newBatch,
    setNewBatch,
    newPhaseYear,
    setNewPhaseYear,
    endPhaseTarget,
    setEndPhaseTarget,
    newExpectedCount,
    setNewExpectedCount,
    currentPhase,
    InfoRow,
  };
};
