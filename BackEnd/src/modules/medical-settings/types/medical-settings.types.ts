export const MEDICAL_SETTINGS_KEYS = [
  "specialties",
  "hospitals",
  "visitResults",
  "internalVisitResults",
  "internalMedicalStatuses",
  "dismissalReasons",
  "dismissalResults",
] as const;

export type MedicalSettingsKey = (typeof MEDICAL_SETTINGS_KEYS)[number];

export const MEDICAL_SETTINGS_DEFAULT_ITEMS: Record<MedicalSettingsKey, string[]> = {
  specialties: [
    "باطنة",
    "عظام",
    "جلدية",
    "عيون",
    "أنف وأذن",
    "أسنان",
    "جراحة",
    "مخ وأعصاب",
    "صدر",
    "قلب",
    "مسالك بولية",
    "نفسية",
    "أخرى",
  ],
  hospitals: [
    "المستشفى العسكري",
    "مستشفى الجلاء",
    "مستشفى القبة",
    "مستشفى المعاده",
    "مستشفى الحلمية",
    "مستشفى طابا",
    "مستشفى كوبري القبة",
    "مستشفى الهايكستب",
    "أخرى",
  ],
  visitResults: [
    "راحة من الخدمات والطوابير",
    "راحة أسبوع",
    "راحة 3 أيام",
    "راحة يوم",
    "عودة للوحدة",
    "تحويل مستشفى",
    "تمارض",
    "متابعة",
    "أخرى",
  ],
  internalVisitResults: [
    "راحة من الخدمات والطوابير",
    "راحة أسبوع",
    "راحة 3 أيام",
    "راحة يوم",
    "عودة للوحدة",
    "تحويل مستشفى",
    "تمارض",
    "متابعة",
    "أخرى",
  ],
  internalMedicalStatuses: ["لائق", "غير لائق", "متابعة", "راحة", "تحويل", "أخرى"],
  dismissalReasons: ["حالة نفسية", "إصابة مزمنة", "مرض مزمن", "عدم لياقة طبية", "إعاقة", "أخرى"],
  dismissalResults: ["لائق", "غير لائق"],
};

export type MedicalSettingRecord = {
  id: number;
  key: string;
  items: unknown;
  updatedAt: Date;
};
