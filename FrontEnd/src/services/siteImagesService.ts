import axios from "axios";
import { authService } from "@/services/authService";

export interface SiteImages {
  heroDark: string | null;
  heroLight: string | null;
  trainingCenter: string | null;
  sectionBg: string | null;
  emblem: string | null;
  commander0: string | null;
  commander1: string | null;
  commander2: string | null;
  commander3: string | null;
  commander4: string | null;
  gallery: string[];
}

export interface ApiResponse {
  id: number;
  images: SiteImages;
}

export type SiteImageKey = Exclude<keyof SiteImages, "gallery">;

const rawBaseUrl = import.meta.env.VITE_BASE_URL ?? "/api/v1/";

const normalizeApiBase = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed) {
    return "/api/v1/";
  }

  return trimmed.endsWith("/") ? trimmed : `${trimmed}/`;
};

const API_BASE_URL = normalizeApiBase(rawBaseUrl);

const getApiOrigin = () => {
  try {
    return new URL(API_BASE_URL, window.location.origin).origin;
  } catch {
    return window.location.origin;
  }
};

const api = axios.create({
  baseURL: API_BASE_URL,
});

const defaultImages: SiteImages = {
  heroDark: null,
  heroLight: null,
  trainingCenter: null,
  sectionBg: null,
  emblem: null,
  commander0: null,
  commander1: null,
  commander2: null,
  commander3: null,
  commander4: null,
  gallery: [],
};

const normalizeImages = (images?: Partial<SiteImages> | null): SiteImages => ({
  ...defaultImages,
  ...images,
  gallery: Array.isArray(images?.gallery) ? images.gallery : [],
});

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

export const resolveSiteImageUrl = (value: string | null) => {
  if (!value) {
    return null;
  }

  if (
    value.startsWith("http://") ||
    value.startsWith("https://") ||
    value.startsWith("data:")
  ) {
    return value;
  }

  if (value.startsWith("/")) {
    return `${getApiOrigin()}${value}`;
  }

  return value;
};

const resolveImages = (images: SiteImages): SiteImages => ({
  ...images,
  heroDark: resolveSiteImageUrl(images.heroDark),
  heroLight: resolveSiteImageUrl(images.heroLight),
  trainingCenter: resolveSiteImageUrl(images.trainingCenter),
  sectionBg: resolveSiteImageUrl(images.sectionBg),
  emblem: resolveSiteImageUrl(images.emblem),
  commander0: resolveSiteImageUrl(images.commander0),
  commander1: resolveSiteImageUrl(images.commander1),
  commander2: resolveSiteImageUrl(images.commander2),
  commander3: resolveSiteImageUrl(images.commander3),
  commander4: resolveSiteImageUrl(images.commander4),
  gallery: images.gallery.map((item) => resolveSiteImageUrl(item) ?? item),
});

export const siteImagesService = {
  async getSiteImages(): Promise<ApiResponse> {
    try {
      const response = await api.get<ApiResponse>("site/images");
      const images = resolveImages(normalizeImages(response.data?.images));
      return { id: response.data?.id ?? 1, images };
    } catch (error) {
      throw new Error(getErrorMessage(error, "فشل تحميل صور الموقع"));
    }
  },

  async uploadImage(file: File): Promise<string> {
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await api.post<{ path: string }>("upload/image", formData, {
        headers: {
          ...getAuthHeaders(),
          "Content-Type": "multipart/form-data",
        },
      });

      if (!response.data?.path) {
        throw new Error("استجابة رفع الصورة غير صالحة");
      }

      return response.data.path;
    } catch (error) {
      throw new Error(getErrorMessage(error, "فشل رفع الصورة"));
    }
  },

  async updateSiteImages(payload: Partial<Record<SiteImageKey, string | null>>): Promise<void> {
    try {
      await api.put("site/images", payload, {
        headers: getAuthHeaders(),
      });
    } catch (error) {
      throw new Error(getErrorMessage(error, "فشل تحديث صور الموقع"));
    }
  },

  async replaceGallery(gallery: string[]): Promise<void> {
    try {
      await api.put(
        "site/images/gallery",
        { gallery },
        {
          headers: getAuthHeaders(),
        },
      );
    } catch (error) {
      throw new Error(getErrorMessage(error, "فشل تحديث معرض الصور"));
    }
  },

  async resetSiteImages(): Promise<void> {
    try {
      await api.delete("site/images", {
        headers: getAuthHeaders(),
      });
    } catch (error) {
      throw new Error(getErrorMessage(error, "فشل استعادة صور الموقع الافتراضية"));
    }
  },

  normalizeImages,
  resolveImages,
  resolveSiteImageUrl,
};

export { API_BASE_URL };
