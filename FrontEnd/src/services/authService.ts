const BASE_URL = import.meta.env.VITE_BASE_URL;

// ========== Cookie Helpers ==========
const setCookie = (name: string, value: string, hours = 10) => {
  const expires = new Date();
  expires.setTime(expires.getTime() + (hours * 60 * 60 * 1000));
  
  document.cookie = `${name}=${value}; expires=${expires.toUTCString()}; path=/; SameSite=Strict`;
};

const getCookie = (name: string): string | null => {
  const match = document.cookie.match(new RegExp(`(^| )${name}=([^;]+)`));
  return match ? match[2] : null;
};

const removeCookie = (name: string) => {
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
};

// ========== Auth Headers ==========

const authHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${getCookie("accessToken")}`,
});

// ========== Interfaces ==========

export interface LoginBody {
  username: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  userType: string;
  user: {
    id: string;
    militaryId: string;
    label: string;
    role: string;
    unitId: string | null;
    unit: { id: string | number; name: string } | null;
  };
}

export interface ChangePasswordBody {
  userId: string;
  currentPassword: string;
  newPassword: string;
}

export interface MeResponse {
  id: string;
  militaryId: string;
  label: string;
  role: string;
  unitId: string | null;
  unit: { id: string | number; name: string } | null;
}
// ========== Service ==========

export const authService = {
  login: async (body: LoginBody): Promise<LoginResponse> => {
    const res = await fetch(`${BASE_URL}auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.message || "Login failed");
    }

    const data: LoginResponse = await res.json();

    setCookie("accessToken", data.accessToken);

    return data;
  },

  logout: async (): Promise<void> => {
    const res = await fetch(`${BASE_URL}auth/logout`, {
      method: "POST",
      headers: authHeaders(),
    });

    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.message || "Logout failed");
    }

    removeCookie("accessToken");
  },

  changePassword: async (body: ChangePasswordBody): Promise<void> => {
    const res = await fetch(`${BASE_URL}auth/change-password`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.message || "Change password failed");
    }
  },

getMe: async (): Promise<MeResponse> => {
  const res = await fetch(`${BASE_URL}auth/me`, {
    method: "GET",
    headers: authHeaders(),
  });

  if (!res.ok) {
    throw new Error("Failed to get user profile");
  }

  return res.json();
},
  

  getToken: () => getCookie("accessToken"),
};
