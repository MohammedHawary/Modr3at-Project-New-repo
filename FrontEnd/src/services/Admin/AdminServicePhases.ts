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

export type PhaseStatus = "ACTIVE" | "ENDED" | string;

export interface Phase {
  id: string;
  name: string;
  year: string;
  expectedCount: number;
  status: PhaseStatus;
  endedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
  selection_tested_count?: number;
}

export interface PhasesResponse {
  data: Phase[];
  meta?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
  };
}

export interface GetPhasesParams {
  search?: string;
  page?: number;
  limit?: number;
}

export interface CreatePhaseBody {
  name: string;
  year: string;
  status?: "ACTIVE" | "ENDED";
  expectedCount: number;
}

export interface UpdatePhaseBody {
  expectedCount?: number;
  status?: "ACTIVE" | "ENDED";
  endedAt?: Record<string, never> | string | null;
  selection_tested_count?: number;
}

const buildPhasesQuery = (params?: GetPhasesParams) => {
  const searchParams = new URLSearchParams();

  if (params?.search?.trim()) {
    searchParams.set("search", params.search.trim());
  }

  if (typeof params?.limit === "number") {
    searchParams.set("limit", String(params.limit));
  }

  if (typeof params?.page === "number") {
    searchParams.set("page", String(params.page));
  }

  const query = searchParams.toString();
  return query ? `?${query}` : "";
};

export const adminPhasesService = {
  getPhases: async (params?: GetPhasesParams): Promise<PhasesResponse> => {
    const query = buildPhasesQuery(params);

    const res = await fetch(`${BASE_URL}phases${query}`, {
      method: "GET",
      headers: authHeaders(),
    });

    return handleResponse<PhasesResponse>(res, "Failed to fetch phases");
  },

  getPhaseById: async (id: string): Promise<Phase> => {
    const res = await fetch(`${BASE_URL}phases/${id}`, {
      method: "GET",
      headers: authHeaders(),
    });

    return handleResponse<Phase>(res, "Failed to fetch phase");
  },

  createPhase: async (body: CreatePhaseBody): Promise<Phase> => {
    const res = await fetch(`${BASE_URL}phases`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(body),
    });

    return handleResponse<Phase>(res, "Failed to create phase");
  },

  updatePhase: async (id: string, body: UpdatePhaseBody): Promise<Phase> => {
    const res = await fetch(`${BASE_URL}phases/${id}`, {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify(body),
    });

    return handleResponse<Phase>(res, "Failed to update phase");
  },

  createPhaseIfAllowed: async (body: CreatePhaseBody): Promise<Phase> => {
    const res = await fetch(`${BASE_URL}phases/create-if-allowed`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(body),
    });

    return handleResponse<Phase>(res, "Failed to create phase");
  },
};
