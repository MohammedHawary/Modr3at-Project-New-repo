import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  siteImagesService,
  type SiteImageKey,
  type SiteImages,
} from "@/services/siteImagesService";

interface SiteImagesContextType {
  images: SiteImages;
  isLoading: boolean;
  error: string | null;
  refreshImages: () => Promise<void>;
  updateImage: (key: SiteImageKey, file: File | null) => Promise<void>;
  updateGallery: (gallery: string[]) => Promise<void>;
  addGalleryImages: (files: FileList | File[]) => Promise<void>;
  resetImages: () => Promise<void>;
  resolveImageUrl: (value: string | null) => string | null;
}

const defaultImages: SiteImages = siteImagesService.normalizeImages();

const SiteImagesContext = createContext<SiteImagesContextType | null>(null);

export const SiteImagesProvider = ({ children, autoLoad = true }: { children: ReactNode; autoLoad?: boolean }) => {
  const [images, setImages] = useState<SiteImages>(defaultImages);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshImages = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await siteImagesService.getSiteImages();
      setImages(response.images);
    } catch (err) {
      setError(err instanceof Error ? err.message : "فشل تحميل صور الموقع");
      setImages(defaultImages);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!autoLoad) return;
    void refreshImages();
  }, [autoLoad, refreshImages]);

  const updateImage = useCallback(async (key: SiteImageKey, file: File | null) => {
    setError(null);

    try {
      if (file) {
        const uploadedPath = await siteImagesService.uploadImage(file);
        await siteImagesService.updateSiteImages({ [key]: uploadedPath });
      } else {
        await siteImagesService.updateSiteImages({ [key]: null });
      }

      await refreshImages();
    } catch (err) {
      const message = err instanceof Error ? err.message : "فشل تحديث الصورة";
      setError(message);
      throw err;
    }
  }, [refreshImages]);

  const updateGallery = useCallback(async (gallery: string[]) => {
    setError(null);

    try {
      await siteImagesService.replaceGallery(gallery);
      await refreshImages();
    } catch (err) {
      const message = err instanceof Error ? err.message : "فشل تحديث معرض الصور";
      setError(message);
      throw err;
    }
  }, [refreshImages]);

  const addGalleryImages = useCallback(async (files: FileList | File[]) => {
    setError(null);

    const validFiles = Array.from(files).filter((file) => file.type.startsWith("image/"));
    if (validFiles.length === 0) {
      return;
    }

    try {
      const latest = await siteImagesService.getSiteImages();
      const uploadedPaths = await Promise.all(
        validFiles.map((file) => siteImagesService.uploadImage(file)),
      );
      await siteImagesService.replaceGallery([...latest.images.gallery, ...uploadedPaths]);
      await refreshImages();
    } catch (err) {
      const message = err instanceof Error ? err.message : "فشل رفع صور المعرض";
      setError(message);
      throw err;
    }
  }, [refreshImages]);

  const resetImages = useCallback(async () => {
    setError(null);

    try {
      await siteImagesService.resetSiteImages();
      await refreshImages();
    } catch (err) {
      const message = err instanceof Error ? err.message : "فشل استعادة الصور الافتراضية";
      setError(message);
      throw err;
    }
  }, [refreshImages]);

  const value = useMemo<SiteImagesContextType>(() => ({
    images,
    isLoading,
    error,
    refreshImages,
    updateImage,
    updateGallery,
    addGalleryImages,
    resetImages,
    resolveImageUrl: siteImagesService.resolveSiteImageUrl,
  }), [addGalleryImages, error, images, isLoading, refreshImages, resetImages, updateGallery, updateImage]);

  return <SiteImagesContext.Provider value={value}>{children}</SiteImagesContext.Provider>;
};

export const useSiteImages = () => {
  const ctx = useContext(SiteImagesContext);

  if (!ctx) {
    return {
      images: defaultImages,
      isLoading: false,
      error: null,
      refreshImages: async () => {},
      updateImage: async () => {},
      updateGallery: async () => {},
      addGalleryImages: async () => {},
      resetImages: async () => {},
      resolveImageUrl: siteImagesService.resolveSiteImageUrl,
    } as SiteImagesContextType;
  }

  return ctx;
};

export type { SiteImages, SiteImageKey };
