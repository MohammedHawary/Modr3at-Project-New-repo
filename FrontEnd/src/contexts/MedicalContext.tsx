import { createContext, useContext, useState, useEffect, useMemo, ReactNode, useCallback, useRef } from "react";
import { useSoldiers } from "@/contexts/SoldiersContext";
import { BloodDonationMedicalService } from "@/services/Medical/BloodDonationMedicalService";
import { DismissalRecordsService, type GetDismissalRecordsParams } from "@/services/Medical/DismissalRecordsService";
import { MedicalVisitsService, type GetMedicalVisitsParams } from "@/services/Medical/MedicalVisitsService";
import { SerumMedicalService } from "@/services/Medical/SerumMedicalService";
import { SerumTypesService } from "@/services/Medical/SerumTypesService";
import type { SerumType as SerumTypeAPI } from "@/services/Medical/SerumTypesService";

export type ClinicType = "داخلية" | "خارجية" | "طوارئ" | "لجنة عليا";

export interface MedicalVisit {
  id: string;
  soldierId: string;
  clinic: ClinicType;
  date: string;
  diagnosis: string;
  treatment: string;
  hospital?: string;
  procedure?: string;
  medicalStatus?: string;
  notes?: string;
  externalNotes?: string;
  emergencyNotes?: string;
  committeeNotes?: string;
  resultProcedure?: string;
  resultTreatment?: string;
  resultMedicalStatus?: string;
  resultNotes?: string;
  referredTo?: ClinicType;
  referralDate?: string;
  createdAt: string;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

const emptyMeta: PaginationMeta = {
  total: 0,
  page: 1,
  limit: 10,
  totalPages: 1,
  hasPreviousPage: false,
  hasNextPage: false,
};

export type DismissalStatus = string;

export interface DismissalRecord {
  id: string;
  soldierId: string;
  scheduledDate: string;
  result?: DismissalStatus;
  resultDate?: string;
  reason: string;
  notes?: string;
  createdAt: string;
}

export interface SerumRecord {
  id: string;
  serumType: string;
  date: string;
  soldierIds: string[];
  notes?: string;
  createdAt: string;
}

export interface BloodDonationRecord {
  id: string;
  date: string;
  soldierIds: string[];
  notes?: string;
  createdAt: string;
}

interface MedicalContextType {
  visits: MedicalVisit[];
  visitsMeta: PaginationMeta;
  phaseVisits: MedicalVisit[];
  loadVisits: (params?: GetMedicalVisitsParams) => Promise<void>;
  addVisit: (data: Omit<MedicalVisit, "id" | "createdAt">) => void;
  updateVisit: (id: string, data: Partial<Omit<MedicalVisit, "id">>) => void;
  deleteVisit: (id: string) => void;
  dismissals: DismissalRecord[];
  dismissalsMeta: PaginationMeta;
  phaseDismissals: DismissalRecord[];
  loadDismissals: (params?: GetDismissalRecordsParams) => Promise<void>;
  addDismissal: (data: Omit<DismissalRecord, "id" | "createdAt">) => void;
  updateDismissal: (id: string, data: Partial<Omit<DismissalRecord, "id">>) => void;
  deleteDismissal: (id: string) => void;
  serumRecords: SerumRecord[];
  phaseSerumRecords: SerumRecord[];
  loadSerums: () => Promise<void>;
  addSerumRecord: (data: Omit<SerumRecord, "id" | "createdAt">) => void;
  updateSerumRecord: (id: string, data: Partial<Omit<SerumRecord, "id">>) => void;
  deleteSerumRecord: (id: string) => void;
  bloodDonations: BloodDonationRecord[];
  phaseBloodDonations: BloodDonationRecord[];
  loadBlood: () => Promise<void>;
  addBloodDonation: (data: Omit<BloodDonationRecord, "id" | "createdAt">) => void;
  deleteBloodDonation: (id: string) => void;
  serumTypes: SerumTypeAPI[];
  addSerumType: (name: string) => Promise<void>;
  deleteSerumType: (id: number) => Promise<void>;
  loadSerumTypes: () => Promise<void>;
}

const MedicalContext = createContext<MedicalContextType | null>(null);

export const MedicalProvider = ({ children, autoLoad = true }: { children: ReactNode; autoLoad?: boolean }) => {
  const [visits, setVisits] = useState<MedicalVisit[]>([]);
  const [visitsMeta, setVisitsMeta] = useState<PaginationMeta>(emptyMeta);
  const [dismissals, setDismissals] = useState<DismissalRecord[]>([]);
  const [dismissalsMeta, setDismissalsMeta] = useState<PaginationMeta>(emptyMeta);
  const [serumRecords, setSerumRecords] = useState<SerumRecord[]>([]);
  const [bloodDonations, setBloodDonations] = useState<BloodDonationRecord[]>([]);
  const [serumTypes, setSerumTypes] = useState<SerumTypeAPI[]>([]);

  const { soldiers } = useSoldiers();
  const lastVisitParamsRef = useRef<GetMedicalVisitsParams | undefined>();
  const lastDismissalParamsRef = useRef<GetDismissalRecordsParams | undefined>();
  const soldierIdList = useMemo(() => soldiers.map((s) => s.id), [soldiers]);
  const soldierIds = useMemo(() => new Set(soldierIdList), [soldierIdList]);
  const phaseVisits = useMemo(() => soldierIdList.length > 0 ? visits.filter((v) => soldierIds.has(v.soldierId)) : visits, [soldierIdList.length, visits, soldierIds]);
  const phaseDismissals = useMemo(() => soldierIdList.length > 0 ? dismissals.filter((d) => soldierIds.has(d.soldierId)) : dismissals, [dismissals, soldierIdList.length, soldierIds]);
  const phaseSerumRecords = useMemo(() => serumRecords.filter((s) => s.soldierIds.some((id) => soldierIds.has(id))), [serumRecords, soldierIds]);
  const phaseBloodDonations = useMemo(() => bloodDonations.filter((b) => b.soldierIds.some((id) => soldierIds.has(id))), [bloodDonations, soldierIds]);

  const mapSerumRecord = useCallback((record: { id: number; serumType?: string; date: string; soldierIds: number[]; notes?: string; createdAt: string; }): SerumRecord => ({
    id: String(record.id),
    serumType: record.serumType || "",
    date: record.date,
    soldierIds: record.soldierIds.map((id) => String(id)),
    notes: record.notes || undefined,
    createdAt: record.createdAt,
  }), []);

  const mapBloodDonationRecord = useCallback((record: { id: number; date: string; soldierIds: number[]; notes?: string; createdAt: string; }): BloodDonationRecord => ({
    id: String(record.id),
    date: record.date,
    soldierIds: record.soldierIds.map((id) => String(id)),
    notes: record.notes || undefined,
    createdAt: record.createdAt,
  }), []);

  const loadVisits = useCallback(async (params?: GetMedicalVisitsParams) => {
    lastVisitParamsRef.current = params || lastVisitParamsRef.current;

    try {
      if (params) {
        const response = await MedicalVisitsService.getAll({ limit: 10, ...params });
        setVisits(response.data as MedicalVisit[]);
        setVisitsMeta(response.meta);
        return;
      }

      const response = await MedicalVisitsService.getAll({ page: 1, limit: 10 });
      setVisits(response.data.filter((visit) => soldierIds.size === 0 || soldierIds.has(visit.soldierId)) as MedicalVisit[]);
      setVisitsMeta(response.meta);
    } catch {
      setVisits([]);
      setVisitsMeta(emptyMeta);
    }
  }, [soldierIds]);

  const loadDismissals = useCallback(async (params?: GetDismissalRecordsParams) => {
    lastDismissalParamsRef.current = params || lastDismissalParamsRef.current;

    try {
      if (params) {
        const response = await DismissalRecordsService.getAll({ limit: 10, ...params });
        setDismissals(response.data as DismissalRecord[]);
        setDismissalsMeta(response.meta);
        return;
      }

      const response = await DismissalRecordsService.getAll({ page: 1, limit: 10 });
      setDismissals(response.data.filter((record) => soldierIds.size === 0 || soldierIds.has(record.soldierId)) as DismissalRecord[]);
      setDismissalsMeta(response.meta);
    } catch {
      setDismissals([]);
      setDismissalsMeta(emptyMeta);
    }
  }, [soldierIds]);

  const loadSerums = useCallback(async () => {
    try {
      const firstPage = await SerumMedicalService.getAll(1, 100);
      const allRecords = [...firstPage.data];

      for (let page = 2; page <= firstPage.meta.totalPages; page += 1) {
        const response = await SerumMedicalService.getAll(page, 100);
        allRecords.push(...response.data);
      }

      setSerumRecords(allRecords.map(mapSerumRecord));
    } catch {
      setSerumRecords([]);
    }
  }, [mapSerumRecord]);

  const loadBlood = useCallback(async () => {
    try {
      const firstPage = await BloodDonationMedicalService.getAll(1, 100);
      const allRecords = [...firstPage.data];

      for (let page = 2; page <= firstPage.meta.totalPages; page += 1) {
        const response = await BloodDonationMedicalService.getAll(page, 100);
        allRecords.push(...response.data);
      }

      setBloodDonations(allRecords.map(mapBloodDonationRecord));
    } catch {
      setBloodDonations([]);
    }
  }, [mapBloodDonationRecord]);

  const loadSerumTypes = useCallback(async () => {
    try {
      const data = await SerumTypesService.getAll();
      setSerumTypes(data);
    } catch {
      setSerumTypes([]);
    }
  }, []);

  const addSerumType = async (name: string) => {
    await SerumTypesService.create({ name });
    await loadSerumTypes();
  };

  const deleteSerumType = async (id: number) => {
    await SerumTypesService.delete(id);
    await loadSerumTypes();
  };

  useEffect(() => {
    if (!autoLoad) {
      return;
    }

    void loadVisits();
    void loadDismissals();
    void loadSerums();
    void loadBlood();
    void loadSerumTypes();
  }, [autoLoad, loadVisits, loadDismissals, loadSerums, loadBlood, loadSerumTypes]);

  const addVisit = async (data: Omit<MedicalVisit, "id" | "createdAt">) => {
    await MedicalVisitsService.create(data);
    await loadVisits(lastVisitParamsRef.current);
  };
  const updateVisit = async (id: string, data: Partial<Omit<MedicalVisit, "id">>) => {
    await MedicalVisitsService.update(id, data);
    await loadVisits(lastVisitParamsRef.current);
  };
  const deleteVisit = async (id: string) => {
    await MedicalVisitsService.delete(id);
    await loadVisits(lastVisitParamsRef.current);
  };

  const addDismissal = async (data: Omit<DismissalRecord, "id" | "createdAt">) => {
    await DismissalRecordsService.create(data);
    await loadDismissals(lastDismissalParamsRef.current);
  };
  const updateDismissal = async (id: string, data: Partial<Omit<DismissalRecord, "id">>) => {
    await DismissalRecordsService.update(id, data as Record<string, unknown>);
    await loadDismissals(lastDismissalParamsRef.current);
  };
  const deleteDismissal = async (id: string) => {
    await DismissalRecordsService.delete(id);
    await loadDismissals(lastDismissalParamsRef.current);
  };

  const addSerumRecord = async (data: Omit<SerumRecord, "id" | "createdAt">) => {
    await SerumMedicalService.create({
      serumType: data.serumType,
      date: data.date,
      soldierIds: data.soldierIds.map((id) => Number(id)),
      notes: data.notes,
    });
    await loadSerums();
  };
  const updateSerumRecord = async (id: string, data: Partial<Omit<SerumRecord, "id">>) => {
    await SerumMedicalService.update(Number(id), {
      serumType: data.serumType,
      date: data.date,
      soldierIds: data.soldierIds?.map((soldierId) => Number(soldierId)),
      notes: data.notes,
    });
    await loadSerums();
  };
  const deleteSerumRecord = async (id: string) => {
    await SerumMedicalService.delete(Number(id));
    await loadSerums();
  };

  const addBloodDonation = async (data: Omit<BloodDonationRecord, "id" | "createdAt">) => {
    await BloodDonationMedicalService.create({
      date: data.date,
      soldierIds: data.soldierIds.map((id) => Number(id)),
      notes: data.notes,
    });
    await loadBlood();
  };
  const deleteBloodDonation = async (id: string) => {
    await BloodDonationMedicalService.delete(Number(id));
    await loadBlood();
  };

  return (
    <MedicalContext.Provider value={{
      visits, visitsMeta, phaseVisits, addVisit, updateVisit, deleteVisit,
      loadVisits,
      dismissals, dismissalsMeta, phaseDismissals, addDismissal, updateDismissal, deleteDismissal,
      loadDismissals,
      serumRecords, phaseSerumRecords, addSerumRecord, updateSerumRecord, deleteSerumRecord,
      loadSerums,
      bloodDonations, phaseBloodDonations, addBloodDonation, deleteBloodDonation,
      loadBlood,
      serumTypes, addSerumType, deleteSerumType, loadSerumTypes,
    }}>
      {children}
    </MedicalContext.Provider>
  );
};

export const useMedical = () => {
  const ctx = useContext(MedicalContext);
  if (!ctx) throw new Error("useMedical must be used within MedicalProvider");
  return ctx;
};
