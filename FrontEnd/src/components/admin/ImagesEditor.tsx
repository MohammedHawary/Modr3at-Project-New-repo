import { useRef, useState, type ChangeEvent } from "react";
import { useSiteImages, type SiteImages } from "@/contexts/SiteImagesContext";
import {
  Upload,
  RotateCcw,
  X,
  Image as ImageIcon,
  Plus,
  Trash2,
  Loader2,
} from "lucide-react";

import heroDarkDefault from "@/assets/hero-bg-epic.jpg";
import heroLightDefault from "@/assets/hero-bg-light.jpg";
import trainingCenterDefault from "@/assets/training-center.jpg";
import sectionBgDefault from "@/assets/section-bg-texture.jpg";
import emblemDefault from "@/assets/military-emblem.png";

const placeholderCommander =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200' fill='%23888'%3E%3Crect width='200' height='200' fill='%23333'/%3E%3Ctext x='50%25' y='54%25' dominant-baseline='middle' text-anchor='middle' font-size='60' fill='%23666'%3E%F0%9F%91%A4%3C/text%3E%3C/svg%3E";

type SimpleImageField = {
  key: Exclude<keyof SiteImages, "gallery">;
  label: string;
  defaultSrc: string;
};

const imageFields: SimpleImageField[] = [
  { key: "heroDark", label: "خلفية الهيرو (الوضع الداكن)", defaultSrc: heroDarkDefault },
  { key: "heroLight", label: "خلفية الهيرو (الوضع الفاتح)", defaultSrc: heroLightDefault },
  { key: "trainingCenter", label: "صورة مركز التدريب", defaultSrc: trainingCenterDefault },
  { key: "sectionBg", label: "خلفية الأقسام", defaultSrc: sectionBgDefault },
  { key: "emblem", label: "شعار سلاح المدرعات", defaultSrc: emblemDefault },
];

const commanderFields: { key: Exclude<keyof SiteImages, "gallery">; label: string }[] = [
  { key: "commander0", label: "صورة القائد الأول" },
  { key: "commander1", label: "صورة القائد الثاني" },
  { key: "commander2", label: "صورة القائد الثالث" },
  { key: "commander3", label: "صورة القائد الرابع" },
  { key: "commander4", label: "صورة القائد الخامس" },
];

const ImageUploadCard = ({
  field,
  pending,
  onPendingChange,
}: {
  field: SimpleImageField;
  pending: boolean;
  onPendingChange: (value: boolean) => void;
}) => {
  const { images, updateImage } = useSiteImages();
  const inputRef = useRef<HTMLInputElement>(null);
  const currentImage = images[field.key] as string | null;
  const displaySrc = currentImage || field.defaultSrc;
  const isCustom = !!currentImage;

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) {
      return;
    }

    onPendingChange(true);
    try {
      await updateImage(field.key, file);
    } finally {
      onPendingChange(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  const handleClear = async () => {
    onPendingChange(true);
    try {
      await updateImage(field.key, null);
    } finally {
      onPendingChange(false);
    }
  };

  return (
    <div className="border border-border rounded-xl overflow-hidden bg-card">
      <div className="relative aspect-video bg-muted">
        <img src={displaySrc} alt={field.label} className="w-full h-full object-cover" />
        {pending && (
          <div className="absolute inset-0 bg-background/70 backdrop-blur-sm flex items-center justify-center">
            <Loader2 className="w-5 h-5 animate-spin text-primary" />
          </div>
        )}
        {isCustom && !pending && (
          <span className="absolute top-3 left-3 text-[10px] px-2 py-1 rounded-full bg-primary/90 text-primary-foreground font-bold">
            مخصصة
          </span>
        )}
      </div>
      <div className="p-4 space-y-3">
        <h4 className="font-heading font-bold text-foreground text-sm">{field.label}</h4>
        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            onChange={handleFile}
            className="hidden"
            disabled={pending}
          />
          <button
            onClick={() => inputRef.current?.click()}
            disabled={pending}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg border border-border text-sm text-muted-foreground hover:text-foreground hover:bg-accent transition-all disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {pending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            رفع صورة
          </button>
          {isCustom && (
            <button
              onClick={handleClear}
              disabled={pending}
              className="flex items-center justify-center gap-1 px-3 py-2.5 rounded-lg border border-destructive/20 text-destructive text-sm hover:bg-destructive/10 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <p className="text-[11px] text-muted-foreground">يتم رفع الصورة إلى الخادم ثم ربطها مباشرة ببيانات الموقع.</p>
      </div>
    </div>
  );
};

const GalleryEditor = () => {
  const { images, addGalleryImages, updateGallery } = useSiteImages();
  const gallery = images.gallery || [];
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleAddFiles = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || isUploading) {
      return;
    }

    setIsUploading(true);
    try {
      await addGalleryImages(files);
    } finally {
      setIsUploading(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  const removeImage = async (index: number) => {
    setIsUploading(true);
    try {
      await updateGallery(gallery.filter((_, i) => i !== index));
    } finally {
      setIsUploading(false);
    }
  };

  const clearAll = async () => {
    setIsUploading(true);
    try {
      await updateGallery([]);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ImageIcon className="w-5 h-5 text-primary" />
          <h3 className="font-heading text-lg font-bold text-foreground">صور المعرض المتحرك</h3>
          <span className="text-xs text-muted-foreground">({gallery.length} صورة)</span>
        </div>
        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleAddFiles}
            className="hidden"
            disabled={isUploading}
          />
          <button
            onClick={() => inputRef.current?.click()}
            disabled={isUploading}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm hover:bg-primary/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            إضافة صور
          </button>
          {gallery.length > 0 && (
            <button
              onClick={clearAll}
              disabled={isUploading}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-destructive/20 text-destructive text-sm hover:bg-destructive/10 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <Trash2 className="w-4 h-4" />
              حذف الكل
            </button>
          )}
        </div>
      </div>
      <p className="text-xs text-muted-foreground">يتم جلب الصور الحالية ثم رفع الصور الجديدة ودمجها قبل تحديث المعرض بالكامل.</p>

      {gallery.length === 0 ? (
        <div className="border-2 border-dashed border-border rounded-xl p-12 text-center">
          <ImageIcon className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">لا توجد صور مخصصة في المعرض حالياً.</p>
          <button
            onClick={() => inputRef.current?.click()}
            disabled={isUploading}
            className="mt-4 px-6 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm hover:bg-primary/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            رفع صور
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div>
            <h4 className="font-heading font-bold text-sm text-foreground mb-2 flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-primary/10 text-primary text-xs">الصف الأول</span>
              <span className="text-muted-foreground text-xs font-normal">({Math.ceil(gallery.length / 2)} صورة)</span>
            </h4>
            <div className="grid grid-cols-3 md:grid-cols-4 gap-2">
              {gallery.slice(0, Math.ceil(gallery.length / 2)).map((img, i) => (
                <div key={i} className="relative group border border-border rounded-lg overflow-hidden bg-card aspect-video">
                  <img src={img} alt={`صورة ${i + 1}`} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button
                      onClick={() => void removeImage(i)}
                      disabled={isUploading}
                      className="p-1.5 rounded-full bg-destructive text-white hover:bg-destructive/80 transition-colors disabled:opacity-60"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <span className="absolute top-1 right-1 text-[9px] px-1.5 py-0.5 rounded-full bg-black/60 text-white font-bold">{i + 1}</span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h4 className="font-heading font-bold text-sm text-foreground mb-2 flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-accent text-accent-foreground text-xs">الصف الثاني</span>
              <span className="text-muted-foreground text-xs font-normal">({Math.floor(gallery.length / 2)} صورة)</span>
            </h4>
            <div className="grid grid-cols-3 md:grid-cols-4 gap-2">
              {gallery.slice(Math.ceil(gallery.length / 2)).map((img, i) => {
                const realIndex = Math.ceil(gallery.length / 2) + i;
                return (
                  <div key={realIndex} className="relative group border border-border rounded-lg overflow-hidden bg-card aspect-video">
                    <img src={img} alt={`صورة ${realIndex + 1}`} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <button
                        onClick={() => void removeImage(realIndex)}
                        disabled={isUploading}
                        className="p-1.5 rounded-full bg-destructive text-white hover:bg-destructive/80 transition-colors disabled:opacity-60"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <span className="absolute top-1 right-1 text-[9px] px-1.5 py-0.5 rounded-full bg-black/60 text-white font-bold">{realIndex + 1}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const ImagesEditor = () => {
  const { resetImages, isLoading, error } = useSiteImages();
  const [isResetting, setIsResetting] = useState(false);
  const [pendingKeys, setPendingKeys] = useState<Record<string, boolean>>({});

  const setPending = (key: string, value: boolean) => {
    setPendingKeys((prev) => ({ ...prev, [key]: value }));
  };

  const handleReset = async () => {
    setIsResetting(true);
    try {
      await resetImages();
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6" dir="rtl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ImageIcon className="w-5 h-5 text-primary" />
          <h3 className="font-heading text-lg font-bold text-foreground">صور الموقع</h3>
        </div>
        <button
          onClick={handleReset}
          disabled={isResetting || isLoading}
          className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-accent transition-colors text-sm disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isResetting ? <Loader2 className="w-4 h-4 animate-spin" /> : <RotateCcw className="w-4 h-4" />}
          استعادة الافتراضي
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="rounded-2xl border border-border bg-card p-10 flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {imageFields.map((field) => (
              <ImageUploadCard
                key={field.key}
                field={field}
                pending={!!pendingKeys[field.key]}
                onPendingChange={(value) => setPending(field.key, value)}
              />
            ))}
          </div>

          <div className="flex items-center gap-2 pt-4">
            <ImageIcon className="w-5 h-5 text-primary" />
            <h3 className="font-heading text-lg font-bold text-foreground">صور القادة</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {commanderFields.map((field) => (
              <ImageUploadCard
                key={field.key}
                field={{ ...field, defaultSrc: placeholderCommander }}
                pending={!!pendingKeys[field.key]}
                onPendingChange={(value) => setPending(field.key, value)}
              />
            ))}
          </div>

          <div className="pt-4">
            <GalleryEditor />
          </div>
        </>
      )}
    </div>
  );
};

export default ImagesEditor;
