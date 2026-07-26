import { createContext, useContext, useState, useEffect, useMemo, ReactNode, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useSoldiers } from "@/contexts/SoldiersContext";
import { chunkSupabaseInFilterValues, isUuid } from "@/lib/supabaseFilters";

export interface ShootingType {
  id: string;
  name: string;
  isTrainingAuthority: boolean;
  maxScore: number;
  scoreRanges: { from: number; to: number; label: string }[];
  sortOrder: number;
}

export interface ShootingTest {
  id: string;
  soldierId: string;
  shootingTypeId: string;
  score: number;
  date: string;
  notes: string;
}

// Training authority grading (4 shots)
export const TRAINING_AUTHORITY_GRADES: { min: number; max: number; label: string }[] = [
  { min: 4, max: 4, label: "ممتاز" },
  { min: 3, max: 3, label: "جيد جداً" },
  { min: 2, max: 2, label: "جيد" },
  { min: 1, max: 1, label: "مقبول" },
  { min: 0, max: 0, label: "ضعيف" },
];

export const getGrade = (score: number, type: ShootingType): string => {
  if (type.isTrainingAuthority) {
    const g = TRAINING_AUTHORITY_GRADES.find(g => score >= g.min && score <= g.max);
    return g?.label || "ضعيف";
  }
  const r = type.scoreRanges.find(r => score >= r.from && score <= r.to);
  return r?.label || "—";
};

interface ShootingContextType {
  types: ShootingType[];
  tests: ShootingTest[];
  phaseTests: ShootingTest[];
  addType: (t: Omit<ShootingType, "id">) => Promise<void>;
  updateType: (id: string, t: Partial<ShootingType>) => Promise<void>;
  deleteType: (id: string) => Promise<void>;
  addTest: (t: Omit<ShootingTest, "id">) => Promise<void>;
  deleteTest: (id: string) => Promise<void>;
  getTestsBySoldier: (soldierId: string) => ShootingTest[];
}

const ShootingContext = createContext<ShootingContextType | null>(null);

export const ShootingProvider = ({ children, autoLoad = true }: { children: ReactNode; autoLoad?: boolean }) => {
  const [types, setTypes] = useState<ShootingType[]>([]);
  const [tests, setTests] = useState<ShootingTest[]>([]);

  const { soldiers } = useSoldiers();
  const soldierIdList = useMemo(() => soldiers.map((s) => s.id), [soldiers]);
  const soldierIds = useMemo(() => new Set(soldierIdList), [soldierIdList]);
  const phaseTests = useMemo(() => tests.filter((t) => soldierIds.has(t.soldierId)), [tests, soldierIds]);

  const loadTypes = useCallback(async () => {
    const { data } = await supabase.from("shooting_types").select("*").order("sort_order");
    if (data) setTypes(data.map((t: any) => ({
      id: t.id, name: t.name, isTrainingAuthority: t.is_training_authority,
      maxScore: t.max_score, scoreRanges: (t.score_ranges || []) as any, sortOrder: t.sort_order,
    })));
  }, []);

  const loadTests = useCallback(async () => {
    const supabaseSoldierIds = soldierIdList.filter(isUuid);
    if (supabaseSoldierIds.length === 0) {
      setTests([]);
      return;
    }

    const responses = await Promise.all(
      chunkSupabaseInFilterValues(supabaseSoldierIds).map((ids) =>
        supabase.from("shooting_tests").select("*").in("soldier_id", ids),
      ),
    );
    const data = responses.flatMap((response) => response.data || []);
    if (data) setTests(data.map((t: any) => ({
      id: t.id, soldierId: t.soldier_id, shootingTypeId: t.shooting_type_id,
      score: t.score, date: t.date, notes: t.notes || "",
    })));
  }, [soldierIdList]);

  useEffect(() => {
    if (!autoLoad) {
      setTypes([]);
      setTests([]);
      return;
    }
    loadTypes();
    loadTests();
  }, [autoLoad, loadTypes, loadTests]);

  const addType = async (t: Omit<ShootingType, "id">) => {
    await supabase.from("shooting_types").insert({
      name: t.name, is_training_authority: t.isTrainingAuthority,
      max_score: t.maxScore, score_ranges: t.scoreRanges as any, sort_order: t.sortOrder,
    });
    await loadTypes();
  };

  const updateType = async (id: string, t: Partial<ShootingType>) => {
    const update: Record<string, unknown> = {};
    if (t.name !== undefined) update.name = t.name;
    if (t.isTrainingAuthority !== undefined) update.is_training_authority = t.isTrainingAuthority;
    if (t.maxScore !== undefined) update.max_score = t.maxScore;
    if (t.scoreRanges !== undefined) update.score_ranges = t.scoreRanges;
    if (t.sortOrder !== undefined) update.sort_order = t.sortOrder;
    await supabase.from("shooting_types").update(update as any).eq("id", id);
    await loadTypes();
  };

  const deleteType = async (id: string) => {
    await supabase.from("shooting_types").delete().eq("id", id);
    await loadTypes();
  };

  const addTest = async (t: Omit<ShootingTest, "id">) => {
    await supabase.from("shooting_tests").insert({
      soldier_id: t.soldierId, shooting_type_id: t.shootingTypeId,
      score: t.score, date: t.date, notes: t.notes,
    });
    await loadTests();
  };

  const deleteTest = async (id: string) => {
    await supabase.from("shooting_tests").delete().eq("id", id);
    await loadTests();
  };

  const getTestsBySoldier = (soldierId: string) =>
    tests.filter(t => t.soldierId === soldierId).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return (
    <ShootingContext.Provider value={{ types, tests, phaseTests, addType, updateType, deleteType, addTest, deleteTest, getTestsBySoldier }}>
      {children}
    </ShootingContext.Provider>
  );
};

export const useShooting = () => {
  const ctx = useContext(ShootingContext);
  if (!ctx) throw new Error("useShooting must be used within ShootingProvider");
  return ctx;
};
