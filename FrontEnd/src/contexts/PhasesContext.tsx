import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { callRpc } from "@/lib/rpc";
import { adminPhasesService } from "@/services/Admin/AdminServicePhases";
import { personnelSettingsService } from "@/services/Personnel/SettingsService";
import { useAuth } from "@/contexts/AuthContext";

const PHASES_CACHE_KEY = "phases-cache";
const SELECTED_PHASE_CACHE_KEY = "selected-phase-id";

export interface Phase {
  id: string;
  name: string;
  year: string;
  status: "active" | "ended";
  expectedCount: number;
  arrivedCount: number;
  createdAt: string;
  createdAtAr: string;
  endedAt?: string;
  selectionTestedCount?: number;
}

const mapApiPhase = (p: any): Phase => ({
  id: String(p.id),
  name: p.name,
  year: p.year,
  status: (p.status?.toLowerCase() || "active") as Phase["status"],
  expectedCount: p.expectedCount || p.expected_count || 0,
  arrivedCount: p.arrivedCount || p.arrived_count || 0,
  createdAt: p.createdAt || p.created_at || "",
  createdAtAr: p.createdAtAr || p.created_at_ar || "",
  endedAt: p.endedAt || p.ended_at || undefined,
  selectionTestedCount: p.selectionTestedCount || p.selection_tested_count || 0,
});

interface PhasesContextType {
  phases: Phase[];
  activePhase: Phase | null;
  addPhase: (name: string, year: string,arriv, expectedCount: number) => Promise<{ success: boolean; error?: string }>;
  updatePhaseExpectedCount: (id: string, count: number) => void;
  endPhase: (id: string) => void;
  reopenPhase: (id: string) => void;
  deletePhase: (id: string) => Promise<{ success: boolean; error?: string; deletedSoldiers?: number }>;
  selectedPhaseId: string | null;
  setSelectedPhaseId: (id: string | null) => void;
  isViewingArchived: boolean;
  weapons: string[];
  addWeapon: (name: string) => void;
  removeWeapon: (name: string) => void;
  specializations: string[];
  addSpecialization: (name: string) => void;
  removeSpecialization: (name: string) => void;
  transferUnits: string[];
  addTransferUnit: (name: string) => void;
  removeTransferUnit: (name: string) => void;
  reloadPhases: () => Promise<void>;
}

const PhasesContext = createContext<PhasesContextType | null>(null);

export const PhasesProvider = ({ children, loadReferenceData = true }: { children: ReactNode; loadReferenceData?: boolean }) => {
  const [phases, setPhases] = useState<Phase[]>(() => {
    if (typeof window === "undefined") return [];

    try {
      const cached = window.localStorage.getItem(PHASES_CACHE_KEY);
      return cached ? JSON.parse(cached) as Phase[] : [];
    } catch {
      return [];
    }
  });
  const [selectedPhaseId, setSelectedPhaseIdState] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;

    try {
      return window.localStorage.getItem(SELECTED_PHASE_CACHE_KEY);
    } catch {
      return null;
    }
  });
  const [weapons, setWeapons] = useState<string[]>([]);
  const [specializations, setSpecializations] = useState<string[]>([]);
  const [transferUnits, setTransferUnits] = useState<string[]>([]);
  const { userRole, authLoading } = useAuth();

  const setSelectedPhaseId = useCallback((id: string | null) => {
    setSelectedPhaseIdState(id);

    if (typeof window === "undefined") return;

    try {
      if (id) {
        window.localStorage.setItem(SELECTED_PHASE_CACHE_KEY, id);
      } else {
        window.localStorage.removeItem(SELECTED_PHASE_CACHE_KEY);
      }
    } catch {}
  }, []);

  const loadPhases = useCallback(async () => {
    try {
      const result = await adminPhasesService.getPhases();
      if (result.data) {
        const mapped = result.data.map(mapApiPhase);
        setPhases(mapped);

        if (typeof window !== "undefined") {
          try {
            window.localStorage.setItem(PHASES_CACHE_KEY, JSON.stringify(mapped));
          } catch {}
        }
      }
    } catch (err) {
      console.error(err);

      if (typeof window !== "undefined") {
        try {
          const cached = window.localStorage.getItem(PHASES_CACHE_KEY);
          if (cached) {
            setPhases(JSON.parse(cached) as Phase[]);
          }
        } catch {}
      }
    }
  }, []);

  const loadWeapons = useCallback(async () => {
    const response = await personnelSettingsService.getWeapons({ limit: 10000, page: 1 });
    setWeapons(response.data.map((weapon) => weapon.name));
  }, []);

  const loadSpecializations = useCallback(async () => {
    const response = await personnelSettingsService.getSpecializations({ limit: 10000, page: 1 });
    setSpecializations(response.data.map((specialization) => specialization.name));
  }, []);

  const loadTransferUnits = useCallback(async () => {
    const response = await personnelSettingsService.getTransferUnits({ limit: 10000, page: 1 });
    setTransferUnits(response.data.map((transferUnit) => transferUnit.name));
  }, []);

  useEffect(() => {
    if (authLoading) {
      return;
    }

    loadPhases();

    if (!loadReferenceData) {
      return;
    }

    if (userRole === "unit") {
      loadSpecializations();
      loadTransferUnits();
      return;
    }

    loadWeapons();
    loadSpecializations();
    loadTransferUnits();
  }, [authLoading, loadPhases, loadReferenceData, loadWeapons, loadSpecializations, loadTransferUnits, userRole]);

  const activePhase = phases
    .filter(p => p.status === "active")
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0] || null;

  useEffect(() => {
    const selectedPhaseExists = phases.some(
      (phase) => String(phase.id) === String(selectedPhaseId),
    );

    if (activePhase && (!selectedPhaseId || !selectedPhaseExists)) {
      setSelectedPhaseId(activePhase.id);
    }
  }, [activePhase, phases, selectedPhaseId, setSelectedPhaseId]);

  // API validated phase creation
  const addPhase = async (name: string, year: string, expectedCount: number): Promise<{ success: boolean; error?: string }> => {
    try {
      const result: any = await adminPhasesService.createPhase({
        name, year, expectedCount
      });
      if (result?.id) setSelectedPhaseId(String(result.id));
      await loadPhases();
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const updatePhaseExpectedCount = async (id: string, count: number) => {
    try {
      await adminPhasesService.updatePhase(id, { expectedCount: count });
      await loadPhases();
    } catch (err) {
      console.error(err);
    }
  };

  const endPhase = async (id: string) => {
    try {
      await adminPhasesService.updatePhase(id, { status: "ENDED", endedAt: new Date().toISOString() });
      await loadPhases();
    } catch (err) {
      console.error(err);
    }
  };

  const reopenPhase = async (id: string) => {
    try {
      await adminPhasesService.updatePhase(id, { status: "ACTIVE", endedAt: null });
      await loadPhases();
    } catch (err) {
      console.error(err);
    }
  };

  const deletePhase = async (id: string): Promise<{ success: boolean; error?: string; deletedSoldiers?: number }> => {
    try {
      // In the new API model, delete cascaded logic is not strictly accessible via simple call unless added to AdminServicePhases.
      // So falling back to callRpc.
      const result = await callRpc<{ success: boolean; error?: string; deleted_soldiers?: number }>("delete_phase_cascade", { p_phase_id: id });
      if (result && result.success) {
        if (selectedPhaseId === id) setSelectedPhaseId(null);
        await loadPhases();
        return { success: true, deletedSoldiers: result.deleted_soldiers };
      }
      return { success: false, error: result?.error || "خطأ غير معروف" };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const addWeapon = async (name: string) => {
    await personnelSettingsService.createWeapon(name);
    await loadWeapons();
  };

  const removeWeapon = async (name: string) => {
    const weapon = (await personnelSettingsService.getWeapons({ limit: 10000, page: 1 })).data.find((item) => item.name === name);
    if (!weapon) return;
    await personnelSettingsService.deleteWeapon(weapon.id);
    await loadWeapons();
  };

  const addTransferUnit = async (name: string) => {
    await personnelSettingsService.createTransferUnit(name);
    await loadTransferUnits();
  };

  const removeTransferUnit = async (name: string) => {
    const transferUnit = (await personnelSettingsService.getTransferUnits({ limit: 10000, page: 1 })).data.find((item) => item.name === name);
    if (!transferUnit) return;
    await personnelSettingsService.deleteTransferUnit(transferUnit.id);
    await loadTransferUnits();
  };

  const addSpecialization = async (name: string) => {
    await personnelSettingsService.createSpecialization(name);
    await loadSpecializations();
  };

  const removeSpecialization = async (name: string) => {
    const specialization = (await personnelSettingsService.getSpecializations({ limit: 10000, page: 1 })).data.find((item) => item.name === name);
    if (!specialization) return;
    await personnelSettingsService.deleteSpecialization(specialization.id);
    await loadSpecializations();
  };

  const selectedPhase = phases.find(p => p.id === selectedPhaseId);
  const isViewingArchived = selectedPhase ? selectedPhase.status === "ended" : false;

  return (
    <PhasesContext.Provider value={{ phases, activePhase, addPhase, updatePhaseExpectedCount, endPhase, reopenPhase, deletePhase, selectedPhaseId, setSelectedPhaseId, isViewingArchived, weapons, addWeapon, removeWeapon, specializations, addSpecialization, removeSpecialization, transferUnits, addTransferUnit, removeTransferUnit, reloadPhases: loadPhases }}>
      {children}
    </PhasesContext.Provider>
  );
};

export const usePhases = () => {
  const ctx = useContext(PhasesContext);
  if (!ctx) throw new Error("usePhases must be used within PhasesProvider");
  return ctx;
};
