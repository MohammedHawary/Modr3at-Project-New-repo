export const ENUM_TRANSLATIONS = {
  UserType: {
    SYSTEM: { ar: "نظام", en: "System" },
    UNIT: { ar: "وحدة", en: "Unit" },
  },

  UserRole: {
    ADMIN: { ar: "مدير", en: "Admin" },
    COMMANDER: { ar: "قائد وحدة", en: "Commander" },
    OFFICER: { ar: "ضابط", en: "Officer" },
    VIEWER: { ar: "مشاهد", en: "Viewer" },
    PERSONNEL: { ar: "أفراد", en: "Personnel" },
    MEDICAL: { ar: "طبي", en: "Medical" },
    SECURITY: { ar: "أمن", en: "Security" },
    FITNESS: { ar: "لياقة", en: "Fitness" },
    SUPPLIES: { ar: "تموين", en: "Supplies" },
    SHOOTING: { ar: "رماية", en: "Shooting" },
    LEADER: { ar: "قائد", en: "Leader" },
    LEADER2: { ar: "قائد 2", en: "Leader 2" },
    LITERACY: { ar: "محو أمية", en: "Literacy" },
    SOCIAL: { ar: "اجتماعي", en: "Social" },
    UNIT: { ar: "وحدة", en: "Unit" },
  },

  PhaseStatus: {
    ACTIVE: { ar: "نشط", en: "Active" },
    ENDED: { ar: "منتهي", en: "Ended" },
  },

  MaritalStatus: {
    SINGLE: { ar: "أعزب", en: "Single" },
    MARRIED: { ar: "متزوج", en: "Married" },
  },

  Religion: {
    MUSLIM: { ar: "مسلم", en: "Muslim" },
    CHRISTIAN: { ar: "مسيحى", en: "Christian" },
  },

  EconomicStatus: {
    LOW: { ar: "منخفض", en: "Low" },
    MEDIUM: { ar: "متوسط", en: "Medium" },
    HIGH: { ar: "مرتفع", en: "High" },
  },

  SubUnitType: {
    PLATOON: { ar: "فصيلة", en: "Platoon" },
    COMPANY: { ar: "سرية", en: "Company" },
    BATTALION: { ar: "كتيبة", en: "Battalion" },
    BRIGADE: { ar: "لواء", en: "Brigade" },
    DIVISION: { ar: "فرقة", en: "Division" },
    SPECIAL: { ar: "خاصة", en: "Special" },
  },

  SecurityStatus: {
    CLEAR: { ar: "نظيف", en: "Clear" },
    UNDER_REVIEW: { ar: "قيد المراجعة", en: "Under Review" },
    RESTRICTED: { ar: "مقيد", en: "Restricted" },
    CLEARED_WITH_NOTES: { ar: "نظيف مع ملاحظات", en: "Cleared with Notes" },
  },

  ClinicType: {
    internal_clinic: { ar: "داخلية", en: "Internal Clinic" },
    external_clinic: { ar: "خارجية", en: "External Clinic" },
    emergancy_clinic: { ar: "طوارئ", en: "Emergency Clinic" },
    lgna_olia_clinic: { ar: "لجنة عليا", en: "Higher Committee Clinic" },
  },

  LiteracyLevel: {
    ILLITERATE: { ar: "أمي", en: "Illiterate" },
    BEGINNER: { ar: "مبتدئ", en: "Beginner" },
    INTERMEDIATE: { ar: "متوسط", en: "Intermediate" },
    ADVANCED: { ar: "متقدم", en: "Advanced" },
    LITERATE: { ar: "متعلم", en: "Literate" },
  },

  LiteracyEnrollmentStatus: {
    ENROLLED: { ar: "مسجل", en: "Enrolled" },
    IN_PROGRESS: { ar: "قيد التنفيذ", en: "In Progress" },
    COMPLETED: { ar: "مكتمل", en: "Completed" },
    DROPPED: { ar: "منسحب", en: "Dropped" },
    SUSPENDED: { ar: "معلق", en: "Suspended" },
  },

  Government: {
    CAIRO: { ar: "القاهره", en: "Cairo" },
    GIZA: { ar: "الجيزه", en: "Giza" },
    ALEXANDRIA: { ar: "الاسكندريه", en: "Alexandria" },
    DAMIETTA: { ar: "دمياط", en: "Damietta" },
    DAKAHLIA: { ar: "الدقهليه", en: "Dakahlia" },
    BEHEIRA: { ar: "البحيره", en: "Beheira" },
    KAFR_EL_SHEIKH: { ar: "كفر الشيخ", en: "Kafr El Sheikh" },
    MONUFIA: { ar: "المنوفيه", en: "Monufia" },
    GHARBIA: { ar: "الغربيه", en: "Gharbia" },
    SHARQIA: { ar: "الشرقيه", en: "Sharqia" },
    ISMAILIA: { ar: "الاسماعيليه", en: "Ismailia" },
    PORT_SAID: { ar: "بورسعيد", en: "Port Said" },
    SUEZ: { ar: "السويس", en: "Suez" },
    QALYUBIA: { ar: "القليوبيه", en: "Qalyubia" },
    FAYOUM: { ar: "الفيوم", en: "Fayoum" },
    BENI_SUEF: { ar: "بني سويف", en: "Beni Suef" },
    MINYA: { ar: "المنيا", en: "Minya" },
    ASSIUT: { ar: "اسيوط", en: "Assiut" },
    SOHAG: { ar: "سوهاج", en: "Sohag" },
    QENA: { ar: "قنا", en: "Qena" },
    LUXOR: { ar: "الاقصر", en: "Luxor" },
    ASWAN: { ar: "اسوان", en: "Aswan" },
    RED_SEA: { ar: "البحر الاحمر", en: "Red Sea" },
    MATROUH: { ar: "مطروح", en: "Matrouh" },
    NEW_VALLEY: { ar: "الوادي الجديد", en: "New Valley" },
    NORTH_SINAI: { ar: "شمال سيناء", en: "North Sinai" },
    SOUTH_SINAI: { ar: "جنوب سيناء", en: "South Sinai" },
  },
} as const;

export type EnumName = keyof typeof ENUM_TRANSLATIONS;

export const ARABIC_TO_ENUM: Record<string, Record<string, string>> = {};
for (const [enumName, mapping] of Object.entries(ENUM_TRANSLATIONS)) {
  ARABIC_TO_ENUM[enumName] = {};
  for (const [value, labels] of Object.entries(mapping)) {
    ARABIC_TO_ENUM[enumName][labels.ar] = value;
  }
}

export function getEnumArabicLabel(enumName: string, value: string): string {
  const mapping = (ENUM_TRANSLATIONS as Record<string, Record<string, { ar: string; en: string }>>)[enumName];
  if (!mapping) return value;
  return mapping[value]?.ar ?? value;
}

export function getEnumEnglishLabel(enumName: string, value: string): string {
  const mapping = (ENUM_TRANSLATIONS as Record<string, Record<string, { ar: string; en: string }>>)[enumName];
  if (!mapping) return value;
  return mapping[value]?.en ?? value;
}

export function convertArabicToEnum(enumName: string, arabicValue: string): string {
  return ARABIC_TO_ENUM[enumName]?.[arabicValue] ?? arabicValue;
}

export function getEnumOptions(enumName: string): { value: string; labelAr: string; labelEn: string }[] {
  const mapping = (ENUM_TRANSLATIONS as Record<string, Record<string, { ar: string; en: string }>>)[enumName];
  if (!mapping) return [];
  return Object.entries(mapping).map(([value, labels]) => ({
    value,
    labelAr: labels.ar,
    labelEn: labels.en,
  }));
}

const DATE_FIELDS = [
  "createdAt",
  "updatedAt",
  "arrivalDate",
  "transferDate",
  "date",
  "scheduledDate",
  "resultDate",
  "enrolledAt",
  "distributedAt",
  "endedAt",
  "distributedAt",
];

const arabicDateFormatter = new Intl.DateTimeFormat("ar-EG", {
  year: "numeric",
  month: "long",
  day: "numeric",
});

function formatArabicDate(value: unknown): string | null {
  if (!value) return null;
  const date = new Date(value as string);
  if (Number.isNaN(date.getTime())) return null;
  return arabicDateFormatter.format(date);
}

const ENUM_FIELD_MAP: Record<string, string> = {
  religion: "Religion",
  maritalStatus: "MaritalStatus",
  economicStatus: "EconomicStatus",

  clinic: "ClinicType",
  role: "UserRole",
  userType: "UserType",
  readingLevel: "LiteracyLevel",
  writingLevel: "LiteracyLevel",
  readingWritingLevel: "LiteracyLevel",
  enrollmentStatus: "LiteracyEnrollmentStatus",
};

const AMBIGUOUS_FIELDS: Record<string, (obj: Record<string, unknown>) => string> = {
  type: (obj) => {
    if ("unitId" in obj) return "SubUnitType";
    return "SubUnitType";
  },
  status: (obj) => {
    if ("expectedCount" in obj || "endedAt" in obj || "year" in obj) return "PhaseStatus";
    if ("updatedBy" in obj || "soldierId" in obj) return "SecurityStatus";
    return "PhaseStatus";
  },
};

export function enrichEnumLabels<T>(data: T): T {
  if (data instanceof Date) {
    return data;
  }

  if (Array.isArray(data)) {
    return data.map((item) => enrichEnumLabels(item)) as T;
  }

  if (data && typeof data === "object") {
    const obj = data as Record<string, unknown>;
    const result: Record<string, unknown> = { ...obj };

    // Handle paginated results: { data: [...], meta: {...} }
    if ("data" in obj && "meta" in obj && Array.isArray(obj.data)) {
      result.data = (obj.data as unknown[]).map((item) => enrichEnumLabels(item));
      return result as T;
    }

    // Add Arabic label fields alongside original enum values
    for (const [field, enumName] of Object.entries(ENUM_FIELD_MAP)) {
      if (field in obj && typeof obj[field] === "string") {
        const val = obj[field] as string;
        const arLabel = getEnumArabicLabel(enumName, val);
        if (arLabel !== val) {
          result[`${field}Ar`] = arLabel;
        }
      }
    }

    // Handle ambiguous fields with context resolution
    for (const [field, resolver] of Object.entries(AMBIGUOUS_FIELDS)) {
      if (field in obj && typeof obj[field] === "string" && !(`${field}Ar` in result)) {
        const val = obj[field] as string;
        const enumName = resolver(obj);
        const arLabel = getEnumArabicLabel(enumName, val);
        if (arLabel !== val) {
          result[`${field}Ar`] = arLabel;
        }
      }
    }

    // Add Arabic formatted date strings
    for (const field of DATE_FIELDS) {
      if (field in obj && obj[field] != null) {
        const formatted = formatArabicDate(obj[field]);
        if (formatted) {
          result[`${field}Ar`] = formatted;
        }
      }
    }

    // Recurse into nested objects
    for (const [key, value] of Object.entries(result)) {
      if (key !== "data" && value && typeof value === "object" && !Array.isArray(value)) {
        result[key] = enrichEnumLabels(value);
      }
    }

    return result as T;
  }

  return data;
}
