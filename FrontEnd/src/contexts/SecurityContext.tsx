import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useSoldiers } from "@/contexts/SoldiersContext";
import {
  securityService,
  type SecurityRecord,
  type SecurityStatus,
} from "@/services/Security/SecurityService";

export type { SecurityRecord, SecurityStatus } from "@/services/Security/SecurityService";

interface SecurityContextType {
  records: SecurityRecord[];
  phaseRecords: SecurityRecord[];
  loading: boolean;
  error: string | null;
  setSecurityStatus: (
    soldierId: string | number,
    status: SecurityStatus,
    notes?: string,
  ) => Promise<void>;
  getSecurityRecord: (soldierId: string | number) => SecurityRecord | undefined;
  deleteRecord: (soldierId: string | number) => Promise<void>;
}

const SecurityContext = createContext<SecurityContextType | null>(null);

export const SecurityProvider = ({ children }: { children: ReactNode }) => {
  const [records, setRecords] = useState<SecurityRecord[]>([]);
  const [error, setError] = useState<string | null>(null);
  const { soldiers } = useSoldiers();

  const soldierIds = useMemo(
    () => new Set(soldiers.map((soldier) => String(soldier.id))),
    [soldiers],
  );

  const phaseRecords = useMemo(
    () =>
      records.filter((record) => soldierIds.has(String(record.soldierId))),
    [records, soldierIds],
  );

  const getSecurityRecord = useCallback(
    (soldierId: string | number) =>
      records.find(
        (record) => String(record.soldierId) === String(soldierId),
      ),
    [records],
  );

  const setSecurityStatus = useCallback(
    async (
      soldierId: string | number,
      status: SecurityStatus,
      notes = "",
    ) => {
      const savedRecord = await securityService.upsertSecurityRecord(soldierId, {
        status,
        notes,
      });

      setError(null);
      setRecords((current) => {
        const existingIndex = current.findIndex(
          (record) => String(record.soldierId) === String(soldierId),
        );

        if (existingIndex === -1) {
          return [...current, savedRecord];
        }

        const next = [...current];
        next[existingIndex] = savedRecord;
        return next;
      });
    },
    [],
  );

  const deleteRecord = useCallback(async (soldierId: string | number) => {
    await securityService.deleteSecurityRecord(soldierId);
    setError(null);
    setRecords((current) =>
      current.filter(
        (record) => String(record.soldierId) !== String(soldierId),
      ),
    );
  }, []);

  return (
    <SecurityContext.Provider
      value={{
        records,
        phaseRecords,
        loading: false,
        error,
        setSecurityStatus,
        getSecurityRecord,
        deleteRecord,
      }}
    >
      {children}
    </SecurityContext.Provider>
  );
};

export const useSecurity = () => {
  const ctx = useContext(SecurityContext);
  if (!ctx) throw new Error("useSecurity must be used within SecurityProvider");
  return ctx;
};
