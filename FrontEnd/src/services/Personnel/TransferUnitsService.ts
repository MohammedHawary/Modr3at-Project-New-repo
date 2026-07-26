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

export interface TransferUnit {
  id: number;
  name: string;
  createdAt: string;
}

export interface TransferUnitsResponse {
  data: TransferUnit[];
  total: number;
  page: number;
  limit: number;
}

export const transferUnitsService = {
  async getTransferUnits(): Promise<TransferUnitsResponse> {
    const res = await fetch(`${BASE_URL}personnel/transfer-units?limit=100000`, {
      method: "GET",
      headers: authHeaders(),
    });

    return handleResponse<TransferUnitsResponse>(res, "Failed to fetch transfer units");
  },

  async createTransferUnit(name: string): Promise<TransferUnit> {
    const res = await fetch(`${BASE_URL}personnel/transfer-units`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({ name }),
    });

    return handleResponse<TransferUnit>(res, "Failed to create transfer unit");
  },

  async bulkCreateTransferUnits(names: string[]): Promise<TransferUnit[]> {
    const res = await fetch(`${BASE_URL}personnel/transfer-units/bulk`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({ names }),
    });

    return handleResponse<TransferUnit[]>(res, "Failed to import transfer units");
  },

  async deleteTransferUnit(id: number): Promise<TransferUnit> {
    const res = await fetch(`${BASE_URL}personnel/transfer-units/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });

    return handleResponse<TransferUnit>(res, "Failed to delete transfer unit");
  },
};
