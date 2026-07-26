import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { siteContentService } from "@/services/siteContentService";

export const EGYPTIAN_RANKS = [
  { value: "مشير", label: "مشير", swords: true, eagle: true, stars: 1 },
  { value: "فريق أول", label: "فريق أول", swords: true, eagle: true, stars: 0 },
  { value: "فريق", label: "فريق", swords: true, eagle: false, stars: 0 },
  { value: "لواء", label: "لواء", swords: true, eagle: true, stars: 0 },
  { value: "عميد", label: "عميد", swords: false, eagle: true, stars: 3 },
  { value: "عقيد", label: "عقيد", swords: false, eagle: true, stars: 2 },
  { value: "مقدم", label: "مقدم", swords: false, eagle: true, stars: 1 },
  { value: "رائد", label: "رائد", swords: false, eagle: true, stars: 0 },
  { value: "نقيب", label: "نقيب", swords: false, eagle: false, stars: 3 },
  { value: "ملازم أول", label: "ملازم أول", swords: false, eagle: false, stars: 2 },
  { value: "ملازم", label: "ملازم", swords: false, eagle: false, stars: 1 },
] as const;

export type EgyptianRank = typeof EGYPTIAN_RANKS[number]["value"];

export interface Commander {
  name: string;
  title: string;
  rank: EgyptianRank;
  hidden?: boolean;
}

export interface ArmorItem {
  title: string;
  desc: string;
}

export interface SiteContent {
  about?: string;
  contact?: string;
  welcome?: string;
  heroTitle: string;
  heroSubtitle: string;
  heroSubtitle2: string;
  aboutTitle: string;
  aboutText1: string;
  aboutText2: string;
  stats: { num: string; label: string }[];
  commanders: Commander[];
  armorSectionTitle: string;
  armorSectionSubtitle: string;
  armorItems: ArmorItem[];
  commandersSectionTitle: string;
  commandersSectionSubtitle: string;
  footerText: string;
  footerCopy: string;
}

const defaultContent: SiteContent = {
  heroTitle: "مركز تدريب المدرعات",
  heroSubtitle: "منظومة إدارة الجنود والأفراد",
  heroSubtitle2: "سلاح المدرعات — القوات المسلحة",
  aboutTitle: "عن المركز",
  aboutText1: "يُعد مركز تدريب المدرعات من أهم مراكز التدريب في القوات المسلحة، حيث يتم تأهيل وتدريب الجنود والضباط على أحدث الأساليب القتالية وتشغيل المركبات المدرعة والدبابات.",
  aboutText2: "يضم المركز مرافق تدريبية متطورة تشمل ميادين الرماية ومحاكيات القتال وورش الصيانة، ويسعى دائماً لرفع الكفاءة القتالية للأفراد.",
  stats: [
    { num: "+5000", label: "متدرب سنوياً" },
    { num: "+50", label: "برنامج تدريبي" },
    { num: "+30", label: "سنة خبرة" },
  ],
  commanders: [
    { name: "اللواء أ.ح / القائد العام", title: "قائد مركز التدريب", rank: "لواء" },
    { name: "اللواء أ.ح / نائب القائد", title: "نائب قائد المركز", rank: "لواء" },
    { name: "اللواء أ.ح / رئيس الأركان", title: "رئيس أركان المركز", rank: "لواء" },
    { name: "العميد أ.ح / رئيس العمليات", title: "رئيس فرع العمليات", rank: "عميد" },
    { name: "العميد أ.ح / رئيس التدريب", title: "رئيس فرع التدريب", rank: "عميد" },
  ],
  armorSectionTitle: "سلاح المدرعات",
  armorSectionSubtitle: "العمود الفقري للقوة البرية",
  armorItems: [
    { title: "الدبابات الرئيسية", desc: "تشكيلات الدبابات الثقيلة والمتوسطة المسؤولة عن العمليات الهجومية والدفاعية" },
    { title: "المركبات المدرعة", desc: "ناقلات الجند المدرعة ومركبات القتال المشاة لدعم العمليات المشتركة" },
    { title: "التدريب والتأهيل", desc: "برامج تدريبية متقدمة لتأهيل الأفراد على أحدث المعدات والتكتيكات" },
  ],
  commandersSectionTitle: "القيادة",
  commandersSectionSubtitle: "التسلسل الهرمي القيادي",
  footerText: "منظومة إدارة الجنود — مركز تدريب المدرعات — القوات المسلحة",
  footerCopy: "جميع الحقوق محفوظة © 2026",
};

interface SiteContentContextType {
  content: SiteContent;
  isLoading: boolean;
  error: string | null;
  updateContent: (newContent: Partial<SiteContent>) => Promise<void>;
  resetContent: () => Promise<void>;
}

const SiteContentContext = createContext<SiteContentContextType | null>(null);

export const SiteContentProvider = ({ children, autoLoad = true }: { children: ReactNode; autoLoad?: boolean }) => {
  const [content, setContent] = useState<SiteContent>(defaultContent);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await siteContentService.getContent();
      const loaded = response?.content || {};
      setContent(prev => {
        const merged = { ...prev, ...loaded };
        // Ensure commanders array always has at least the default count (so newly-added defaults appear)
        if (!merged.commanders || merged.commanders.length < defaultContent.commanders.length) {
          const existing = merged.commanders || [];
          merged.commanders = defaultContent.commanders.map((d, i) => existing[i] || d);
        }
        return merged;
      });
    } catch (error) {
      console.error("Failed to load site content:", error);
      setError(error instanceof Error ? error.message : "Failed to load site content");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (autoLoad) load();
  }, [autoLoad, load]);

  const updateContent = async (newContent: Partial<SiteContent>) => {
    const merged = { ...content, ...newContent };
    setContent(merged);
    setError(null);
    try {
      await siteContentService.updateContent(merged);
    } catch (error) {
      console.error("Failed to update site content:", error);
      setError(error instanceof Error ? error.message : "Failed to update site content");
      throw error;
    }
  };

  const resetContent = async () => {
    setContent(defaultContent);
    setError(null);
    try {
      await siteContentService.deleteContent();
    } catch (error) {
      console.error("Failed to reset site content:", error);
      setError(error instanceof Error ? error.message : "Failed to reset site content");
      throw error;
    }
  };

  return (
    <SiteContentContext.Provider value={{ content, isLoading, error, updateContent, resetContent }}>
      {children}
    </SiteContentContext.Provider>
  );
};

export const useSiteContent = () => {
  const ctx = useContext(SiteContentContext);
  if (!ctx) throw new Error("useSiteContent must be used within SiteContentProvider");
  return ctx;
};
