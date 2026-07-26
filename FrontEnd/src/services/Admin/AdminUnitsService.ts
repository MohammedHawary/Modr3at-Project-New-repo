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
      // Ignore if no JSON body
    }
    throw new Error(errorMessage);
  }
  if (res.status === 204) {
    return undefined as T;
  }
  return res.json();
};

export interface SubUnit {
  id: string;
  unitId: string;
  name: string;
  type: string;
  commander?: string;
  description?: string;
}

export interface Unit {
  id: string;
  name: string;
  commander?: string;
  description?: string;
  subUnits: SubUnit[];
}

export interface UnitsResponse {
  data: Unit[];
  total: number;
  page: number;
  limit: number;
}

export interface UnitsQueryParams {
  page?: number;
  limit?: number;
  search?: string;
}

export interface CreateUnitBody {
  name: string;
  commander?: string;
  description?: string;
}

export interface CreateSubUnitBody {
  name: string;
  type: string;
  commander?: string;
  description?: string;
}

export const adminUnitsService = {
  getUnits: async (params: UnitsQueryParams = {}): Promise<UnitsResponse> => {
    const query = new URLSearchParams();

    if (params.page !== undefined) query.set("page", String(params.page));
    if (params.limit !== undefined) query.set("limit", String(params.limit));
    if (params.search !== undefined && params.search.trim()) {
      query.set("search", params.search.trim());
    }

    const res = await fetch(`${BASE_URL}units${query.toString() ? `?${query.toString()}` : ""}`, {
      method: "GET",
      headers: authHeaders(),
    });
    return handleResponse<UnitsResponse>(res, "Failed to fetch units");
  },

  getSubUnitsByUnitId: async (unitId: string): Promise<SubUnit[]> => {
    const res = await fetch(`${BASE_URL}units/${unitId}/sub-units`, {
      method: "GET",
      headers: authHeaders(),
    });

    return handleResponse<SubUnit[]>(res, "Failed to fetch sub-units");
  },

  createUnit: async (body: CreateUnitBody): Promise<Unit> => {
    const res = await fetch(`${BASE_URL}units`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(body),
    });
    return handleResponse<Unit>(res, "Failed to create unit");
  },

  updateUnit: async (id: string, body: Partial<CreateUnitBody>): Promise<Unit> => {
    const res = await fetch(`${BASE_URL}units/${id}`, {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify(body),
    });
    return handleResponse<Unit>(res, "Failed to update unit");
  },

  deleteUnit: async (id: string): Promise<void> => {
    const res = await fetch(`${BASE_URL}units/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    return handleResponse<void>(res, "Failed to delete unit");
  },

  createSubUnit: async (unitId: string, body: CreateSubUnitBody): Promise<SubUnit> => {
    const res = await fetch(`${BASE_URL}units/${unitId}/sub-units`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(body),
    });
    return handleResponse<SubUnit>(res, "Failed to create sub-unit");
  },

  updateSubUnit: async (id: string, body: Partial<CreateSubUnitBody>): Promise<SubUnit> => {
    const res = await fetch(`${BASE_URL}sub-units/${id}`, {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify(body),
    });
    return handleResponse<SubUnit>(res, "Failed to update sub-unit");
  },

  deleteSubUnit: async (id: string): Promise<void> => {
    const res = await fetch(`${BASE_URL}sub-units/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    return handleResponse<void>(res, "Failed to delete sub-unit");
  },
};
