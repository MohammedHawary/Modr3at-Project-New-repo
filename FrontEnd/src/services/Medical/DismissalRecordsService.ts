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

export interface DismissalRecordItem {
  id: number;
  soldierId: number;
  scheduledDate: string;
  reason: string;
  result: string | null;
  resultDate: string | null;
  notes: string | null;
  createdAt: string;
}

export interface DismissalRecordsListResponse {
  data: DismissalRecordItem[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
  };
}

export interface GetDismissalRecordsParams {
  page?: number;
  limit?: number;
  soldierId?: string | number;
  phaseId?: string | number;
  resultStatus?: "pending" | "done" | "all";
  search?: string;
}

const buildQuery = (params?: GetDismissalRecordsParams) => {
  const searchParams = new URLSearchParams();
  searchParams.append("page", String(params?.page ?? 1));
  searchParams.append("limit", String(params?.limit ?? 10));
  if (params?.soldierId) searchParams.append("soldierId", String(params.soldierId));
  if (params?.phaseId) searchParams.append("phaseId", String(params.phaseId));
  if (params?.resultStatus && params.resultStatus !== "all") searchParams.append("resultStatus", params.resultStatus);
  if (params?.search?.trim()) searchParams.append("search", params.search.trim());
  return `?${searchParams.toString()}`;
};

export const DismissalRecordsService = {
  async getAll(pageOrParams: number | GetDismissalRecordsParams = 1, limit = 10) {
    const query = typeof pageOrParams === "number"
      ? buildQuery({ page: pageOrParams, limit })
      : buildQuery(pageOrParams);
    const response = await handleResponse<DismissalRecordsListResponse>(
      await fetch(`${BASE_URL}dismissal-records${query}`, {
        headers: authHeaders(),
      }),
      "فشل تحميل سجلات لجنة الرفت",
    );

    return {
      ...response,
      data: response.data.map((record) => ({
        id: String(record.id),
        soldierId: String(record.soldierId),
        scheduledDate: String(record.scheduledDate).slice(0, 10),
        reason: record.reason,
        result: record.result || undefined,
        resultDate: record.resultDate ? String(record.resultDate).slice(0, 10) : undefined,
        notes: record.notes || undefined,
        createdAt: record.createdAt,
      })),
    };
  },

  async create(payload: { soldierId: string | number; scheduledDate: string; reason: string; notes?: string }) {
    return handleResponse(
      await fetch(`${BASE_URL}dismissal-records`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ ...payload, soldierId: Number(payload.soldierId) }),
      }),
      "فشل تسجيل لجنة الرفت",
    );
  },

  async update(id: string | number, payload: Record<string, unknown>) {
    return handleResponse(
      await fetch(`${BASE_URL}dismissal-records/${id}`, {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify(payload),
      }),
      "فشل تعديل لجنة الرفت",
    );
  },

  async delete(id: string | number) {
    return handleResponse<void>(
      await fetch(`${BASE_URL}dismissal-records/${id}`, {
        method: "DELETE",
        headers: authHeaders(),
      }),
      "فشل حذف لجنة الرفت",
    );
  },
};
