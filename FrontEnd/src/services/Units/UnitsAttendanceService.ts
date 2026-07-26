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

export interface AttendanceType {
  id: string;
  name: string;
  affectsStrength: boolean;
  color: string;
  sortOrder: number;
  parentId?: string | null;
  createdAt: string;
}

export interface AttendanceTypesMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export interface AttendanceTypesResponse {
  data: AttendanceType[];
  meta: AttendanceTypesMeta;
}

export interface GetAttendanceTypesParams {
  page?: number;
  limit?: number;
  search?: string;
}

export interface CreateAttendanceTypePayload {
  name: string;
  affectsStrength: boolean;
  color: string;
  sortOrder: number;
}

export interface UpdateAttendanceTypePayload {
  name?: string;
  affectsStrength?: boolean;
  color?: string;
  sortOrder?: number;
}

export interface CreateSubAttendanceTypePayload {
  name: string;
  color: string;
  sortOrder: number;
  attendanceTypeId: string | number;
}

export interface UpdateSubAttendanceTypePayload {
  name?: string;
  color?: string;
  sortOrder?: number;
  attendanceTypeId?: string | number;
}

const buildQuery = (params?: GetAttendanceTypesParams) => {
  const searchParams = new URLSearchParams();

  if (!params) return "";

  if (typeof params.page === "number") searchParams.append("page", String(params.page));
  if (typeof params.limit === "number") searchParams.append("limit", String(params.limit));
  if (params.search) searchParams.append("search", params.search);

  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : "";
};

export const unitsAttendanceService = {
  async getAttendanceTypes(params?: GetAttendanceTypesParams): Promise<AttendanceTypesResponse> {
    const res = await fetch(`${BASE_URL}attendance-types${buildQuery(params)}`, {
      method: "GET",
      headers: authHeaders(),
    });

    return handleResponse<AttendanceTypesResponse>(res, "Failed to fetch attendance types");
  },

  async getAttendanceTypeById(id: string): Promise<AttendanceType> {
    const res = await fetch(`${BASE_URL}attendance-types/${id}`, {
      method: "GET",
      headers: authHeaders(),
    });

    return handleResponse<AttendanceType>(res, "Failed to fetch attendance type details");
  },

  async createAttendanceType(payload: CreateAttendanceTypePayload): Promise<AttendanceType> {
    const res = await fetch(`${BASE_URL}attendance-types`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });

    return handleResponse<AttendanceType>(res, "Failed to create attendance type");
  },

  async createSubAttendanceType(payload: CreateSubAttendanceTypePayload): Promise<AttendanceType> {
    const res = await fetch(`${BASE_URL}sub-attendance-types`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });

    return handleResponse<AttendanceType>(res, "Failed to create sub attendance type");
  },

  async updateAttendanceType(id: string, payload: UpdateAttendanceTypePayload): Promise<AttendanceType> {
    const res = await fetch(`${BASE_URL}attendance-types/${id}`, {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });

    return handleResponse<AttendanceType>(res, "Failed to update attendance type");
  },

  async updateSubAttendanceType(id: string, payload: UpdateSubAttendanceTypePayload): Promise<AttendanceType> {
    const res = await fetch(`${BASE_URL}sub-attendance-types/${id}`, {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });

    return handleResponse<AttendanceType>(res, "Failed to update sub attendance type");
  },

  async deleteAttendanceType(id: string): Promise<void> {
    const res = await fetch(`${BASE_URL}attendance-types/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });

    return handleResponse<void>(res, "Failed to delete attendance type");
  },

  async deleteSubAttendanceType(id: string): Promise<void> {
    const res = await fetch(`${BASE_URL}sub-attendance-types/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });

    return handleResponse<void>(res, "Failed to delete sub attendance type");
  },
};
