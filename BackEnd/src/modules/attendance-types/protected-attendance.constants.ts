export const PROTECTED_ATTENDANCE_TYPES = ["قوة المركز", "مرحل"] as const;

export const PROTECTED_SUB_ATTENDANCE_TYPES = [
  { parentName: "قوة المركز", name: "موجود بالطابور" },
  { parentName: "مرحل", name: "ترحيل طبيعي" },
] as const;

export const isProtectedAttendanceTypeName = (name: string): boolean =>
  PROTECTED_ATTENDANCE_TYPES.includes(name as (typeof PROTECTED_ATTENDANCE_TYPES)[number]);

export const isProtectedSubAttendanceType = (
  name: string,
  parentName?: string,
): boolean =>
  PROTECTED_SUB_ATTENDANCE_TYPES.some(
    (item) => item.name === name && (!parentName || item.parentName === parentName),
  );
