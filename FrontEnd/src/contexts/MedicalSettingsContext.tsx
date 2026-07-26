import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
} from "react";
import {
  MedicalSettingsService,
  type MedicalSettingsApiKey,
} from "@/services/Medical/MedicalSettingsService";
import { FIXED_DISMISSAL_RESULTS } from "@/constants/medicalSettings";

interface MedicalSettings {
  specialties: string[];
  hospitals: string[];
  visitResults: string[];
  internalVisitResults: string[];
  internalMedicalStatuses: string[];
  dismissalReasons: string[];
  dismissalResults: string[];
  serumTypes: string[];
}

interface MedicalSettingsContextType {
  settings: MedicalSettings;
  loadSettings: () => Promise<void>;
  addItem: (key: keyof MedicalSettings, item: string) => Promise<void>;
  removeItem: (key: keyof MedicalSettings, item: string) => Promise<void>;
  reorderItems: (key: keyof MedicalSettings, items: string[]) => Promise<void>;
}

type EditableMedicalSettingsKey = Exclude<keyof MedicalSettings, "serumTypes">;

const DEFAULTS: MedicalSettings = {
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
  dismissalReasons: [
    "حالة نفسية",
    "إصابة مزمنة",
    "مرض مزمن",
    "عدم لياقة طبية",
    "إعاقة",
    "أخرى",
  ],
  dismissalResults: ["لائق", "غير لائق"],
  serumTypes: [
    "التيتانوس",
    "الأنفلونزا",
    "الالتهاب الكبدي",
    "الحمى الشوكية",
    "كورونا",
    "أخرى",
  ],
};

const MedicalSettingsContext = createContext<MedicalSettingsContextType | null>(
  null,
);

export const MedicalSettingsProvider = ({
  children,
  autoLoad = true,
}: {
  children: ReactNode;
  autoLoad?: boolean;
}) => {
  const [settings, setSettings] = useState<MedicalSettings>(DEFAULTS);

  const loadSettings = useCallback(async () => {
    const data = await MedicalSettingsService.getAll();
    if (data.length > 0) {
      const loaded: Partial<MedicalSettings> = {};
      data.forEach((row) => {
        loaded[row.key as keyof MedicalSettings] =
          row.items as unknown as string[];
      });
      setSettings((prev) => ({ ...prev, ...loaded }));
    }
  }, []);

  useEffect(() => {
    if (!autoLoad) {
      return;
    }

    void loadSettings();
  }, [autoLoad, loadSettings]);

  const saveKey = async (key: EditableMedicalSettingsKey, items: string[]) => {
    await MedicalSettingsService.update(key as MedicalSettingsApiKey, items);
  };

  const addItem = async (key: keyof MedicalSettings, item: string) => {
    if (key === "serumTypes") return;
    if (!item.trim() || settings[key].includes(item.trim())) return;
    const newItems = [...settings[key], item.trim()];
    const previousItems = settings[key];
    setSettings((prev) => ({ ...prev, [key]: newItems }));
    try {
      await saveKey(key as EditableMedicalSettingsKey, newItems);
    } catch (error) {
      setSettings((prev) => ({ ...prev, [key]: previousItems }));
      throw error;
    }
  };

  const removeItem = async (key: keyof MedicalSettings, item: string) => {
    if (key === "serumTypes") return;
    if (key === "dismissalResults" && FIXED_DISMISSAL_RESULTS.includes(item))
      return;
    const newItems = settings[key].filter((i) => i !== item);
    const previousItems = settings[key];
    setSettings((prev) => ({ ...prev, [key]: newItems }));
    try {
      await MedicalSettingsService.deleteItem(key as MedicalSettingsApiKey, item);
    } catch (error) {
      setSettings((prev) => ({ ...prev, [key]: previousItems }));
      throw error;
    }
  };

  const reorderItems = async (key: keyof MedicalSettings, items: string[]) => {
    if (key === "serumTypes") return;
    const previousItems = settings[key];
    setSettings((prev) => ({ ...prev, [key]: items }));
    try {
      await saveKey(key as EditableMedicalSettingsKey, items);
    } catch (error) {
      setSettings((prev) => ({ ...prev, [key]: previousItems }));
      throw error;
    }
  };

  return (
    <MedicalSettingsContext.Provider
      value={{ settings, loadSettings, addItem, removeItem, reorderItems }}
    >
      {children}
    </MedicalSettingsContext.Provider>
  );
};

export const useMedicalSettings = () => {
  const ctx = useContext(MedicalSettingsContext);
  if (!ctx)
    throw new Error(
      "useMedicalSettings must be used within MedicalSettingsProvider",
    );
  return ctx;
};
