import { authService } from "./authService";
import type { SiteContent } from "@/contexts/SiteContentContext";

const BASE_URL = import.meta.env.VITE_BASE_URL;

const publicHeaders = () => ({
  "Content-Type": "application/json",
});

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

const writableSiteContentKeys = [
  "heroTitle",
  "heroSubtitle",
  "heroSubtitle2",
  "aboutTitle",
  "aboutText1",
  "aboutText2",
  "stats",
  "commandersSectionTitle",
  "commandersSectionSubtitle",
  "commanders",
  "armorSectionTitle",
  "armorSectionSubtitle",
  "armorItems",
  "footerText",
  "footerCopy",
] as const;

const sanitizeSiteContentPayload = (content: Partial<SiteContent>) => {
  const sanitized: Partial<SiteContent> = {};

  for (const key of writableSiteContentKeys) {
    if (content[key] !== undefined) {
      sanitized[key] = content[key];
    }
  }

  return sanitized;
};

export const siteContentService = {
  getContent: async (): Promise<SiteContentApiResponse> => {
    const res = await fetch(`${BASE_URL}site/content`, {
      method: "GET",
      headers: publicHeaders(),
    });

    return handleResponse<SiteContentApiResponse>(res, "Failed to fetch site content");
  },

  updateContent: async (content: Partial<SiteContent>): Promise<Partial<SiteContent>> => {
    const res = await fetch(`${BASE_URL}site/content`, {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify(sanitizeSiteContentPayload(content)),
    });

    return handleResponse<Partial<SiteContent>>(res, "Failed to update site content");
  },

  deleteContent: async (): Promise<void> => {
    const res = await fetch(`${BASE_URL}site/content`, {
      method: "DELETE",
      headers: authHeaders(),
    });

    return handleResponse<void>(res, "Failed to delete site content");
  },
};

export interface SiteContentApiResponse {
  id: number;
  content: Partial<SiteContent>;
}
