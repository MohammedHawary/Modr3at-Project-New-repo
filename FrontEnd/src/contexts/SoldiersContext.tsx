import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
  useRef,
} from "react";
import { EGYPTIAN_GOVERNORATES } from "@/enums";
import {
  soldiersService,
  type GetSoldiersParams,
  type UpdateSoldierPayload,
  type BulkUpdateSoldiersPayload,
} from "@/services/Personnel/SoldiersService";
import {
  personnelSettingsService,
  type Weapon,
  type Specialization,
} from "@/services/Personnel/SettingsService";
import { registerSoldiersService } from "@/services/Personnel/RegisterSoldiersService";
import { usePhases } from "@/contexts/PhasesContext";
import { governorateToApi } from "@/components/personnel/personnel.utils";

export { EGYPTIAN_GOVERNORATES };

export type EconomicStatus = "مرتفع" | "متوسط" | "منخفض";
export interface Soldier {
  id: string;
  name: string;
  militaryNumber: string;
  registryNumber: string;
  transferDateAr: string;
  religionAr: string;
  maritalStatusAr: string;
  economicStatusAr: string;
  unitId: string;
  unit?: {
    id: string;
    name: string;
  };
  subUnit?: {
    id: string;
    name: string;
  };
  barracks?: {
    id: string;
    name: string;
  };
  weapon?: {
    id: number;
    name: string;
  };
  specialization?: {
    id: number;
    name: string;
  };
  religion: "مسلم" | "مسيحى";
  governorate: string;
  maritalStatus: "أعزب" | "متزوج" | "أخرى";
  phaseId: string;
  createdAt: string;
  subUnitId?: string;
  barracksId?: string;
  economicStatus?: EconomicStatus;
  attendanceTypeId?: number;
  attendanceType?: {
    id: string;
    name: string;
  };
  subAttendanceType?: {
    id: string;
    name: string;
  };
  subAttendanceTypeId?: number | null;
  secondaryAttendance?: string;
  qualification?: string;
  transferUnit?:
    | string
    | {
        id: number;
        name: string;
      };
  transferDate?: string;
  arrivalDate?: string;
  arrivalDateAr?: string;
}

interface SoldiersContextType {
  soldiers: Soldier[];
  addSoldier: (
    soldier: Omit<Soldier, "id" | "createdAt">,
  ) => Promise<{ success: boolean; error?: string }>;
  updateSoldier: (
    id: string,
    data: Partial<Omit<Soldier, "id">>,
  ) => Promise<{ success: boolean; error?: string }>;
  deleteSoldier: (id: string) => void;
  bulkUpdateSoldiers: (
    ids: string[],
    data: Partial<Omit<Soldier, "id">>,
  ) => void;
  reloadSoldiers: () => Promise<void>;
}

const SoldiersContext = createContext<SoldiersContextType | null>(null);

const toOptionalNumber = (value?: string) => {
  if (!value) return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
};

const toApiReligion = (
  religion: Soldier["religion"] | undefined,
): "MUSLIM" | "CHRISTIAN" | undefined => {
  switch (religion) {
    case "مسيحى":
      return "CHRISTIAN";
    case "مسلم":
      return "MUSLIM";
    default:
      return undefined;
  }
};

const toApiMaritalStatus = (
  status: Soldier["maritalStatus"] | undefined,
): "SINGLE" | "MARRIED" | "DIVORCED" | undefined => {
  switch (status) {
    case "متزوج":
      return "MARRIED";
    case "أعزب":
      return "SINGLE";
    case "أخرى":
      return undefined;
    default:
      return undefined;
  }
};

const toApiEcoStatus = (
  status: EconomicStatus | undefined,
): "LOW" | "MEDIUM" | "HIGH" | undefined => {
  switch (status) {
    case "منخفض":
      return "LOW";
    case "متوسط":
      return "MEDIUM";
    case "مرتفع":
      return "HIGH";
    default:
      return undefined;
  }
};

export const SoldiersProvider = ({ children, loadReferenceData = true, autoLoad = true }: { children: ReactNode; loadReferenceData?: boolean; autoLoad?: boolean }) => {
  const [soldiers, setSoldiers] = useState<Soldier[]>([]);
  const [weaponMap, setWeaponMap] = useState<Record<string, number>>({});
  const [specializationMap, setSpecializationMap] = useState<
    Record<string, number>
  >({});

  const { selectedPhaseId } = usePhases();

  useEffect(() => {
    if (!loadReferenceData) {
      return;
    }

    const loadMaps = async () => {
      try {
        const [weapons, specializations] = await Promise.all([
          personnelSettingsService.getWeapons({ limit: 10000 }),
          personnelSettingsService.getSpecializations({ limit: 10000 }),
        ]);
        setWeaponMap(
          Object.fromEntries(weapons.data.map((w: Weapon) => [w.name, w.id])),
        );
        setSpecializationMap(
          Object.fromEntries(
            specializations.data.map((sp: Specialization) => [sp.name, sp.id]),
          ),
        );
      } catch {}
    };
    loadMaps();
  }, [loadReferenceData]);

  const phaseRef = useRef<string | undefined>();

  const loadSoldiers = useCallback(async () => {
    const currentPhaseId = selectedPhaseId;
    phaseRef.current = currentPhaseId;
    if (!currentPhaseId) {
      setSoldiers([]);
      return;
    }
    setSoldiers([]);
    try {
      const allSoldiers: Soldier[] = [];
      let page = 1;
      let totalPages = 1;

      do {
        const params: GetSoldiersParams = {
          limit: 500,
          phaseId: currentPhaseId,
          page,
        };
        const result = await soldiersService.getSoldiers(params);
        if (phaseRef.current !== currentPhaseId) {
          return;
        }
        if (result && result.data) {
          allSoldiers.push(...result.data);
          totalPages = result.meta?.totalPages ?? 1;
        } else {
          break;
        }
        page += 1;
      } while (page <= totalPages);

      if (phaseRef.current === currentPhaseId) {
        setSoldiers(allSoldiers);
      }
    } catch (err) {
      if (phaseRef.current === currentPhaseId) {
        console.error("Failed to load soldiers:", err);
      }
    }
  }, [selectedPhaseId]);

  useEffect(() => {
    if (!autoLoad) {
      setSoldiers([]);
      return;
    }
    loadSoldiers();
  }, [autoLoad, loadSoldiers]);

  const toApiUpdatePayload = (
    data: Partial<Omit<Soldier, "id">>,
  ): UpdateSoldierPayload => {
    const payload: UpdateSoldierPayload = {};
    if (data.name !== undefined) payload.name = data.name;
    if (data.militaryNumber !== undefined)
      payload.militaryNumber = data.militaryNumber;
    if (data.registryNumber !== undefined)
      payload.registryNumber = data.registryNumber;
    if (data.unitId !== undefined)
      payload.unitId = toOptionalNumber(data.unitId);
    if (data.subUnitId !== undefined)
      payload.subUnitId = toOptionalNumber(data.subUnitId);
    if (data.barracksId !== undefined)
      payload.barracksId = toOptionalNumber(data.barracksId);
    if (data.phaseId !== undefined) payload.phaseId = data.phaseId || undefined;
    if (data.religion !== undefined)
      payload.religion = toApiReligion(data.religion);
    if (data.governorate !== undefined)
      payload.governorate = governorateToApi(data.governorate);
    if (data.maritalStatus !== undefined)
      payload.maritalStatus = toApiMaritalStatus(data.maritalStatus);
    if (data.economicStatus !== undefined)
      payload.economicStatus = toApiEcoStatus(data.economicStatus);
    if (data.attendanceTypeId !== undefined)
      payload.attendanceTypeId = data.attendanceTypeId;
    if (data.subAttendanceTypeId !== undefined)
      payload.subAttendanceTypeId = data.subAttendanceTypeId;
    if (data.secondaryAttendance !== undefined)
      payload.secondaryAttendance = data.secondaryAttendance;
    if (data.transferUnit !== undefined)
      payload.transferUnit = data.transferUnit;
    if (data.transferDate !== undefined)
      payload.transferDate = data.transferDate;
    if (data.arrivalDate !== undefined) payload.arrivalDate = data.arrivalDate;
    if (data.qualification !== undefined)
      payload.qualification = data.qualification;
    if (data.weapon !== undefined)
      payload.weaponId = weaponMap[data.weapon] ?? undefined;
    if (data.specialization !== undefined)
      payload.specializationId =
        specializationMap[data.specialization] ?? undefined;
    return payload;
  };

  const addSoldier = async (
    data: Omit<Soldier, "id" | "createdAt">,
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      await registerSoldiersService.createSoldier({
        name: data.name,
        militaryNumber: data.militaryNumber,
        registryNumber: data.registryNumber,
        unitId: toOptionalNumber(data.unitId),
        phaseId: data.phaseId || undefined,
        weaponId: weaponMap[data.weapon] ?? undefined,
        specializationId: specializationMap[data.specialization] ?? undefined,
        religion: toApiReligion(data.religion),
        governorate: governorateToApi(data.governorate),
        maritalStatus: toApiMaritalStatus(data.maritalStatus),
        economicStatus: toApiEcoStatus(data.economicStatus),
        attendanceTypeId: data.attendanceTypeId,
        subUnitId: toOptionalNumber(data.subUnitId),
        barracksId: toOptionalNumber(data.barracksId),
        transferDate: data.transferDate || undefined,
        arrivalDate: data.arrivalDate || undefined,
      });
      await loadSoldiers();
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const updateSoldier = async (
    id: string,
    data: Partial<Omit<Soldier, "id">>,
  ): Promise<{ success: boolean; error?: string }> => {
    const transferUnitName = typeof data.transferUnit === "string"
      ? data.transferUnit
      : data.transferUnit?.name;
    if (transferUnitName?.trim()) {
      if (data.subUnitId === undefined) data.subUnitId = "";
      if (data.barracksId === undefined) data.barracksId = "";
    }
    try {
      await soldiersService.updateSoldier(id, toApiUpdatePayload(data));
      await loadSoldiers();
      return { success: true };
    } catch (err) {
      console.error("Failed to update soldier:", err);
      await loadSoldiers();
      return {
        success: false,
        error: err instanceof Error ? err.message : "فشل تحديث بيانات الجندي",
      };
    }
  };

  const deleteSoldier = async (id: string) => {
    try {
      await soldiersService.deleteSoldier(id);
    } catch (err) {
      console.error("Failed to delete soldier:", err);
    }
    await loadSoldiers();
  };

  const bulkUpdateSoldiers = async (
    ids: string[],
    data: Partial<Omit<Soldier, "id">>,
  ) => {
    try {
      const payload: BulkUpdateSoldiersPayload = {
        soldierIds: ids.map((id) => Number(id)),
      };
      if (data.attendanceTypeId !== undefined)
        payload.attendanceTypeId = data.attendanceTypeId;
      if (data.secondaryAttendance !== undefined)
        payload.secondaryAttendance = data.secondaryAttendance;
      if (data.unitId !== undefined)
        payload.unitId = toOptionalNumber(data.unitId);
      if (data.subUnitId !== undefined)
        payload.subUnitId = toOptionalNumber(data.subUnitId);
      if (data.barracksId !== undefined)
        payload.barracksId = toOptionalNumber(data.barracksId);
      if (data.transferUnit !== undefined)
        payload.transferUnit = data.transferUnit;
      await soldiersService.bulkUpdateSoldiers(payload);
    } catch (err) {
      console.error("Failed to bulk update soldiers:", err);
    }
    await loadSoldiers();
  };

  return (
    <SoldiersContext.Provider
      value={{
        soldiers,
        addSoldier,
        updateSoldier,
        deleteSoldier,
        bulkUpdateSoldiers,
        reloadSoldiers: loadSoldiers,
      }}
    >
      {children}
    </SoldiersContext.Provider>
  );
};

export const useSoldiers = () => {
  const ctx = useContext(SoldiersContext);
  if (!ctx) throw new Error("useSoldiers must be used within SoldiersProvider");
  return ctx;
};
