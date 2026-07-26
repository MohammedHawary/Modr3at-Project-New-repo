import { authService } from "../authService";

const BASE_URL = import.meta.env.VITE_BASE_URL;

const authHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${authService.getToken()}`,
});

const handleResponse = async <T>(res: Response, fallbackMessage: string): Promise<T> => {
  if (!res.ok) {
    let errorMessage = fallbackMessage;

    try {
      const error = await res.json();
      errorMessage = error.message || errorMessage;
    } catch {
      errorMessage = fallbackMessage;
    }

    throw new Error(errorMessage);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json();
};

export const MEDICAL_SETTINGS_KEYS = [
  "specialties",
  "hospitals",
  "visitResults",
  "internalVisitResults",
  "internalMedicalStatuses",
  "dismissalReasons",
  "dismissalResults",
] as const;

export type MedicalSettingsApiKey = (typeof MEDICAL_SETTINGS_KEYS)[number];

export interface MedicalSettingRecord {
  key: MedicalSettingsApiKey;
  items: string[];
  updatedAt: string;
}

export const MedicalSettingsService = {
  async getAll() {
    return handleResponse<MedicalSettingRecord[]>(
      await fetch(`${BASE_URL}medical-settings`, {
        headers: authHeaders(),
      }),
      "فشل تحميل إعدادات الطبية",
    );
  },

  async update(key: MedicalSettingsApiKey, items: string[]) {
    return handleResponse<MedicalSettingRecord>(
      await fetch(`${BASE_URL}medical-settings/${key}`, {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify({ items }),
      }),
      "فشل حفظ إعدادات الطبية",
    );
  },

  async deleteItem(key: MedicalSettingsApiKey, item: string) {
    return handleResponse<MedicalSettingRecord>(
      await fetch(`${BASE_URL}medical-settings/${key}`, {
        method: "DELETE",
        headers: authHeaders(),
        body: JSON.stringify({ item }),
      }),
      "فشل حذف العنصر من إعدادات الطبية",
    );
  },
};
