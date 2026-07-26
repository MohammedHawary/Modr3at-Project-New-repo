import axios from "axios";
import { authService } from "@/services/authService";

export interface ColorMode {
  background: string;
  foreground: string;
  card: string;
  cardForeground: string;
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  muted: string;
  mutedForeground: string;
  accent: string;
  accentForeground: string;
  border: string;
  militaryOlive: string;
  militaryKhaki: string;
  militaryGold: string;
  militaryDark: string;
  militarySurface: string;
}

export interface ThemeColors {
  light: ColorMode;
  dark: ColorMode;
}

export interface DesignTokens {
  fontSizeBase: number;
  fontSizeHeading: number;
  fontSizeSmall: number;
  fontWeightBody: number;
  fontWeightHeading: number;
  borderRadius: number;
  buttonRadius: number;
  cardRadius: number;
  hoverOpacity: number;
  hoverScale: number;
  shadowIntensity: number;
  letterSpacing: number;
  lineHeight: number;
}

export interface GlobalThemeResponse {
  colors: ThemeColors;
  designTokens: DesignTokens;
}

export interface PersonalThemeResponse {
  colors: ThemeColors | null;
  designTokens: DesignTokens | null;
}

export interface UpdateGlobalThemePayload {
  colors?: Partial<{
    light: Partial<ColorMode>;
    dark: Partial<ColorMode>;
  }>;
  designTokens?: Partial<DesignTokens>;
}

export interface UpdatePersonalThemePayload {
  colors?: ThemeColors | null;
  designTokens?: DesignTokens | null;
}

export interface FullThemePayload {
  id: number;
  colors: ThemeColors;
  designTokens: DesignTokens;
}

const rawBaseUrl = import.meta.env.VITE_BASE_URL ?? "/api/v1/";
const API_BASE_URL = rawBaseUrl.endsWith("/") ? rawBaseUrl : `${rawBaseUrl}/`;

const api = axios.create({
  baseURL: API_BASE_URL,
});

// LocalStorage keys for personal theme persistence
const PERSONAL_THEME_KEY_PREFIX = "personal_theme_colors:";
const PERSONAL_TOKENS_KEY_PREFIX = "personal_theme_tokens:";

const colorsKey = (userId: string | null) => PERSONAL_THEME_KEY_PREFIX + (userId || "_anon");
const tokensKey = (userId: string | null) => PERSONAL_TOKENS_KEY_PREFIX + (userId || "_anon");

const getAuthHeaders = () => {
  const token = authService.getToken();
  if (!token) {
    throw new Error("لم يتم العثور على رمز الدخول");
  }

  return {
    Authorization: `Bearer ${token}`,
  };
};

const getErrorMessage = (error: unknown, fallback: string) => {
  if (axios.isAxiosError(error)) {
    return (
      error.response?.data?.message ||
      error.response?.data?.messageEn ||
      error.message ||
      fallback
    );
  }

  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
};

// LocalStorage utilities for personal theme persistence
export const loadPersonalFromStorage = (userId: string | null): { colors: ThemeColors | null; designTokens: DesignTokens | null } => {
  try {
    const colorsData = localStorage.getItem(colorsKey(userId));
    const tokensData = localStorage.getItem(tokensKey(userId));

    return {
      colors: colorsData ? JSON.parse(colorsData) : null,
      designTokens: tokensData ? JSON.parse(tokensData) : null,
    };
  } catch (error) {
    console.warn("Failed to load personal theme from localStorage:", error);
    return { colors: null, designTokens: null };
  }
};

export const savePersonalToStorage = (userId: string | null, colors: ThemeColors | null, designTokens: DesignTokens | null) => {
  try {
    if (colors) {
      localStorage.setItem(colorsKey(userId), JSON.stringify(colors));
    } else {
      localStorage.removeItem(colorsKey(userId));
    }

    if (designTokens) {
      localStorage.setItem(tokensKey(userId), JSON.stringify(designTokens));
    } else {
      localStorage.removeItem(tokensKey(userId));
    }
  } catch (error) {
    console.warn("Failed to save personal theme to localStorage:", error);
  }
};

export const clearPersonalFromStorage = (userId: string | null) => {
  try {
    localStorage.removeItem(colorsKey(userId));
    localStorage.removeItem(tokensKey(userId));
  } catch (error) {
    console.warn("Failed to clear personal theme from localStorage:", error);
  }
};

export const deepMergeTheme = <T extends Record<string, unknown>>(base: T, override?: Partial<T> | null): T => {
  if (!override) {
    return { ...base };
  }

  const result = { ...base } as Record<string, unknown>;
  for (const [key, value] of Object.entries(override)) {
    const existing = result[key];
    if (
      value &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      existing &&
      typeof existing === "object" &&
      !Array.isArray(existing)
    ) {
      result[key] = deepMergeTheme(existing as Record<string, unknown>, value as Record<string, unknown>);
    } else if (value !== undefined) {
      result[key] = value;
    }
  }

  return result as T;
};

export const themeService = {
  async getGlobalTheme(): Promise<GlobalThemeResponse> {
    try {
      const response = await api.get<GlobalThemeResponse>("theme-colors");
      return response.data;
    } catch (error) {
      throw new Error(getErrorMessage(error, "فشل تحميل المظهر العام"));
    }
  },

  async updateGlobalTheme(payload: UpdateGlobalThemePayload): Promise<GlobalThemeResponse> {
    try {
      const response = await api.put<GlobalThemeResponse>("theme-colors", payload, {
        headers: getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      throw new Error(getErrorMessage(error, "فشل تحديث المظهر العام"));
    }
  },

  async resetGlobalTheme(): Promise<void> {
    try {
      await api.delete("theme-colors", {
        headers: getAuthHeaders(),
      });
    } catch (error) {
      throw new Error(getErrorMessage(error, "فشل استعادة المظهر العام"));
    }
  },

  async applyGlobalTemplate(colors: ThemeColors, designTokens: DesignTokens): Promise<GlobalThemeResponse> {
    try {
      const payload: FullThemePayload = {
        id: 1, // As shown in user's example
        colors,
        designTokens,
      };

      const response = await api.put<GlobalThemeResponse>("theme-colors", payload, {
        headers: getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      throw new Error(getErrorMessage(error, "فشل تطبيق القالب"));
    }
  },



  async getPersonalTheme(): Promise<PersonalThemeResponse> {
    try {
      const response = await api.get<PersonalThemeResponse>("me/theme", {
        headers: getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      throw new Error(getErrorMessage(error, "فشل تحميل المظهر الشخصي"));
    }
  },

  async updatePersonalTheme(payload: UpdatePersonalThemePayload): Promise<PersonalThemeResponse> {
    try {
      const response = await api.put<PersonalThemeResponse>("me/theme", payload, {
        headers: getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      throw new Error(getErrorMessage(error, "فشل تحديث المظهر الشخصي"));
    }
  },

  async deletePersonalTheme(): Promise<void> {
    try {
      await api.delete("me/theme", {
        headers: getAuthHeaders(),
      });
    } catch (error) {
      throw new Error(getErrorMessage(error, "فشل حذف التخصيصات الشخصية"));
    }
  },

  async deletePersonalColors(): Promise<void> {
    try {
      await api.delete("me/theme/colors", {
        headers: getAuthHeaders(),
      });
    } catch (error) {
      throw new Error(getErrorMessage(error, "فشل حذف الألوان الشخصية"));
    }
  },

  async deletePersonalTokens(): Promise<void> {
    try {
      await api.delete("me/theme/tokens", {
        headers: getAuthHeaders(),
      });
    } catch (error) {
      throw new Error(getErrorMessage(error, "فشل حذف إعدادات التصميم الشخصية"));
    }
  },

  // Combined save functions that update both localStorage and DB
  async savePersonalTheme(userId: string | null, colors: ThemeColors | null, designTokens: DesignTokens | null): Promise<PersonalThemeResponse> {
    // Save to localStorage immediately
    savePersonalToStorage(userId, colors, designTokens);

    // Save to DB (only if user is authenticated)
    if (userId) {
      return this.updatePersonalTheme({ colors, designTokens });
    }

    // For anonymous users, return the current state
    return { colors, designTokens };
  },

  async resetPersonalTheme(userId: string | null): Promise<void> {
    // Clear localStorage
    clearPersonalFromStorage(userId);

    // Delete from DB if authenticated
    if (userId) {
      await this.deletePersonalTheme();
    }
  },
};
