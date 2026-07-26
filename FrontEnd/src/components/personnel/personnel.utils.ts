import type { Soldier } from "@/contexts/SoldiersContext";
import type { CreateSoldierPayload } from "@/services/Personnel/RegisterSoldiersService";
import type { AttendanceType } from "@/contexts/AttendanceContext";
import { EgyptProvincesEnumAr } from "@/enums";

export const RELIGIONS = ["مسلم", "مسيحى"] as const;
export const MARITAL = ["أعزب", "متزوج"] as const;
export const QUALIFICATIONS = [
  { value: "HIGH", label: "عالي" },
  { value: "ABOVE_AVERAGE", label: "فوق المتوسط" },
  { value: "AVERAGE", label: "متوسط" },
  { value: "NORMAL", label: "عاده" },
] as const;

export const QUALIFICATION_LABELS: Record<string, string> = Object.fromEntries(
  QUALIFICATIONS.map(({ value, label }) => [value, label]),
);

export const QUALIFICATION_VALUES = QUALIFICATIONS.map(({ value }) => value);

export const selectClass = "w-full h-10 rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export const toOptionalNumber = (value?: string) => {
  if (!value) return undefined;
  const numberValue = Number(value);
  return Number.isFinite(numberValue) ? numberValue : undefined;
};

export const religionToApi = (religion: Soldier["religion"]): CreateSoldierPayload["religion"] => {
  switch (religion) {
    case "مسيحى":
      return "CHRISTIAN";
    case "مسلم":
    default:
      return "MUSLIM";
  }
};

export const maritalStatusToApi = (status: Soldier["maritalStatus"]): CreateSoldierPayload["maritalStatus"] => {
  switch (status) {
    case "متزوج":
      return "MARRIED";
    case "أعزب":
    default:
      return "SINGLE";
  }
};

export const governorateToApi = (arabic?: string): string | undefined => {
  if (!arabic) return undefined;
  if (arabic in EgyptProvincesEnumAr) return arabic;

  const normalizeGovernorate = (value: string) => value.replace(/ه$/, "ة");
  const normalized = normalizeGovernorate(arabic);
  const entry = Object.entries(EgyptProvincesEnumAr).find(
    ([, value]) => value === arabic || normalizeGovernorate(value) === normalized,
  );
  return entry ? entry[0] : undefined;
};

export const apiToGovernorate = (key?: string): string => {
  if (!key) return "—";
  return EgyptProvincesEnumAr[key as keyof typeof EgyptProvincesEnumAr] || key;
};

export const getAttendanceType = (typeId: number | null | undefined, types: AttendanceType[]): AttendanceType | undefined =>
  types.find(t => t.id === String(typeId));

export const getAttendanceName = (typeId: number | null | undefined, types: AttendanceType[]): string =>
  getAttendanceType(typeId, types)?.name || "";

export const getAttendanceColor = (typeId: number | null | undefined, types: AttendanceType[]): string =>
  getAttendanceType(typeId, types)?.color || "#6b7280";

export const attendanceTypeNameToId = (name: string | undefined | null, types: AttendanceType[]): number | undefined => {
  if (!name) return undefined;
  const t = types.find(a => a.name === name);
  return t ? Number(t.id) : undefined;
};
