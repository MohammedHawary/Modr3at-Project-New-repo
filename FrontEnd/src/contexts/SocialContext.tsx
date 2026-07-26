import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import {
  socialService,
  type PaginatedMeta,
  type SocialRecordApi,
  type SocialStatsApi,
  type SocialStatusTypeApi,
} from "@/services/Social/SocialService";
import { soldiersService, type Soldier as ApiSoldier } from "@/services/Personnel/SoldiersService";
import { apiToGovernorate } from "@/components/personnel/personnel.utils";

export interface SocialStatusType {
  id: string;
  name: string;
  sortOrder: number;
}

export interface SocialRecord {
  id: string;
  soldierId: string;
  soldier?: {
    id: string;
    phaseId?: string;
    unitId?: string;
    name: string;
    militaryNumber: string;
    governorate?: string;
    religion?: "مسلم" | "مسيحى";
    unit?: {
      id: string;
      name: string;
    };
  } | null;
  statusTypeId: string;
  notes: string;
  date: string;
  createdBy?: string | null;
  createdAt: string;
}

export interface SocialStats {
  totalRecords: number;
  uniqueSoldiers: number;
  topStatusTypes: Array<{
    id: string;
    name: string;
    count: number;
  }>;
  repeatedSoldiersCount: number;
  repeatedSoldiers: Array<{
    soldierId: string;
    name: string;
    militaryNumber: string;
    unit?: {
      id: string;
      name: string;
    } | null;
    count: number;
    latestDate?: string | null;
  }>;
}

interface SocialContextType {
  statusTypes: SocialStatusType[];
  records: SocialRecord[];
  recordsMeta: PaginatedMeta | null;
  stats: SocialStats | null;
  loadStatusTypes: () => Promise<void>;
  loadRecords: (params?: {
    page?: number;
    limit?: number;
    phaseId?: string | number;
    unitId?: string | number;
    socialStatusTypeId?: string | number;
    search?: string;
    religion?: string;
    governorate?: string;
  }) => Promise<void>;
  loadStats: (params?: {
    phaseId?: string | number;
    unitId?: string | number;
  }) => Promise<void>;
  addStatusType: (name: string) => Promise<{ success: boolean; error?: string }>;
  updateStatusType: (id: string, name: string) => Promise<void>;
  deleteStatusType: (id: string) => Promise<void>;
  addRecord: (rec: Omit<SocialRecord, "id" | "createdAt">) => Promise<void>;
  updateRecord: (id: string, data: Partial<Omit<SocialRecord, "id" | "createdAt">>) => Promise<void>;
  deleteRecord: (id: string) => Promise<void>;
  reload: () => Promise<void>;
}

const SocialContext = createContext<SocialContextType | null>(null);

const dateOnly = (value: string) => value.split("T")[0] || value;

const apiReligionToUi = (value?: string | null): "مسلم" | "مسيحى" | undefined => {
  if (value === "CHRISTIAN" || value === "مسيحى") return "مسيحى";
  if (value === "MUSLIM" || value === "مسلم") return "مسلم";
  return undefined;
};

const apiSoldierToSocialSoldier = (soldier: ApiSoldier): NonNullable<SocialRecord["soldier"]> => ({
  id: String(soldier.id),
  phaseId: soldier.phaseId !== undefined && soldier.phaseId !== null ? String(soldier.phaseId) : undefined,
  unitId:
    soldier.unit?.id !== undefined && soldier.unit?.id !== null
      ? String(soldier.unit.id)
      : soldier.unitId !== undefined && soldier.unitId !== null
        ? String(soldier.unitId)
        : undefined,
  name: soldier.name,
  militaryNumber: soldier.militaryNumber,
  governorate: soldier.governorate ? apiToGovernorate(soldier.governorate) : undefined,
  religion: apiReligionToUi(soldier.religionAr || soldier.religion),
  unit: soldier.unit
    ? {
        id: String(soldier.unit.id),
        name: soldier.unit.name,
      }
    : undefined,
});

const toStatusType = (type: SocialStatusTypeApi): SocialStatusType => ({
  id: String(type.id),
  name: type.name,
  sortOrder: type.sortOrder,
});

const toRecord = (record: SocialRecordApi): SocialRecord => ({
  id: String(record.id),
  soldierId: String(record.soldierId),
  soldier: record.soldier
    ? {
        id: String(record.soldier.id),
        phaseId:
          record.soldier.phaseId !== undefined && record.soldier.phaseId !== null
            ? String(record.soldier.phaseId)
            : undefined,
        unitId:
          record.soldier.unitId !== undefined && record.soldier.unitId !== null
            ? String(record.soldier.unitId)
            : undefined,
        name: record.soldier.name,
        militaryNumber: record.soldier.militaryNumber,
        governorate: record.soldier.governorate
          ? apiToGovernorate(record.soldier.governorate)
          : undefined,
        religion: apiReligionToUi(record.soldier.religion),
        unit: record.soldier.unit
          ? {
              id: String(record.soldier.unit.id),
              name: record.soldier.unit.name,
            }
          : undefined,
      }
    : null,
  statusTypeId: String(record.socialStatusTypeId),
  notes: record.notes || "",
  date: dateOnly(record.date),
  createdBy: record.createdBy,
  createdAt: record.createdAt,
});

const toStats = (stats: SocialStatsApi): SocialStats => ({
  totalRecords: stats.totalRecords,
  uniqueSoldiers: stats.uniqueSoldiers,
  topStatusTypes: stats.topStatusTypes.map((item) => ({
    id: String(item.id),
    name: item.name,
    count: item.count,
  })),
  repeatedSoldiersCount: stats.repeatedSoldiersCount,
  repeatedSoldiers: stats.repeatedSoldiers.map((item) => ({
    soldierId: String(item.soldierId),
    name: item.name,
    militaryNumber: item.militaryNumber,
    unit: item.unit
      ? {
          id: String(item.unit.id),
          name: item.unit.name,
        }
      : null,
    count: item.count,
    latestDate: item.latestDate ? dateOnly(item.latestDate) : null,
  })),
});

const hydrateMissingSoldiers = async (records: SocialRecord[]): Promise<SocialRecord[]> => {
  const missingIds = Array.from(
    new Set(records.filter((record) => !record.soldier).map((record) => record.soldierId)),
  );

  if (missingIds.length === 0) return records;

  const entries = await Promise.all(
    missingIds.map(async (id) => {
      try {
        const soldier = await soldiersService.getSoldierById(id);
        return [id, apiSoldierToSocialSoldier(soldier)] as const;
      } catch {
        return [id, null] as const;
      }
    }),
  );
  const soldiersById = new Map(entries);

  return records.map((record) => ({
    ...record,
    soldier: record.soldier || soldiersById.get(record.soldierId) || null,
  }));
};

export const SocialProvider = ({ children, autoLoad = true }: { children: ReactNode; autoLoad?: boolean }) => {
  const [statusTypes, setStatusTypes] = useState<SocialStatusType[]>([]);
  const [records, setRecords] = useState<SocialRecord[]>([]);
  const [recordsMeta, setRecordsMeta] = useState<PaginatedMeta | null>(null);
  const [stats, setStats] = useState<SocialStats | null>(null);

  const loadTypes = useCallback(async () => {
    const data = await socialService.getStatusTypes();
    setStatusTypes(data.map(toStatusType));
  }, []);

  const loadRecords = useCallback(async (params?: {
    page?: number;
    limit?: number;
    phaseId?: string | number;
    unitId?: string | number;
    socialStatusTypeId?: string | number;
    search?: string;
    religion?: string;
    governorate?: string;
  }) => {
    const response = await socialService.getRecords(params);
    setRecords(await hydrateMissingSoldiers(response.data.map(toRecord)));
    setRecordsMeta(response.meta);
  }, []);

  const loadStats = useCallback(async (params?: {
    phaseId?: string | number;
    unitId?: string | number;
  }) => {
    setStats(toStats(await socialService.getStats(params)));
  }, []);

  const reload = useCallback(async () => { await Promise.all([loadTypes(), loadRecords({ page: 1, limit: 10 })]); }, [loadTypes, loadRecords]);

  useEffect(() => {
    if (autoLoad) reload();
  }, [autoLoad, reload]);

  const addStatusType = async (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return { success: false, error: "الاسم مطلوب" };
    if (statusTypes.some(t => t.name === trimmed)) return { success: false, error: "هذه الحالة موجودة بالفعل" };
    try {
      await socialService.createStatusType({ name: trimmed, sortOrder: statusTypes.length });
      await loadTypes();
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "فشل إضافة نوع الحالة",
      };
    }
  };

  const updateStatusType = async (id: string, name: string) => {
    await socialService.updateStatusType(id, { name: name.trim() });
    await loadTypes();
  };

  const deleteStatusType = async (id: string) => {
    await socialService.deleteStatusType(id);
    await reload();
  };

  const addRecord = async (rec: Omit<SocialRecord, "id" | "createdAt">) => {
    const created = toRecord(await socialService.createRecord({
      soldierId: Number(rec.soldierId),
      socialStatusTypeId: Number(rec.statusTypeId),
      notes: rec.notes || "",
      date: rec.date,
      createdBy: rec.createdBy || null,
    }));
    const [hydrated] = await hydrateMissingSoldiers([created]);
    setRecords((current) => [hydrated, ...current]);
  };

  const updateRecord = async (id: string, data: Partial<Omit<SocialRecord, "id" | "createdAt">>) => {
    const updated = toRecord(await socialService.updateRecord(id, {
      socialStatusTypeId: data.statusTypeId !== undefined ? Number(data.statusTypeId) : undefined,
      notes: data.notes,
      date: data.date,
      createdBy: data.createdBy,
    }));
    const [hydrated] = await hydrateMissingSoldiers([updated]);
    setRecords((current) =>
      current.map((record) => (record.id === id ? hydrated : record)),
    );
  };

  const deleteRecord = async (id: string) => {
    await socialService.deleteRecord(id);
    setRecords((current) => current.filter((record) => record.id !== id));
  };

  return (
    <SocialContext.Provider value={{ statusTypes, records, recordsMeta, stats, loadStatusTypes: loadTypes, loadRecords, loadStats, addStatusType, updateStatusType, deleteStatusType, addRecord, updateRecord, deleteRecord, reload }}>
      {children}
    </SocialContext.Provider>
  );
};

export const useSocial = () => {
  const ctx = useContext(SocialContext);
  if (!ctx) throw new Error("useSocial must be used within SocialProvider");
  return ctx;
};
