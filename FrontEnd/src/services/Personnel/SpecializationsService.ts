import { authService } from "@/services/authService";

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

  const text = await res.text();
  if (!text) {
    return undefined as T;
  }

  return JSON.parse(text);
};

export interface Specialization {
  id: number;
  name: string;
  createdAt: string;
}

export interface SpecializationsResponse {
  data: Specialization[];
  total: number;
  page: number;
  limit: number;
}

export interface GetSpecializationsParams {
  page?: number;
  limit?: number;
  search?: string;
}

const buildQuery = (params?: GetSpecializationsParams) => {
  const searchParams = new URLSearchParams();

  if (params?.page) searchParams.append("page", String(params.page));
  if (params?.limit) searchParams.append("limit", String(params.limit));
  if (params?.search) searchParams.append("search", params.search);

  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : "";
};

export const specializationsService = {
  async getSpecializations(params?: GetSpecializationsParams): Promise<SpecializationsResponse> {
    const res = await fetch(`${BASE_URL}personnel/specializations${buildQuery(params)}`, {
      method: "GET",
      headers: authHeaders(),
    });

    return handleResponse<SpecializationsResponse>(res, "Failed to fetch specializations");
  },

  async createSpecialization(name: string): Promise<Specialization> {
    const res = await fetch(`${BASE_URL}personnel/specializations`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({ name }),
    });

    return handleResponse<Specialization>(res, "Failed to create specialization");
  },

  async deleteSpecialization(id: number): Promise<Specialization> {
    const res = await fetch(`${BASE_URL}personnel/specializations/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });

    return handleResponse<Specialization>(res, "Failed to delete specialization");
  },
};
