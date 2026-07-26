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

export interface Barracks {
  id: string;
  subUnitId: string;
  name: string;
  capacity: number;
  brokenBeds: number;
  brokenLockers: number;
  items: BarracksResourceItem[];
  usableCapacity: number;
  occupiedCount: number;
  availableCapacity: number;
  createdAt: string;
}

export interface BarracksResourceItem {
  id?: string;
  barracksId?: string;
  name: string;
  totalCount?: number;
  workingCount: number;
  brokenCount: number;
  sortOrder?: number;
}

export interface BarracksListMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export interface BarracksListResponse {
  data: Barracks[];
  meta: BarracksListMeta;
}

export interface CreateBarracksPayload {
  subUnitId: string;
  name: string;
  capacity: number;
  brokenBeds: number;
  brokenLockers: number;
  items?: BarracksResourceItem[];
}

export interface UpdateBarracksPayload {
  subUnitId?: string;
  name?: string;
  capacity?: number;
  brokenBeds?: number;
  brokenLockers?: number;
  items?: BarracksResourceItem[];
}

export interface GetBarracksParams {
  subUnitId?: string;
  phaseId?: string;
  search?: string;
  limit?: number;
  page?: number;
}

const buildQuery = (params?: GetBarracksParams) => {
  const searchParams = new URLSearchParams();

  if (!params) return "";

  if (params.subUnitId) searchParams.append("subUnitId", params.subUnitId);
  if (params.phaseId) searchParams.append("phaseId", params.phaseId);
  if (params.search) searchParams.append("search", params.search);
  if (typeof params.limit === "number") searchParams.append("limit", String(params.limit));
  if (typeof params.page === "number") searchParams.append("page", String(params.page));

  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : "";
};

const sanitizeResourceItems = (items?: BarracksResourceItem[]) =>
  items?.map(({ name, totalCount, workingCount, brokenCount, sortOrder }) => ({
    name,
    totalCount,
    workingCount,
    brokenCount,
    sortOrder,
  }));

export const adminBarracksService = {
  async getBarracks(params?: GetBarracksParams): Promise<BarracksListResponse> {
    const res = await fetch(`${BASE_URL}barracks${buildQuery(params)}`, {
      method: "GET",
      headers: authHeaders(),
    });

    return handleResponse<BarracksListResponse>(res, "Failed to fetch barracks");
  },

  async getBarracksById(id: string): Promise<Barracks> {
    const res = await fetch(`${BASE_URL}barracks/${id}`, {
      method: "GET",
      headers: authHeaders(),
    });

    return handleResponse<Barracks>(res, "Failed to fetch barracks details");
  },

  async createBarracks(payload: CreateBarracksPayload): Promise<Barracks> {
    const res = await fetch(`${BASE_URL}barracks`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({ ...payload, items: sanitizeResourceItems(payload.items) }),
    });

    return handleResponse<Barracks>(res, "Failed to create barracks");
  },

  async updateBarracks(id: string, payload: UpdateBarracksPayload): Promise<Barracks> {
    const res = await fetch(`${BASE_URL}barracks/${id}`, {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify({ ...payload, items: sanitizeResourceItems(payload.items) }),
    });

    return handleResponse<Barracks>(res, "Failed to update barracks");
  },

  async deleteBarracks(id: string): Promise<void> {
    const res = await fetch(`${BASE_URL}barracks/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });

    return handleResponse<void>(res, "Failed to delete barracks");
  },
};
