import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useSoldiers } from "@/contexts/SoldiersContext";
import {
  unitsPunishmentService,
  type PunishmentRecord as ApiPunishmentRecord,
  type PunishmentType as ApiPunishmentType,
} from "@/services/Units/UnitsPunishmentService";

export interface PunishmentType {
  id: string;
  name: string;
  sortOrder: number;
  createdAt?: string;
}

export interface PunishmentRecord {
  id: string;
  soldierId: string;
  soldierName: string;
  militaryNumber: string;
  punishmentTypeId: string;
  punishmentType: string;
  reason: string;
  notes?: string;
  date: string;
  createdAt: string;
}

interface PunishmentsContextType {
  punishmentTypes: PunishmentType[];
  punishmentRecords: PunishmentRecord[];
  phasePunishmentRecords: PunishmentRecord[];
  reloadPunishmentTypes: () => Promise<void>;
  reloadPunishmentRecords: () => Promise<void>;
  addPunishmentType: (name: string) => Promise<void>;
  updatePunishmentType: (id: string, name: string) => Promise<void>;
  deletePunishmentType: (id: string) => Promise<void>;
  addPunishmentRecord: (record: {
    soldierId: string;
    punishmentTypeId: string;
    reason: string;
    notes?: string;
    date: string;
  }) => Promise<void>;
  updatePunishmentRecord: (
    id: string,
    data: Partial<{
      punishmentTypeId: string;
      reason: string;
      notes?: string;
      date: string;
    }>,
  ) => Promise<void>;
  deletePunishmentRecord: (id: string) => Promise<void>;
}

const PunishmentsContext = createContext<PunishmentsContextType | null>(null);

const mapType = (type: ApiPunishmentType): PunishmentType => ({
  id: String(type.id),
  name: type.name,
  sortOrder: type.sortOrder,
  createdAt: type.createdAt,
});

const mapRecord = (record: ApiPunishmentRecord): PunishmentRecord => ({
  id: String(record.id),
  soldierId: String(record.soldierId),
  soldierName: record.soldierName,
  militaryNumber: record.militaryNumber,
  punishmentTypeId: String(record.punishmentTypeId),
  punishmentType: record.punishmentTypeName,
  reason: record.reason,
  notes: record.notes ?? undefined,
  date: typeof record.date === "string" ? record.date.split("T")[0] : "",
  createdAt: record.createdAt,
});

export const PunishmentsProvider = ({ children, autoLoad = true }: { children: ReactNode; autoLoad?: boolean }) => {
  const [punishmentTypes, setPunishmentTypes] = useState<PunishmentType[]>([]);
  const [punishmentRecords, setPunishmentRecords] = useState<PunishmentRecord[]>(
    [],
  );

  const { soldiers } = useSoldiers();
  const soldierIdList = useMemo(() => soldiers.map((s) => String(s.id)), [soldiers]);
  const soldierIds = useMemo(() => new Set(soldierIdList), [soldierIdList]);

  const phasePunishmentRecords = useMemo(
    () => punishmentRecords.filter((record) => soldierIds.has(record.soldierId)),
    [punishmentRecords, soldierIds],
  );

  const loadTypes = useCallback(async () => {
    try {
      const response = await unitsPunishmentService.getPunishmentTypes({
        limit: 10000,
        page: 1,
      });
      setPunishmentTypes(response.data.map(mapType));
    } catch (error) {
      console.error("Failed to load punishment types:", error);
      setPunishmentTypes([]);
    }
  }, []);

  const loadRecords = useCallback(async () => {
    try {
      const response = await unitsPunishmentService.getPunishmentRecords({
        limit: 10000,
        page: 1,
      });
      setPunishmentRecords(response.data.map(mapRecord));
    } catch (error) {
      console.error("Failed to load punishment records:", error);
      setPunishmentRecords([]);
    }
  }, []);

  useEffect(() => {
    if (!autoLoad) {
      return;
    }

    void loadTypes();
    void loadRecords();
  }, [autoLoad, loadTypes, loadRecords]);

  const addPunishmentType = async (name: string) => {
    await unitsPunishmentService.createPunishmentType({
      name,
      sortOrder: punishmentTypes.length,
    });
    await loadTypes();
  };

  const updatePunishmentType = async (id: string, name: string) => {
    await unitsPunishmentService.updatePunishmentType(Number(id), { name });
    await loadTypes();
  };

  const deletePunishmentType = async (id: string) => {
    await unitsPunishmentService.deletePunishmentType(Number(id));
    await loadTypes();
  };

  const addPunishmentRecord = async (record: {
    soldierId: string;
    punishmentTypeId: string;
    reason: string;
    notes?: string;
    date: string;
  }) => {
    await unitsPunishmentService.createPunishmentRecord({
      soldierId: Number(record.soldierId),
      punishmentTypeId: Number(record.punishmentTypeId),
      reason: record.reason,
      notes: record.notes,
      date: record.date,
    });
    await loadRecords();
  };

  const updatePunishmentRecord = async (
    id: string,
    data: Partial<{
      punishmentTypeId: string;
      reason: string;
      notes?: string;
      date: string;
    }>,
  ) => {
    await unitsPunishmentService.updatePunishmentRecord(Number(id), {
      punishmentTypeId:
        data.punishmentTypeId !== undefined
          ? Number(data.punishmentTypeId)
          : undefined,
      reason: data.reason,
      notes: data.notes,
      date: data.date,
    });
    await loadRecords();
  };

  const deletePunishmentRecord = async (id: string) => {
    await unitsPunishmentService.deletePunishmentRecord(Number(id));
    await loadRecords();
  };

  return (
    <PunishmentsContext.Provider
      value={{
        punishmentTypes,
        punishmentRecords,
        phasePunishmentRecords,
        reloadPunishmentTypes: loadTypes,
        reloadPunishmentRecords: loadRecords,
        addPunishmentType,
        updatePunishmentType,
        deletePunishmentType,
        addPunishmentRecord,
        updatePunishmentRecord,
        deletePunishmentRecord,
      }}
    >
      {children}
    </PunishmentsContext.Provider>
  );
};

export const usePunishments = () => {
  const ctx = useContext(PunishmentsContext);
  if (!ctx) throw new Error("usePunishments must be used within PunishmentsProvider");
  return ctx;
};
