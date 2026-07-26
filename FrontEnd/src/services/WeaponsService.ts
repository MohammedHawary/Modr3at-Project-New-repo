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

  return res.json();
};

export interface Weapon {
  id: number;
  name: string;
}

export const weaponsService = {
  async getWeapons(): Promise<Weapon[]> {
    const res = await fetch(`${BASE_URL}weapons`, {
      method: "GET",
      headers: authHeaders(),
    });

    return handleResponse<Weapon[]>(res, "Failed to fetch weapons");
  },
};
