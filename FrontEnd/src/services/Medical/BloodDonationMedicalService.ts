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

export interface BloodDonationRecord {
  id: number;
  date: string;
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

export interface BloodDonationListResponse {
  data: BloodDonationRecord[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
  };
}

export interface CreateBloodDonationPayload {
  date: string;
  soldierIds: number[];
  notes?: string;
}

export interface UpdateBloodDonationPayload {
  date?: string;
  soldierIds?: number[];
  notes?: string;
}

export const BloodDonationMedicalService = {
  getAll: async (page = 1, limit = 100) => {
    return handleResponse<BloodDonationListResponse>(
      await fetch(
        `${BASE_URL}medical/blood-donation?page=${page}&limit=${limit}`,
        { headers: authHeaders() }
      ),
      "فشل تحميل سجلات التبرع بالدم"
    );
  },

  getById: async (id: number) => {
    return handleResponse<BloodDonationRecord>(
      await fetch(`${BASE_URL}medical/blood-donation/${id}`, {
        headers: authHeaders(),
      }),
      "فشل تحميل سجل التبرع بالدم"
    );
  },

  create: async (payload: CreateBloodDonationPayload) => {
    return handleResponse<BloodDonationRecord>(
      await fetch(`${BASE_URL}medical/blood-donation`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify(payload),
      }),
      "فشل تسجيل التبرع بالدم"
    );
  },

  update: async (id: number, payload: UpdateBloodDonationPayload) => {
    return handleResponse<BloodDonationRecord>(
      await fetch(`${BASE_URL}medical/blood-donation/${id}`, {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify(payload),
      }),
      "فشل تعديل سجل التبرع بالدم"
    );
  },

  delete: async (id: number) => {
    return handleResponse<void>(
      await fetch(`${BASE_URL}medical/blood-donation/${id}`, {
        method: "DELETE",
        headers: authHeaders(),
      }),
      "فشل حذف سجل التبرع بالدم"
    );
  },
};
