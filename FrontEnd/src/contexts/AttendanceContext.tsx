import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { unitsAttendanceService } from "@/services/Units/UnitsAttendanceService";

export interface AttendanceType {
  id: string;
  name: string;
  affectsStrength: boolean;
  color: string;
  sortOrder: number;
  parentId: string | null;
}

interface AttendanceContextType {
  attendanceTypes: AttendanceType[];
  addAttendanceType: (data: Omit<AttendanceType, "id">) => Promise<void>;
  updateAttendanceType: (id: string, data: Partial<Omit<AttendanceType, "id">>, isSubType?: boolean) => Promise<void>;
  deleteAttendanceType: (id: string, isSubType?: boolean) => Promise<void>;
}

const AttendanceContext = createContext<AttendanceContextType | null>(null);

const mapRow = (r: any): AttendanceType => ({
  id: String(r.id),
  name: r.name,
  affectsStrength: r.affectsStrength ?? r.affects_strength ?? false,
  color: r.color || "#6b7280",
  sortOrder: r.sortOrder ?? r.sort_order ?? 0,
  parentId: r.parentId ?? r.parent_id ?? r.attendanceTypeId ?? r.attendance_type_id ?? null,
});

const flattenAttendanceTypes = (rows: any[]): AttendanceType[] => {
  return rows.flatMap((row) => {
    const parent = mapRow(row);
    const subTypes = Array.isArray(row.subTypes) ? row.subTypes : [];
    const children = subTypes.map((subType: any) => mapRow({
      ...subType,
      parentId: parent.id,
      affectsStrength: subType.affectsStrength ?? parent.affectsStrength,
    }));

    return [parent, ...children];
  });
};

const unwrapAttendanceTypes = (result: any): any[] => {
  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.data)) return result.data;
  if (Array.isArray(result?.items)) return result.items;
  if (Array.isArray(result?.results)) return result.results;
  if (Array.isArray(result?.attendanceTypes)) return result.attendanceTypes;
  return [];
};

export const AttendanceProvider = ({ children, autoLoad = true }: { children: ReactNode; autoLoad?: boolean }) => {
  const [attendanceTypes, setAttendanceTypes] = useState<AttendanceType[]>([]);

  const load = useCallback(async () => {
    try {
      const result = await unitsAttendanceService.getAttendanceTypes();
      const rows = unwrapAttendanceTypes(result);
      setAttendanceTypes(flattenAttendanceTypes(rows).sort((a, b) => a.sortOrder - b.sortOrder));
    } catch (error) {
      console.error("Failed to load attendance types:", error);
      setAttendanceTypes([]);
    }
  }, []);

  useEffect(() => {
    if (autoLoad) load();
  }, [autoLoad, load]);

  const addAttendanceType = async (data: Omit<AttendanceType, "id">) => {
    if (data.parentId) {
      await unitsAttendanceService.createSubAttendanceType({
        name: data.name,
        color: data.color,
        sortOrder: data.sortOrder,
        attendanceTypeId: data.parentId,
      });
    } else {
      await unitsAttendanceService.createAttendanceType({
        name: data.name,
        affectsStrength: data.affectsStrength,
        color: data.color,
        sortOrder: data.sortOrder,
      });
    }
    await load();
  };

  const updateAttendanceType = async (id: string, data: Partial<Omit<AttendanceType, "id">>, isSubType?: boolean) => {
    const subType = isSubType !== undefined ? isSubType : (attendanceTypes.find((type) => type.id === id)?.parentId || data.parentId);
    if (subType) {
      const update: Parameters<typeof unitsAttendanceService.updateSubAttendanceType>[1] = {};
      if (data.name !== undefined) update.name = data.name;
      if (data.color !== undefined) update.color = data.color;
      if (data.sortOrder !== undefined) update.sortOrder = data.sortOrder;
      if (data.parentId !== undefined && data.parentId) update.attendanceTypeId = data.parentId;
      await unitsAttendanceService.updateSubAttendanceType(id, update);
    } else {
      const update: Parameters<typeof unitsAttendanceService.updateAttendanceType>[1] = {};
      if (data.name !== undefined) update.name = data.name;
      if (data.affectsStrength !== undefined) update.affectsStrength = data.affectsStrength;
      if (data.color !== undefined) update.color = data.color;
      if (data.sortOrder !== undefined) update.sortOrder = data.sortOrder;
      await unitsAttendanceService.updateAttendanceType(id, update);
    }
    await load();
  };

  const deleteAttendanceType = async (id: string, isSubType?: boolean) => {
    const subType = isSubType !== undefined ? isSubType : !!(attendanceTypes.find((type) => type.id === id)?.parentId);
    if (subType) {
      await unitsAttendanceService.deleteSubAttendanceType(id);
    } else {
      await unitsAttendanceService.deleteAttendanceType(id);
    }
    await load();
  };

  return (
    <AttendanceContext.Provider value={{ attendanceTypes, addAttendanceType, updateAttendanceType, deleteAttendanceType }}>
      {children}
    </AttendanceContext.Provider>
  );
};

export const useAttendance = () => {
  const ctx = useContext(AttendanceContext);
  if (!ctx) throw new Error("useAttendance must be used within AttendanceProvider");
  return ctx;
};
