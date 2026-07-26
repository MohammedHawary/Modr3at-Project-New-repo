import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { adminResourcesService } from "@/services/Admin/AdminResourcesService";

export interface Bathroom {
  id: string;
  subUnitId: string;
  name: string;
  toilets: { total: number; broken: number };
  urinals: { total: number; broken: number };
  sinks: { total: number; broken: number };
  items: BathroomResourceItem[];
}

export interface BathroomResourceItem {
  id?: string;
  bathroomId?: string;
  name: string;
  totalCount?: number;
  workingCount: number;
  brokenCount: number;
  sortOrder?: number;
}

export interface CustomBrokenItem {
  id: string;
  subUnitId: string;
  name: string;
  total: number;
  broken: number;
}

interface ResourcesContextType {
  bathrooms: Bathroom[];
  addBathroom: (data: Omit<Bathroom, "id">) => void;
  updateBathroom: (id: string, data: Partial<Omit<Bathroom, "id">>) => void;
  deleteBathroom: (id: string) => void;
  customItems: CustomBrokenItem[];
  addCustomItem: (data: Omit<CustomBrokenItem, "id">) => void;
  updateCustomItem: (id: string, data: Partial<Omit<CustomBrokenItem, "id">>) => void;
  deleteCustomItem: (id: string) => void;
  reloadBathrooms: () => Promise<void>;
  reloadCustomItems: () => Promise<void>;
}

const ResourcesContext = createContext<ResourcesContextType | null>(null);

export const DEFAULT_BATHROOM_RESOURCE_NAMES = [
  "حنفية",
  "محبس زاوي",
  "سيفون صرف",
  "مراية",
  "خرطوم",
  "سلك زباب",
  "لمبة",
  "دواية",
  "خلاط حوض",
  "خلاط دش",
  "ماسورة دش",
  "سخان طاقة شمسية",
  "لي سخان",
  "باب",
  "قلب خلاط",
];

export const createDefaultBathroomItems = (): BathroomResourceItem[] =>
  DEFAULT_BATHROOM_RESOURCE_NAMES.map((name, index) => ({
    name,
    totalCount: 10,
    workingCount: 10,
    brokenCount: 0,
    sortOrder: index + 1,
  }));

const normalizeBathroomItems = (items: any[] | undefined): BathroomResourceItem[] => {
  if (!items?.length) return createDefaultBathroomItems();
  return items.map((item, index) => ({
    id: item.id != null ? String(item.id) : undefined,
    bathroomId: item.bathroomId != null ? String(item.bathroomId) : undefined,
    name: item.name,
    totalCount: item.totalCount ?? item.total_count ?? (item.workingCount ?? item.working_count ?? 0) + (item.brokenCount ?? item.broken_count ?? 0),
    workingCount: item.workingCount ?? item.working_count ?? 0,
    brokenCount: item.brokenCount ?? item.broken_count ?? 0,
    sortOrder: item.sortOrder ?? item.sort_order ?? index + 1,
  }));
};

export const ResourcesProvider = ({ children, autoLoad = true }: { children: ReactNode; autoLoad?: boolean }) => {
  const [bathrooms, setBathrooms] = useState<Bathroom[]>([]);
  const [customItems, setCustomItems] = useState<CustomBrokenItem[]>([]);

  const loadAllPages = useCallback(
    async <T,>(
      fetchPage: (params?: { page?: number; limit?: number }) => Promise<{
        data: T[];
        meta: { totalPages: number };
      }>,
    ): Promise<T[]> => {
      const firstPage = await fetchPage({ page: 1, limit: 100 });
      const items = [...firstPage.data];

      for (let page = 2; page <= firstPage.meta.totalPages; page += 1) {
        const response = await fetchPage({ page, limit: 100 });
        items.push(...response.data);
      }

      return items;
    },
    [],
  );

  const loadBathrooms = useCallback(async () => {
    const data = await loadAllPages((params) =>
      adminResourcesService.getBathrooms(params),
    );
    setBathrooms(
      data.map((b) => ({
        id: b.id,
        subUnitId: b.subUnitId,
        name: b.name,
        toilets: { total: b.toiletsTotal, broken: b.toiletsBroken },
        urinals: { total: b.urinalsTotal, broken: b.urinalsBroken },
        sinks: { total: b.sinksTotal, broken: b.sinksBroken },
        items: normalizeBathroomItems(b.items || b.resourceItems || b.resource_items),
      })),
    );
  }, [loadAllPages]);

  const loadCustomItems = useCallback(async () => {
    const data = await loadAllPages((params) =>
      adminResourcesService.getCustomBrokenItems(params),
    );
    setCustomItems(
      data.map((i) => ({
        id: i.id,
        subUnitId: i.subUnitId,
        name: i.name,
        total: i.total,
        broken: i.broken,
      })),
    );
  }, [loadAllPages]);

  useEffect(() => {
    if (!autoLoad) {
      return;
    }

    loadBathrooms();
    loadCustomItems();
  }, [autoLoad, loadBathrooms, loadCustomItems]);

  const addBathroom = async (data: Omit<Bathroom, "id">) => {
    await adminResourcesService.createBathroom({
      subUnitId: data.subUnitId,
      name: data.name,
      toiletsTotal: data.toilets.total,
      toiletsBroken: data.toilets.broken,
      urinalsTotal: data.urinals.total,
      urinalsBroken: data.urinals.broken,
      sinksTotal: data.sinks.total,
      sinksBroken: data.sinks.broken,
      items: data.items,
    });
    await loadBathrooms();
  };

  const updateBathroom = async (id: string, data: Partial<Omit<Bathroom, "id">>) => {
    const update: Record<string, unknown> = {};
    if (data.subUnitId !== undefined) update.subUnitId = data.subUnitId;
    if (data.name !== undefined) update.name = data.name;
    if (data.toilets !== undefined) {
      update.toiletsTotal = data.toilets.total;
      update.toiletsBroken = data.toilets.broken;
    }
    if (data.urinals !== undefined) {
      update.urinalsTotal = data.urinals.total;
      update.urinalsBroken = data.urinals.broken;
    }
    if (data.sinks !== undefined) {
      update.sinksTotal = data.sinks.total;
      update.sinksBroken = data.sinks.broken;
    }
    if (data.items !== undefined) update.items = data.items;
    await adminResourcesService.updateBathroom(id, update);
    await loadBathrooms();
  };

  const deleteBathroom = async (id: string) => {
    await adminResourcesService.deleteBathroom(id);
    await loadBathrooms();
  };

  const addCustomItem = async (data: Omit<CustomBrokenItem, "id">) => {
    await adminResourcesService.createCustomBrokenItem({
      subUnitId: data.subUnitId,
      name: data.name,
      total: data.total,
      broken: data.broken,
    });
    await loadCustomItems();
  };

  const updateCustomItem = async (id: string, data: Partial<Omit<CustomBrokenItem, "id">>) => {
    const update: Record<string, unknown> = {};
    if (data.subUnitId !== undefined) update.subUnitId = data.subUnitId;
    if (data.name !== undefined) update.name = data.name;
    if (data.total !== undefined) update.total = data.total;
    if (data.broken !== undefined) update.broken = data.broken;
    await adminResourcesService.updateCustomBrokenItem(id, update);
    await loadCustomItems();
  };

  const deleteCustomItem = async (id: string) => {
    await adminResourcesService.deleteCustomBrokenItem(id);
    await loadCustomItems();
  };

  return (
    <ResourcesContext.Provider value={{ bathrooms, addBathroom, updateBathroom, deleteBathroom, customItems, addCustomItem, updateCustomItem, deleteCustomItem, reloadBathrooms: loadBathrooms, reloadCustomItems: loadCustomItems }}>
      {children}
    </ResourcesContext.Provider>
  );
};

export const useResources = () => {
  const ctx = useContext(ResourcesContext);
  if (!ctx) throw new Error("useResources must be used within ResourcesProvider");
  return ctx;
};
