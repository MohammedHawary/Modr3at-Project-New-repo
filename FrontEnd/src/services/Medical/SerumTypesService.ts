import { authService } from "./../authService";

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

export interface SerumType {
  id: number;
  name: string;
  sortOrder: number;
  createdAt: string;
}

export interface CreateSerumTypePayload {
  name: string;
  sortOrder?: number;
}

export interface UpdateSerumTypePayload {
  name?: string;
  sortOrder?: number;
}

export const SerumTypesService = {
  getAll: async () => {
    return handleResponse<SerumType[]>(
      await fetch(`${BASE_URL}serum-types`, {
        headers: authHeaders(),
      }),
      "فشل تحميل أنواع الأمصال"
    );
  },

  getById: async (id: number) => {
    return handleResponse<SerumType>(
      await fetch(`${BASE_URL}serum-types/${id}`, {
        headers: authHeaders(),
      }),
      "فشل تحميل نوع المصل"
    );
  },

  create: async (payload: CreateSerumTypePayload) => {
    return handleResponse<SerumType>(
      await fetch(`${BASE_URL}serum-types`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify(payload),
      }),
      "فشل إنشاء نوع المصل"
    );
  },

  update: async (id: number, payload: UpdateSerumTypePayload) => {
    return handleResponse<SerumType>(
      await fetch(`${BASE_URL}serum-types/${id}`, {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify(payload),
      }),
      "فشل تعديل نوع المصل"
    );
  },

  delete: async (id: number) => {
    return handleResponse<void>(
      await fetch(`${BASE_URL}serum-types/${id}`, {
        method: "DELETE",
        headers: authHeaders(),
      }),
      "فشل حذف نوع المصل"
    );
  },
};
