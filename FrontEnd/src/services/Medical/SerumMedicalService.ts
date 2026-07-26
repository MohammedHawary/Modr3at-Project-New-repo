import { authService } from './../authService';

const BASE_URL = import.meta.env.VITE_BASE_URL;

const authHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${authService.getToken()}`,
});

const handleResponse = async <T>(
  res: Response,
  fallbackMessage: string
): Promise<T> => {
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

export interface SerumRecord {
  id: number;
  date: string;
  serumType?: string;
  soldierIds: number[];
  soldiers?: Array<{
    id: number;
    name: string;
    militaryNumber: string;
    unitId: number | null;
    unitName: string | null;
  }>;
  notes?: string;
  createdAt: string;
}

export interface SerumListResponse {
  data: SerumRecord[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
  };
}

export interface CreateSerumPayload {
  date: string;
  soldierIds: number[];
  notes?: string;
  serumType?: string;
}

export interface UpdateSerumPayload {
  date?: string;
  soldierIds?: number[];
  notes?: string;
  serumType?: string;
}

export const SerumMedicalService = {
  getAll: async (page = 1, limit = 50) => {
    return handleResponse<SerumListResponse>(
      await fetch(`${BASE_URL}medical/serum?page=${page}&limit=${limit}`, {
        headers: authHeaders(),
      }),
      "فشل تحميل سجلات الأمصال"
    );
  },

  getById: async (id: number) => {
    return handleResponse<SerumRecord>(
      await fetch(`${BASE_URL}medical/serum/${id}`, {
        headers: authHeaders(),
      }),
      "فشل تحميل سجل المصل"
    );
  },

  create: async (payload: CreateSerumPayload) => {
    return handleResponse<SerumRecord>(
      await fetch(`${BASE_URL}medical/serum`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify(payload),
      }),
      "فشل تسجيل المصل"
    );
  },

  update: async (id: number, payload: UpdateSerumPayload) => {
    return handleResponse<SerumRecord>(
      await fetch(`${BASE_URL}medical/serum/${id}`, {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify(payload),
      }),
      "فشل تعديل سجل المصل"
    );
  },

  delete: async (id: number) => {
    return handleResponse<void>(
      await fetch(`${BASE_URL}medical/serum/${id}`, {
        method: "DELETE",
        headers: authHeaders(),
      }),
      "فشل حذف سجل المصل"
    );
  },
};
