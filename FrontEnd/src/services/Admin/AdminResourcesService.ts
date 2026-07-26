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

export interface Bathroom {
  id: string;
  subUnitId: string;
  name: string;
  toiletsTotal: number;
  toiletsBroken: number;
  urinalsTotal: number;
  urinalsBroken: number;
  sinksTotal: number;
  sinksBroken: number;
  items: BathroomResourceItem[];
  createdAt: string;
}

export interface BathroomResourceItem {
  id?: string;
  bathroomId?: string;
  name: string;
  totalCount?: number;
  workingCount: number;
  brokenCount: number;
  sortOrder?: number;
}

export interface CustomBrokenItem {
  id: string;
  subUnitId: string;
  name: string;
  total: number;
  broken: number;
  createdAt: string;
}

interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
  };
}

export interface GetResourcesParams {
  subUnitId?: string;
  search?: string;
  limit?: number;
  page?: number;
}

export interface CreateBathroomPayload {
  subUnitId: string;
  name: string;
  toiletsTotal: number;
  toiletsBroken: number;
  urinalsTotal: number;
  urinalsBroken: number;
  sinksTotal: number;
  sinksBroken: number;
  items?: BathroomResourceItem[];
}

export interface UpdateBathroomPayload extends Partial<CreateBathroomPayload> {}

export interface CreateCustomBrokenItemPayload {
  subUnitId: string;
  name: string;
  total: number;
  broken: number;
}

export interface UpdateCustomBrokenItemPayload
  extends Partial<CreateCustomBrokenItemPayload> {}

const buildQuery = (params?: GetResourcesParams) => {
  const searchParams = new URLSearchParams();

  if (!params) return "";

  if (params.subUnitId) searchParams.append("subUnitId", params.subUnitId);
  if (params.search) searchParams.append("search", params.search);
  if (typeof params.limit === "number") searchParams.append("limit", String(params.limit));
  if (typeof params.page === "number") searchParams.append("page", String(params.page));

  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : "";
};

const sanitizeBathroomResourceItems = (items?: BathroomResourceItem[]) =>
  items?.map(({ name, totalCount, workingCount, brokenCount, sortOrder }) => ({
    name,
    totalCount,
    workingCount,
    brokenCount,
    sortOrder,
  }));

export const adminResourcesService = {
  async getBathrooms(params?: GetResourcesParams): Promise<PaginatedResponse<Bathroom>> {
    const res = await fetch(`${BASE_URL}bathrooms${buildQuery(params)}`, {
      method: "GET",
      headers: authHeaders(),
    });

    return handleResponse<PaginatedResponse<Bathroom>>(res, "Failed to fetch bathrooms");
  },

  async createBathroom(payload: CreateBathroomPayload): Promise<Bathroom> {
    const res = await fetch(`${BASE_URL}bathrooms`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({ ...payload, items: sanitizeBathroomResourceItems(payload.items) }),
    });

    return handleResponse<Bathroom>(res, "Failed to create bathroom");
  },

  async updateBathroom(id: string, payload: UpdateBathroomPayload): Promise<Bathroom> {
    const res = await fetch(`${BASE_URL}bathrooms/${id}`, {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify({ ...payload, items: sanitizeBathroomResourceItems(payload.items) }),
    });

    return handleResponse<Bathroom>(res, "Failed to update bathroom");
  },

  async deleteBathroom(id: string): Promise<void> {
    const res = await fetch(`${BASE_URL}bathrooms/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });

    return handleResponse<void>(res, "Failed to delete bathroom");
  },

  async getCustomBrokenItems(
    params?: GetResourcesParams,
  ): Promise<PaginatedResponse<CustomBrokenItem>> {
    const res = await fetch(`${BASE_URL}custom-broken-items${buildQuery(params)}`, {
      method: "GET",
      headers: authHeaders(),
    });

    return handleResponse<PaginatedResponse<CustomBrokenItem>>(
      res,
      "Failed to fetch custom broken items",
    );
  },

  async createCustomBrokenItem(
    payload: CreateCustomBrokenItemPayload,
  ): Promise<CustomBrokenItem> {
    const res = await fetch(`${BASE_URL}custom-broken-items`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });

    return handleResponse<CustomBrokenItem>(res, "Failed to create custom broken item");
  },

  async updateCustomBrokenItem(
    id: string,
    payload: UpdateCustomBrokenItemPayload,
  ): Promise<CustomBrokenItem> {
    const res = await fetch(`${BASE_URL}custom-broken-items/${id}`, {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });

    return handleResponse<CustomBrokenItem>(res, "Failed to update custom broken item");
  },

  async deleteCustomBrokenItem(id: string): Promise<void> {
    const res = await fetch(`${BASE_URL}custom-broken-items/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });

    return handleResponse<void>(res, "Failed to delete custom broken item");
  },
};
