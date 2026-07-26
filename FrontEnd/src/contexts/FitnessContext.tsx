import { createContext, useContext, useState, useEffect, useMemo, ReactNode, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useSoldiers } from "@/contexts/SoldiersContext";
import { fitnessSoldersService, UpdateFitnessTestPayload } from "@/services/Fitness/FitnessSoldersService";

export interface FitnessTest {
  id: string;
  createdAt?: string;
  soldierId: string;
  soldier?: {
    id: string | number;
    name: string;
    militaryNumber: string;
  };
  date: string;
  pushUps: number;
  pushUpsPercent?: number;
  sitUps: number;
  sitUpsPercent?: number;
  pullUps: number;
  pullUpsPercent?: number;
  modifiedPushUps: number;
  modifiedPushUpsPercent?: number;
  runTimeSeconds: number;
  runPercent?: number;
  overallPercent?: number;
  notes?: string;
}

interface FitnessContextType {
  tests: FitnessTest[];
  phaseTests: FitnessTest[];
  loading: boolean;
  error: string | null;
  loadFitnessTests: (soldierId?: string | number) => Promise<void>;
  addTest: (test: Omit<FitnessTest, "id" | "createdAt">) => Promise<void>;
  updateTest: (id: string, data: Partial<FitnessTest>) => Promise<void>;
  deleteTest: (id: string) => Promise<void>;
  getTestsBySoldier: (soldierId: string | number) => FitnessTest[];
}

const FitnessContext = createContext<FitnessContextType | null>(null);

export const FitnessProvider = ({ children, autoLoad = true }: { children: ReactNode; autoLoad?: boolean }) => {
  const [tests, setTests] = useState<FitnessTest[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { isFitness, isLeader, isLeader2, authLoading } = useAuth();
  const shouldLoad = isFitness || isLeader || isLeader2;

  const { soldiers } = useSoldiers();
  const soldierIdList = useMemo(() => soldiers.map((s) => String(s.id)), [soldiers]);
  const soldierIds = useMemo(() => new Set(soldierIdList), [soldierIdList]);
  const phaseTests = useMemo(() => tests.filter((t) => soldierIds.has(String(t.soldierId))), [tests, soldierIds]);

  const load = useCallback(async (soldierId?: string | number) => {
    if (!soldierId && soldierIdList.length === 0) {
      setTests([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fitnessSoldersService.getFitnessTests({ soldierId });
      const all: FitnessTest[] = res.data.map((t) => ({
        id: String(t.id),
        createdAt: t.createdAt,
        soldierId: String(t.soldierId),
        soldier: t.soldier
          ? {
              id: t.soldier.id,
              name: t.soldier.name,
              militaryNumber: t.soldier.militaryNumber,
            }
          : undefined,
        date: t.date,
        pushUps: t.pushUps,
        pushUpsPercent: t.pushUpsPercent ?? undefined,
        sitUps: t.sitUps,
        sitUpsPercent: t.sitUpsPercent ?? undefined,
        pullUps: t.pullUps,
        pullUpsPercent: t.pullUpsPercent ?? undefined,
        modifiedPushUps: t.modifiedPushUps,
        modifiedPushUpsPercent: t.modifiedPushUpsPercent ?? undefined,
        runTimeSeconds: t.runTimeSeconds,
        runPercent: t.runPercent ?? undefined,
        overallPercent: t.overallPercent ?? undefined,
        notes: t.notes ?? undefined,
      }));

      setTests(all);
    } catch (err) {
      console.error("Failed to load fitness tests:", err);
      setError(err instanceof Error ? err.message : "فشل تحميل اختبارات اللياقة");
    } finally {
      setLoading(false);
    }
  }, [soldierIdList]);

  useEffect(() => {
    if (authLoading) return;

    if (autoLoad && shouldLoad) {
      load();
    } else {
      setTests([]);
      setLoading(false);
    }
  }, [authLoading, autoLoad, load, shouldLoad]);

  const addTest = async (data: Omit<FitnessTest, "id" | "createdAt">) => {
    await fitnessSoldersService.createFitnessTest({
      soldierId: Number(data.soldierId),
      date: data.date,
      pushUps: data.pushUps,
      pushUpsPercent: data.pushUpsPercent ?? 0,
      sitUps: data.sitUps,
      sitUpsPercent: data.sitUpsPercent ?? 0,
      pullUps: data.pullUps,
      pullUpsPercent: data.pullUpsPercent ?? 0,
      modifiedPushUps: data.modifiedPushUps,
      modifiedPushUpsPercent: data.modifiedPushUpsPercent ?? 0,
      runTimeSeconds: data.runTimeSeconds,
      runPercent: data.runPercent,
      overallPercent: data.overallPercent ?? 0,
      notes: data.notes ?? "",
    });
    await load();
  };

  const updateTest = async (id: string, data: Partial<FitnessTest>) => {
    const payload: UpdateFitnessTestPayload = {};
    if (data.pushUps !== undefined) payload.pushUps = data.pushUps;
    if (data.sitUps !== undefined) payload.sitUps = data.sitUps;
    if (data.pullUps !== undefined) payload.pullUps = data.pullUps;
    if (data.modifiedPushUps !== undefined) payload.modifiedPushUps = data.modifiedPushUps;
    if (data.runTimeSeconds !== undefined) payload.runTimeSeconds = data.runTimeSeconds;
    if (data.overallPercent !== undefined) payload.overallPercent = data.overallPercent;
    if (data.notes !== undefined) payload.notes = data.notes;
    await fitnessSoldersService.updateFitnessTest(Number(id), payload);
    await load();
  };

  const deleteTest = async (id: string) => {
    await fitnessSoldersService.deleteFitnessTest(Number(id));
    await load();
  };

  const testsBySoldierMap = useMemo(() => {
    const map = new Map<string, FitnessTest[]>();

    for (const test of tests) {
      const key = String(test.soldierId);
      const existing = map.get(key);
      if (existing) {
        existing.push(test);
      } else {
        map.set(key, [test]);
      }
    }

    for (const soldierTests of map.values()) {
      soldierTests.sort((a, b) => {
        const dateCmp = new Date(b.date).getTime() - new Date(a.date).getTime();
        if (dateCmp !== 0) return dateCmp;
        const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        const createdCmp = bTime - aTime;
        if (createdCmp !== 0) return createdCmp;
        return Number(b.id) - Number(a.id);
      });
    }

    return map;
  }, [tests]);

  const getTestsBySoldier = useCallback((soldierId: string | number) => {
    return testsBySoldierMap.get(String(soldierId)) ?? [];
  }, [testsBySoldierMap]);

  return (
    <FitnessContext.Provider value={{ tests, phaseTests, loading, error, loadFitnessTests: load, addTest, updateTest, deleteTest, getTestsBySoldier }}>
      {children}
    </FitnessContext.Provider>
  );
};

export const useFitness = () => {
  const ctx = useContext(FitnessContext);
  if (!ctx) throw new Error("useFitness must be used within FitnessProvider");
  return ctx;
};
