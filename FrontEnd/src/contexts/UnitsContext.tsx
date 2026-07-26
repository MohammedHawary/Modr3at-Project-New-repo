import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
} from "react";
import {
  adminUnitsService,
  Unit,
  SubUnit,
  CreateUnitBody,
  CreateSubUnitBody,
} from "@/services/Admin/AdminUnitsService";
import { useToast } from "@/hooks/use-toast";

interface UnitsContextType {
  units: Unit[];
  addUnit: (unit: CreateUnitBody) => Promise<void>;
  updateUnit: (id: string, data: Partial<CreateUnitBody>) => Promise<void>;
  deleteUnit: (id: string) => Promise<void>;
  addSubUnit: (unitId: string, subUnit: CreateSubUnitBody) => Promise<void>;
  updateSubUnit: (
    unitId: string,
    subUnitId: string,
    data: Partial<CreateSubUnitBody>,
  ) => Promise<void>;
  deleteSubUnit: (unitId: string, subUnitId: string) => Promise<void>;
}

const UnitsContext = createContext<UnitsContextType | null>(null);

const normalizeUnit = (unit: Unit): Unit => ({
  ...unit,
  subUnits: unit.subUnits ?? [],
});

export const UnitsProvider = ({ children, autoLoad = true }: { children: ReactNode; autoLoad?: boolean }) => {
  const [units, setUnits] = useState<Unit[]>([]);
  const { toast } = useToast();

  const loadUnits = useCallback(async () => {
    try {
      const firstPage = await adminUnitsService.getUnits();
      const total =
        typeof firstPage.total === "number"
          ? firstPage.total
          : firstPage.data.length;
      const limit = firstPage.limit || 100;
      const totalPages = Math.max(1, Math.ceil(total / limit));

      const allUnits = [...firstPage.data];

      for (let page = 2; page <= totalPages; page += 1) {
        const response = await adminUnitsService.getUnits({ page, limit });
        allUnits.push(...response.data);
      }

      setUnits(allUnits.map(normalizeUnit));
    } catch (err) {
      console.error("Failed to load units:", err);
      toast({
        title: "فشل تحميل الوحدات",
        description: err instanceof Error ? err.message : "حدث خطأ غير متوقع.",
        variant: "destructive",
      });
    }
  }, [toast]);

  useEffect(() => {
    if (!autoLoad) return;
    loadUnits();
  }, [autoLoad, loadUnits]);

  const addUnit = async (data: CreateUnitBody) => {
    try {
      await adminUnitsService.createUnit(data);
      await loadUnits();
      toast({
        title: "تم إضافة الوحدة بنجاح",
        variant: "success",
      });
    } catch (err) {
      console.error("Failed to add unit:", err);
      toast({
        title: "فشل إضافة الوحدة",
        description: err instanceof Error ? err.message : "حدث خطأ غير متوقع.",
        variant: "destructive",
      });
    }
  };

  const updateUnit = async (id: string, data: Partial<CreateUnitBody>) => {
    try {
      await adminUnitsService.updateUnit(id, data);
      await loadUnits();
      toast({
        title: "تم تحديث الوحدة بنجاح",
        variant: "success",
      });
    } catch (err) {
      console.error("Failed to update unit:", err);
      toast({
        title: "فشل تحديث الوحدة",
        description: err instanceof Error ? err.message : "حدث خطأ غير متوقع.",
        variant: "destructive",
      });
    }
  };

  const deleteUnit = async (id: string) => {
    try {
      await adminUnitsService.deleteUnit(id);
      await loadUnits();
      toast({
        title: "تم حذف الوحدة بنجاح",
        variant: "success",
      });
    } catch (err) {
      console.error("Failed to delete unit:", err);
      toast({
        title: "فشل حذف الوحدة",
        description: err instanceof Error ? err.message : "حدث خطأ غير متوقع.",
        variant: "destructive",
      });
    }
  };

  const addSubUnit = async (unitId: string, subUnit: CreateSubUnitBody) => {
    try {
      await adminUnitsService.createSubUnit(unitId, subUnit);
      await loadUnits();
      toast({
        title: "تم إضافة الوحدة الفرعية بنجاح",
        variant: "success",
      });
    } catch (err) {
      console.error("Failed to add sub-unit:", err);
      toast({
        title: "فشل إضافة الوحدة الفرعية",
        description: err instanceof Error ? err.message : "حدث خطأ غير متوقع.",
        variant: "destructive",
      });
    }
  };

  const updateSubUnit = async (
    unitId: string,
    subUnitId: string,
    data: Partial<CreateSubUnitBody>,
  ) => {
    try {
      await adminUnitsService.updateSubUnit(subUnitId, data);
      await loadUnits();
      toast({
        title: "تم تحديث الوحدة الفرعية بنجاح",
        variant: "success",
      });
    } catch (err) {
      console.error("Failed to update sub-unit:", err);
      toast({
        title: "فشل تحديث الوحدة الفرعية",
        description: err instanceof Error ? err.message : "حدث خطأ غير متوقع.",
        variant: "destructive",
      });
    }
  };

  const deleteSubUnit = async (unitId: string, subUnitId: string) => {
    try {
      await adminUnitsService.deleteSubUnit(subUnitId);
      await loadUnits();
      toast({
        title: "تم حذف الوحدة الفرعية بنجاح",
        variant: "success",
      });
    } catch (err) {
      console.error("Failed to delete sub-unit:", err);
      toast({
        title: "فشل حذف الوحدة الفرعية",
        description: err instanceof Error ? err.message : "حدث خطأ غير متوقع.",
        variant: "destructive",
      });
    }
  };

  return (
    <UnitsContext.Provider
      value={{
        units,
        addUnit,
        updateUnit,
        deleteUnit,
        addSubUnit,
        updateSubUnit,
        deleteSubUnit,
      }}
    >
      {children}
    </UnitsContext.Provider>
  );
};

export const useUnits = () => {
  const ctx = useContext(UnitsContext);
  if (!ctx) throw new Error("useUnits must be used within UnitsProvider");
  return ctx;
};
