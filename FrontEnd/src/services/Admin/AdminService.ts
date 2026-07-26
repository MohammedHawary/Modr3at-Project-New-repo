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
      errorMessage = error.message || fallbackMessage;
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

const buildUsersQuery = (params?: { type?: "SYSTEM" | "UNIT"; search?: string }) => {
  const searchParams = new URLSearchParams();

  if (params?.type) {
    searchParams.set("type", params.type);
  }

  if (params?.search?.trim()) {
    searchParams.set("search", params.search.trim());
  }

  const query = searchParams.toString();
  return query ? `?${query}` : "";
};

export interface ApiUser {
  id: number | string;
  militaryId: string;
  username: string;
  label: string;
  role: string;
  userType: string;
  unitId: number | string | null;
  createdAt?: string;
  updatedAt?: string;
  jwtVersion?: number;
  unit?: {
    id: number | string;
    name?: string;
  } | null;
}

export interface UsersResponse {
  data: ApiUser[];
  meta?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
  };
}

export interface CreateUserBody {
  militaryId: string;
  username: string;
  label: string;
  password: string;
  role: string;
  userType: "SYSTEM" | "UNIT";
  unitId?: number | string;
}

export interface UpdateUserBody {
  militaryId?: string;
  label?: string;
  password?: string;
  role?: string;
  userType?: "SYSTEM" | "UNIT";
  unitId?: number | string;
}

export const adminService = {
  getUsers: async (params?: { type?: "SYSTEM" | "UNIT"; search?: string }): Promise<UsersResponse> => {
    const res = await fetch(`${BASE_URL}users${buildUsersQuery(params)}`, {
      method: "GET",
      headers: authHeaders(),
    });

    return handleResponse<UsersResponse>(res, "Failed to fetch users");
  },

  getUserById: async (id: string | number): Promise<ApiUser> => {
    const res = await fetch(`${BASE_URL}users/${id}`, {
      method: "GET",
      headers: authHeaders(),
    });

    return handleResponse<ApiUser>(res, "Failed to fetch user");
  },

  createUser: async (body: CreateUserBody): Promise<ApiUser> => {
    const res = await fetch(`${BASE_URL}users`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(body),
    });

    return handleResponse<ApiUser>(res, "Failed to create user");
  },

  updateUser: async (id: string | number, body: UpdateUserBody): Promise<ApiUser> => {
    const res = await fetch(`${BASE_URL}users/${id}`, {
      method: "PATCH",
      headers: authHeaders(),
      body: JSON.stringify(body),
    });

    return handleResponse<ApiUser>(res, "Failed to update user");
  },

  deleteUser: async (id: string | number): Promise<void> => {
    const res = await fetch(`${BASE_URL}users/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });

    return handleResponse<void>(res, "Failed to delete user");
  },
};
