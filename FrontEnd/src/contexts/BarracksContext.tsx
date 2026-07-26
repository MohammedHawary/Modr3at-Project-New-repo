import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { adminBarracksService } from "@/services/Admin/AdminBarracksService";
import { usePhases } from "@/contexts/PhasesContext";

export interface Barracks {
  id: string;
  subUnitId: string;
  name: string;
  capacity: number;
  brokenBeds: number;
  brokenLockers: number;
  items: BarracksResourceItem[];
  usableCapacity: number;
  occupiedCount: number;
  availableCapacity: number;
}

export interface BarracksResourceItem {
  id?: string;
  barracksId?: string;
  name: string;
  totalCount?: number;
  workingCount: number;
  brokenCount: number;
  sortOrder?: number;
}

interface BarracksContextType {
  barracks: Barracks[];
  addBarracks: (data: BarracksFormData) => void;
  updateBarracks: (id: string, data: Partial<BarracksFormData>) => void;
  deleteBarracks: (id: string) => void;
  reloadBarracks: () => Promise<void>;
}

export type BarracksFormData = {
  subUnitId: string;
  name: string;
  capacity: number;
  brokenBeds: number;
  brokenLockers: number;
  items?: BarracksResourceItem[];
};

const BarracksContext = createContext<BarracksContextType | null>(null);
const BARRACKS_LOAD_LIMIT = 500;
export const DEFAULT_BARRACKS_RESOURCE_NAMES = [
  "المراتب",
  "المخدات",
  "سلك زباب",
  "دواية",
  "لمبة",
  "مروحة",
  "صاعق نموس",
  "باب",
];

export const DEFAULT_BARRACKS_RESOURCE_TOTALS: Record<string, number> = {
  "سلك زباب": 6,
  دواية: 6,
  لمبة: 6,
  مروحة: 3,
  "صاعق نموس": 2,
  باب: 1,
};

export const getDefaultBarracksItemTotal = (name: string, capacity: number) =>
  DEFAULT_BARRACKS_RESOURCE_TOTALS[name] ?? capacity;

export const createDefaultBarracksItems = (capacity: number): BarracksResourceItem[] =>
  DEFAULT_BARRACKS_RESOURCE_NAMES.map((name, index) => {
    const totalCount = getDefaultBarracksItemTotal(name, capacity);
    return {
      name,
      totalCount,
      workingCount: totalCount,
      brokenCount: 0,
      sortOrder: index + 1,
    };
  });

const normalizeResourceItems = (items: any[] | undefined, capacity: number): BarracksResourceItem[] => {
  if (!items?.length) return createDefaultBarracksItems(capacity);
  return items.map((item, index) => ({
    id: item.id != null ? String(item.id) : undefined,
    barracksId: item.barracksId != null ? String(item.barracksId) : undefined,
    name: item.name,
    totalCount: item.totalCount ?? item.total_count ?? (item.workingCount ?? item.working_count ?? 0) + (item.brokenCount ?? item.broken_count ?? 0),
    workingCount: item.workingCount ?? item.working_count ?? 0,
    brokenCount: item.brokenCount ?? item.broken_count ?? 0,
    sortOrder: item.sortOrder ?? item.sort_order ?? index + 1,
  }));
};

const normalizeBarracks = (b: any): Barracks => ({
  id: String(b.id),
  subUnitId: String(b.subUnitId || b.sub_unit_id),
  name: b.name,
  capacity: b.capacity,
  brokenBeds: b.brokenBeds || b.broken_beds || 0,
  brokenLockers: b.brokenLockers || b.broken_lockers || 0,
  items: normalizeResourceItems(b.items || b.resourceItems || b.resource_items, b.capacity),
  usableCapacity: b.usableCapacity ?? b.capacity,
  occupiedCount: b.occupiedCount ?? 0,
  availableCapacity: b.availableCapacity ?? b.capacity,
});

export const BarracksProvider = ({ children, autoLoad = true }: { children: ReactNode; autoLoad?: boolean }) => {
  const [barracks, setBarracks] = useState<Barracks[]>([]);
  const { selectedPhaseId } = usePhases();

  const load = useCallback(async () => {
    try {
      const firstPage = await adminBarracksService.getBarracks({
        phaseId: selectedPhaseId,
        limit: BARRACKS_LOAD_LIMIT,
      });

      if (firstPage.data) {
        const allBarracks = [...firstPage.data];
        const totalPages = firstPage.meta?.totalPages ?? 1;
        const limit = firstPage.meta?.limit ?? firstPage.data.length;

        for (let page = 2; page <= totalPages; page += 1) {
          try {
            const response = await adminBarracksService.getBarracks({
              phaseId: selectedPhaseId,
              page,
              limit,
            });
            allBarracks.push(...response.data);
          } catch (err) {
            console.error(`Failed to load barracks page ${page}:`, err);
            break;
          }
        }

        setBarracks(allBarracks.map(normalizeBarracks));
      }
    } catch (err) {
      console.error("Failed to load barracks:", err);
    }
  }, [selectedPhaseId]);

  useEffect(() => {
    if (!autoLoad) {
      return;
    }

    load();
  }, [autoLoad, load]);

  const addBarracks = async (data: BarracksFormData) => {
    try {
      await adminBarracksService.createBarracks({
        subUnitId: data.subUnitId,
        name: data.name,
        capacity: data.capacity,
        brokenBeds: data.brokenBeds,
        brokenLockers: data.brokenLockers,
        items: data.items,
      });
      await load();
    } catch (err) {
      console.error(err);
    }
  };

  const updateBarracks = async (id: string, data: Partial<BarracksFormData>) => {
    try {
      await adminBarracksService.updateBarracks(id, {
        subUnitId: data.subUnitId,
        name: data.name,
        capacity: data.capacity,
        brokenBeds: data.brokenBeds,
        brokenLockers: data.brokenLockers,
        items: data.items,
      });
      await load();
    } catch (err) {
      console.error(err);
    }
  };

  const deleteBarracks = async (id: string) => {
    try {
      await adminBarracksService.deleteBarracks(id);
      await load();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <BarracksContext.Provider value={{ barracks, addBarracks, updateBarracks, deleteBarracks, reloadBarracks: load }}>
      {children}
    </BarracksContext.Provider>
  );
};

export const useBarracks = () => {
  const ctx = useContext(BarracksContext);
  if (!ctx) throw new Error("useBarracks must be used within BarracksProvider");
  return ctx;
};
