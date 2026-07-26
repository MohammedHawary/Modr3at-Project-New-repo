import { authService } from "../authService";

const BASE_URL = import.meta.env.VITE_BASE_URL;

const authHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${authService.getToken()}`,
});

const handleResponse = async <T>(
  res: Response,
  fallbackMessage: string,
): Promise<T> => {
  if (!res.ok) {
    let errorMessage = fallbackMessage;

    try {
      const error = await res.json();
      errorMessage = error.message || fallbackMessage;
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

const buildQuery = (params?: Record<string, string | number | undefined>) => {
  if (!params) return "";

  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    searchParams.append(key, String(value));
  });

  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : "";
};

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export interface PunishmentType {
  id: number;
  name: string;
  sortOrder: number;
  createdAt?: string;
}

export interface PunishmentRecord {
  id: number;
  soldierId: number;
  soldierName: string;
  militaryNumber: string;
  punishmentTypeId: number;
  punishmentTypeName: string;
  reason: string;
  notes?: string | null;
  date: string;
  createdAt: string;
}

export interface PunishmentTypesResponse {
  data: PunishmentType[];
  meta: PaginationMeta;
}

export interface PunishmentRecordsResponse {
  data: PunishmentRecord[];
  meta: PaginationMeta;
  stats: {
    uniqueSoldiers: number;
  };
}

export interface GetPunishmentTypesParams {
  page?: number;
  limit?: number;
}

export interface GetPunishmentRecordsParams {
  page?: number;
  limit?: number;
  soldierId?: number;
  unitId?: string | number;
  phaseId?: string | number;
  punishmentTypeId?: string | number;
  search?: string;
}

export interface CreatePunishmentTypePayload {
  name: string;
  sortOrder?: number;
}

export interface UpdatePunishmentTypePayload {
  name?: string;
  sortOrder?: number;
}

export interface CreatePunishmentRecordPayload {
  soldierId: number;
  punishmentTypeId: number;
  reason: string;
  date: string;
  notes?: string;
}

export interface UpdatePunishmentRecordPayload {
  punishmentTypeId?: number;
  reason?: string;
  date?: string;
  notes?: string;
}

export const unitsPunishmentService = {
  async getPunishmentTypes(
    params?: GetPunishmentTypesParams,
  ): Promise<PunishmentTypesResponse> {
    const res = await fetch(
      `${BASE_URL}punishment-types${buildQuery(params)}`,
      {
        method: "GET",
        headers: authHeaders(),
      },
    );

    return handleResponse<PunishmentTypesResponse>(
      res,
      "Failed to fetch punishment types",
    );
  },

  async createPunishmentType(
    payload: CreatePunishmentTypePayload,
  ): Promise<PunishmentType> {
    const res = await fetch(`${BASE_URL}punishment-types`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });

    return handleResponse<PunishmentType>(
      res,
      "Failed to create punishment type",
    );
  },

  async updatePunishmentType(
    id: number,
    payload: UpdatePunishmentTypePayload,
  ): Promise<PunishmentType> {
    const res = await fetch(`${BASE_URL}punishment-types/${id}`, {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });

    return handleResponse<PunishmentType>(
      res,
      "Failed to update punishment type",
    );
  },

  async deletePunishmentType(id: number): Promise<void> {
    const res = await fetch(`${BASE_URL}punishment-types/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });

    return handleResponse<void>(res, "Failed to delete punishment type");
  },

  async getPunishmentRecords(
    params?: GetPunishmentRecordsParams,
  ): Promise<PunishmentRecordsResponse> {
    const res = await fetch(
      `${BASE_URL}punishment-records${buildQuery(params)}`,
      {
        method: "GET",
        headers: authHeaders(),
      },
    );

    return handleResponse<PunishmentRecordsResponse>(
      res,
      "Failed to fetch punishment records",
    );
  },

  async createPunishmentRecord(
    payload: CreatePunishmentRecordPayload,
  ): Promise<PunishmentRecord> {
    const res = await fetch(`${BASE_URL}punishment-records`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });

    return handleResponse<PunishmentRecord>(
      res,
      "Failed to create punishment record",
    );
  },

  async updatePunishmentRecord(
    id: number,
    payload: UpdatePunishmentRecordPayload,
  ): Promise<PunishmentRecord> {
    const res = await fetch(`${BASE_URL}punishment-records/${id}`, {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });

    return handleResponse<PunishmentRecord>(
      res,
      "Failed to update punishment record",
    );
  },

  async deletePunishmentRecord(id: number): Promise<void> {
    const res = await fetch(`${BASE_URL}punishment-records/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });

    return handleResponse<void>(res, "Failed to delete punishment record");
  },
};
