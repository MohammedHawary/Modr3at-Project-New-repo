import { useMemo } from "react";
import { useSoldiers } from "@/contexts/SoldiersContext";

export function usePhaseFilter<T extends { soldierId: string }>(records: T[]): T[] {
  const { soldiers } = useSoldiers();
  const soldierIds = useMemo(() => new Set(soldiers.map((s) => s.id)), [soldiers]);
  return useMemo(() => records.filter((r) => soldierIds.has(r.soldierId)), [records, soldierIds]);
}
