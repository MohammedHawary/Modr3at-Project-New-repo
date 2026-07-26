export type EgyptianRank =
  | "مشير"
  | "فريق أول"
  | "فريق"
  | "لواء"
  | "عميد"
  | "عقيد"
  | "مقدم"
  | "رائد"
  | "نقيب"
  | "ملازم أول"
  | "ملازم";

export interface Commander {
  name: string;
  title: string;
  rank: EgyptianRank;
  hidden?: boolean;
}

export interface StatItem {
  num: string;
  label: string;
}

export interface ArmorItem {
  title: string;
  desc: string;
}

export interface SiteContentShape {
  about: string;
  aboutTitle: string;
  aboutText1: string;
  aboutText2: string;
  armorItems: ArmorItem[];
  armorSectionSubtitle: string;
  armorSectionTitle: string;
  commanders: Commander[];
  commandersSectionSubtitle: string;
  commandersSectionTitle: string;
  contact: string;
  footerCopy: string;
  footerText: string;
  heroSubtitle: string;
  heroSubtitle2: string;
  heroTitle: string;
  stats: StatItem[];
  welcome: string;
}

export const DEFAULT_SITE_CONTENT: SiteContentShape = {
  about: "نظام متكامل لإدارة ومنظومة التدريب والجنود",
  aboutTitle: "عن المركز",
  aboutText1: "يُعد مركز تدريب المدرعات من أهم مراكز التدريب في القوات المسلحة، حيث يتم تأهيل وتدريب الجنود والضباط على أحدث الأساليب القتالية وتشغيل المركبات المدرعة والدبابات.",
  aboutText2: "يضم المركز مرافق تدريبية متطورة تشمل ميادين الرماية ومحاكيات القتال وورش الصيانة، ويسعى دائماً لرفع الكفاءة القتالية للأفراد.",
  armorItems: [
    { desc: "تشكيلات الدبابات الثقيلة والمتوسطة المسؤولة عن العمليات الهجومية والدفاعية", title: "الدبابات الرئيسية" },
    { desc: "ناقلات الجند المدرعة ومركبات القتال المشاة لدعم العمليات المشتركة", title: "المركبات المدرعة" },
    { desc: "برامج تدريبية متقدمة لتأهيل الأفراد على أحدث المعدات والتكتيكات", title: "التدريب والتأهيل" },
  ],
  armorSectionSubtitle: "العمود الفقري للقوة البرية",
  armorSectionTitle: "سلاح المدرعات",
  commanders: [
    { name: "اللواء أ.ح / القائد العام", rank: "لواء", title: "قائد مركز التدريب" },
    { name: "اللواء أ.ح / نائب القائد", rank: "لواء", title: "نائب قائد المركز" },
    { name: "اللواء أ.ح / رئيس الأركان", rank: "لواء", title: "رئيس أركان المركز" },
    { name: "العميد أ.ح / رئيس العمليات", rank: "عميد", title: "رئيس فرع العمليات" },
    { name: "العميد أ.ح / رئيس التدريب", rank: "عميد", title: "رئيس فرع التدريب" },
  ],
  commandersSectionSubtitle: "التسلسل الهرمي القيادي",
  commandersSectionTitle: "القيادة",
  contact: "contact@military.gov",
  footerCopy: "جميع الحقوق محفوظة © 2026",
  footerText: "منظومة إدارة الجنود — مركز تدريب المدرعات — القوات المسلحة",
  heroSubtitle: "منظومة إدارة الجنود والأفراد",
  heroSubtitle2: "سلاح المدرعات — القوات المسلحة",
  heroTitle: "مركز تدريب المدرعات",
  stats: [
    { label: "متدرب سنوياً", num: "+5000" },
    { label: "برنامج تدريبي", num: "+50" },
    { label: "سنة خبرة", num: "+30" },
  ],
  welcome: "نظام منظومات التدريب العسكري",
};
