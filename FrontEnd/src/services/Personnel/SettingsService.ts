import { authService } from "@/services/authService";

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

  const text = await res.text();
  if (!text) {
    return undefined as T;
  }

  return JSON.parse(text);
};

export interface PersonnelSettingItem {
  id: number;
  name: string;
  createdAt?: string;
}

export type Weapon = PersonnelSettingItem;
export type Specialization = PersonnelSettingItem;
export type TransferUnit = PersonnelSettingItem;

export interface PersonnelSettingsListResponse<T extends PersonnelSettingItem> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export interface GetPersonnelSettingsParams {
  page?: number;
  limit?: number;
  search?: string;
}

const buildQuery = (params?: GetPersonnelSettingsParams) => {
  const searchParams = new URLSearchParams();

  if (params?.page) searchParams.append("page", String(params.page));
  if (params?.limit) searchParams.append("limit", String(params.limit));
  if (params?.search) searchParams.append("search", params.search);

  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : "";
};

const toListResponse = <T extends PersonnelSettingItem>(
  response: PersonnelSettingsListResponse<T> | T[],
  fallbackLimit = 100000,
): PersonnelSettingsListResponse<T> => {
  if (Array.isArray(response)) {
    return {
      data: response,
      total: response.length,
      page: 1,
      limit: fallbackLimit,
    };
  }

  return response;
};

const getSettingsList = async <T extends PersonnelSettingItem>(
  endpoint: string,
  params: GetPersonnelSettingsParams | undefined,
  fallbackMessage: string,
) => {
  const response = await fetch(`${BASE_URL}${endpoint}${buildQuery(params)}`, {
    method: "GET",
    headers: authHeaders(),
  });

  const data = await handleResponse<PersonnelSettingsListResponse<T> | T[]>(response, fallbackMessage);
  return toListResponse<T>(data, params?.limit);
};

const createSettingItem = async <T extends PersonnelSettingItem>(
  endpoint: string,
  name: string,
  fallbackMessage: string,
) => {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ name }),
  });

  return handleResponse<T>(response, fallbackMessage);
};

const deleteSettingItem = async <T extends PersonnelSettingItem>(
  endpoint: string,
  id: number,
  fallbackMessage: string,
) => {
  const response = await fetch(`${BASE_URL}${endpoint}/${id}`, {
    method: "DELETE",
    headers: authHeaders(),
  });

  return handleResponse<T>(response, fallbackMessage);
};

export const personnelSettingsService = {
  getWeapons(params?: GetPersonnelSettingsParams): Promise<PersonnelSettingsListResponse<Weapon>> {
    return getSettingsList<Weapon>("personnel/weapons/all", params, "Failed to fetch weapons");
  },

  createWeapon(name: string): Promise<Weapon> {
    return createSettingItem<Weapon>("personnel/weapons", name, "Failed to create weapon");
  },

  deleteWeapon(id: number): Promise<Weapon> {
    return deleteSettingItem<Weapon>("personnel/weapons", id, "Failed to delete weapon");
  },

  getSpecializations(params?: GetPersonnelSettingsParams): Promise<PersonnelSettingsListResponse<Specialization>> {
    return getSettingsList<Specialization>("personnel/specializations/all", params, "Failed to fetch specializations");
  },

  createSpecialization(name: string): Promise<Specialization> {
    return createSettingItem<Specialization>("personnel/specializations", name, "Failed to create specialization");
  },

  deleteSpecialization(id: number): Promise<Specialization> {
    return deleteSettingItem<Specialization>("personnel/specializations", id, "Failed to delete specialization");
  },

  getTransferUnits(params?: GetPersonnelSettingsParams): Promise<PersonnelSettingsListResponse<TransferUnit>> {
    return getSettingsList<TransferUnit>("personnel/transfer-units/all", params, "Failed to fetch transfer units");
  },

  createTransferUnit(name: string): Promise<TransferUnit> {
    return createSettingItem<TransferUnit>("personnel/transfer-units", name, "Failed to create transfer unit");
  },

  async bulkCreateTransferUnits(names: string[]): Promise<TransferUnit[]> {
    const response = await fetch(`${BASE_URL}personnel/transfer-units/bulk`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({ names }),
    });

    return handleResponse<TransferUnit[]>(response, "Failed to import transfer units");
  },

  deleteTransferUnit(id: number): Promise<TransferUnit> {
    return deleteSettingItem<TransferUnit>("personnel/transfer-units", id, "Failed to delete transfer unit");
  },
};
