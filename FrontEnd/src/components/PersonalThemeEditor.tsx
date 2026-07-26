import { useState } from "react";
import {
  useThemeColors,
  defaultColors,
  defaultDesignTokens,
  themeTemplates,
} from "@/contexts/ThemeColorsContext";
import type { DesignTokens } from "@/contexts/ThemeColorsContext";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import {
  Sun,
  Moon,
  RotateCcw,
  Palette,
  Check,
  Sparkles,
  Type,
  RectangleHorizontal,
  MousePointerClick,
  Layers,
} from "lucide-react";

const colorLabels: Record<string, string> = {
  background: "الخلفية",
  foreground: "لون النص",
  card: "خلفية الكارد",
  cardForeground: "نص الكارد",
  primary: "اللون الأساسي",
  primaryForeground: "نص اللون الأساسي",
  secondary: "اللون الثانوي",
  secondaryForeground: "نص اللون الثانوي",
  muted: "لون خافت",
  mutedForeground: "نص خافت",
  accent: "لون التمييز",
  accentForeground: "نص التمييز",
  border: "الحدود",
  militaryOlive: "زيتوني عسكري",
  militaryKhaki: "كاكي عسكري",
  militaryGold: "ذهبي عسكري",
  militaryDark: "داكن عسكري",
  militarySurface: "سطح عسكري",
};

const colorGroups = [
  {
    label: "الألوان الأساسية",
    keys: ["primary", "primaryForeground", "background", "foreground"],
  },
  {
    label: "الكاردات والعناصر",
    keys: ["card", "cardForeground", "secondary", "secondaryForeground"],
  },
  {
    label: "ألوان مساعدة",
    keys: ["muted", "mutedForeground", "accent", "accentForeground", "border"],
  },
  {
    label: "الألوان العسكرية",
    keys: [
      "militaryOlive",
      "militaryKhaki",
      "militaryGold",
      "militaryDark",
      "militarySurface",
    ],
  },
];

const TokenSlider = ({
  label,
  value,
  min,
  max,
  step,
  unit = "",
  defaultVal,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  defaultVal: number;
  onChange: (v: number) => void;
}) => {
  const isDefault = value === defaultVal;
  return (
    <div className="bg-card border border-border rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-foreground">{label}</span>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-muted-foreground bg-muted px-2 py-0.5 rounded">
            {value}
            {unit}
          </span>
          {!isDefault && (
            <button
              onClick={() => onChange(defaultVal)}
              className="text-muted-foreground hover:text-foreground p-1"
              title="إعادة للافتراضي"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
      <Slider
        value={[value]}
        min={min}
        max={max}
        step={step}
        onValueChange={([v]) => onChange(v)}
      />
      <div className="flex justify-between text-[10px] text-muted-foreground">
        <span>
          {min}
          {unit}
        </span>
        <span>
          {max}
          {unit}
        </span>
      </div>
    </div>
  );
};

const TemplateCard = ({
  template,
  isActive,
  onApply,
}: {
  template: (typeof themeTemplates)[0];
  isActive: boolean;
  onApply: () => void;
}) => {
  const darkC = template.dark;
  const lightC = template.light;
  return (
    <button
      onClick={onApply}
      className={`relative rounded-xl border-2 p-3 transition-all duration-300 hover:scale-[1.03] ${isActive ? "border-primary shadow-lg ring-2 ring-primary/30" : "border-border hover:border-primary/40"}`}
      style={{ backgroundColor: "hsl(var(--card))" }}
    >
      {isActive && (
        <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-primary flex items-center justify-center z-10">
          <Check className="w-3.5 h-3.5 text-primary-foreground" />
        </div>
      )}
      <div className="flex gap-1.5 mb-2">
        <div
          className="flex-1 rounded-lg p-2 border"
          style={{
            backgroundColor: darkC.background,
            borderColor: darkC.border,
          }}
        >
          <div
            className="h-2 w-8 rounded-sm mb-1.5"
            style={{ backgroundColor: darkC.primary }}
          />
          <div
            className="h-1.5 w-12 rounded-sm mb-1"
            style={{ backgroundColor: darkC.foreground, opacity: 0.6 }}
          />
          <div className="flex gap-1 mt-2">
            <div
              className="w-3 h-3 rounded"
              style={{ backgroundColor: darkC.primary }}
            />
            <div
              className="w-3 h-3 rounded"
              style={{ backgroundColor: darkC.accent }}
            />
            <div
              className="w-3 h-3 rounded"
              style={{ backgroundColor: darkC.secondary }}
            />
          </div>
        </div>
        <div
          className="flex-1 rounded-lg p-2 border"
          style={{
            backgroundColor: lightC.background,
            borderColor: lightC.border,
          }}
        >
          <div
            className="h-2 w-8 rounded-sm mb-1.5"
            style={{ backgroundColor: lightC.primary }}
          />
          <div
            className="h-1.5 w-12 rounded-sm mb-1"
            style={{ backgroundColor: lightC.foreground, opacity: 0.6 }}
          />
          <div className="flex gap-1 mt-2">
            <div
              className="w-3 h-3 rounded"
              style={{ backgroundColor: lightC.primary }}
            />
            <div
              className="w-3 h-3 rounded"
              style={{ backgroundColor: lightC.accent }}
            />
            <div
              className="w-3 h-3 rounded"
              style={{ backgroundColor: lightC.secondary }}
            />
          </div>
        </div>
      </div>
      <p className="text-xs font-heading font-bold text-foreground text-center">
        {template.name}
      </p>
    </button>
  );
};

const PersonalThemeEditor = () => {
  const {
    colors,
    designTokens,
    personalColors,
    personalDesignTokens,
    updatePersonalColor,
    updatePersonalDesignToken,
    resetPersonalColors,
    resetPersonalDesignTokens,
    applyPersonalTemplate,
  } = useThemeColors();
  const { theme } = useTheme();
  const { toast } = useToast();
  const [editMode, setEditMode] = useState<"light" | "dark">(
    theme === "dark" ? "dark" : "light",
  );
  const [activeTab, setActiveTab] = useState<
    "colors" | "typography" | "shapes" | "effects"
  >("colors");

  // Use personal overrides if set, otherwise fall back to global
  const effectiveColors = personalColors
    ? {
        light: { ...colors.light, ...personalColors.light },
        dark: { ...colors.dark, ...personalColors.dark },
      }
    : colors;
  const effectiveTokens = personalDesignTokens
    ? { ...designTokens, ...personalDesignTokens }
    : designTokens;
  const currentColors =
    editMode === "dark" ? effectiveColors.dark : effectiveColors.light;
  const defaults =
    editMode === "dark" ? defaultColors.dark : defaultColors.light;

  const activeTemplate = themeTemplates.find((t) => {
    const lMatch = Object.keys(t.light).every(
      (k) =>
        t.light[k as keyof typeof t.light] ===
        effectiveColors.light[k as keyof typeof effectiveColors.light],
    );
    const dMatch = Object.keys(t.dark).every(
      (k) =>
        t.dark[k as keyof typeof t.dark] ===
        effectiveColors.dark[k as keyof typeof effectiveColors.dark],
    );
    return lMatch && dMatch;
  });

  const hasPersonal = !!(personalColors || personalDesignTokens);

  const tabs = [
    { id: "colors" as const, label: "الألوان", icon: Palette },
    { id: "typography" as const, label: "الخطوط", icon: Type },
    { id: "shapes" as const, label: "الحواف", icon: RectangleHorizontal },
    { id: "effects" as const, label: "التأثيرات", icon: MousePointerClick },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h3 className="font-heading text-xl font-bold flex items-center gap-2">
            <Layers className="w-5 h-5 text-primary" />
            تخصيص المظهر الشخصي
          </h3>
          <p className="text-sm text-muted-foreground">
            تغييراتك تُحفظ محلياً ولا تؤثر على باقي المستخدمين
          </p>
        </div>
        {hasPersonal && (
          <Button
            variant="destructive"
            size="sm"
            onClick={() => {
              resetPersonalColors();
              toast({ title: "تم إعادة المظهر للإعدادات العامة" });
            }}
          >
            <RotateCcw className="w-4 h-4 ml-1" />
            إعادة للافتراضي
          </Button>
        )}
      </div>

      {hasPersonal && (
        <div className="bg-primary/10 border border-primary/20 rounded-xl p-3 text-sm text-primary flex items-center gap-2">
          <Sparkles className="w-4 h-4" />
          لديك تخصيصات شخصية مفعّلة - التغييرات محفوظة على جهازك فقط
        </div>
      )}

      <div className="flex gap-1 bg-muted rounded-xl p-1.5 flex-wrap">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all min-w-[100px] ${activeTab === tab.id ? "bg-card text-foreground shadow-sm border border-border" : "text-muted-foreground hover:text-foreground"}`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "colors" && (
        <div className="space-y-6">
          <div className="space-y-3">
            <h4 className="font-heading font-bold text-foreground text-base flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              تمبليتات جاهزة
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {themeTemplates.map((t) => (
                <TemplateCard
                  key={t.id}
                  template={t}
                  isActive={activeTemplate?.id === t.id}
                  onApply={() => {
                    applyPersonalTemplate(t.id);
                    toast({ title: `تم تطبيق "${t.name}" شخصياً` });
                  }}
                />
              ))}
            </div>
          </div>
          <div className="flex gap-2 bg-muted rounded-xl p-1.5">
            <button
              onClick={() => setEditMode("light")}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-medium transition-all ${editMode === "light" ? "bg-card text-foreground shadow-sm border border-border" : "text-muted-foreground hover:text-foreground"}`}
            >
              <Sun className="w-4 h-4" />
              الوضع الفاتح
            </button>
            <button
              onClick={() => setEditMode("dark")}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-medium transition-all ${editMode === "dark" ? "bg-card text-foreground shadow-sm border border-border" : "text-muted-foreground hover:text-foreground"}`}
            >
              <Moon className="w-4 h-4" />
              الوضع الداكن
            </button>
          </div>
          <div className="rounded-xl overflow-hidden border border-border">
            <div
              className="p-6 flex items-center gap-4"
              style={{ backgroundColor: currentColors.background }}
            >
              <div className="flex-1 space-y-2">
                <div
                  className="h-4 w-32 rounded"
                  style={{ backgroundColor: currentColors.primary }}
                />
                <div
                  className="h-3 w-48 rounded"
                  style={{
                    backgroundColor: currentColors.foreground,
                    opacity: 0.7,
                  }}
                />
              </div>
              <div
                className="rounded-xl p-4 border"
                style={{
                  backgroundColor: currentColors.card,
                  borderColor: currentColors.border,
                }}
              >
                <div
                  className="h-3 w-20 rounded mb-2"
                  style={{
                    backgroundColor: currentColors.cardForeground,
                    opacity: 0.8,
                  }}
                />
                <div
                  className="h-2 w-16 rounded"
                  style={{
                    backgroundColor: currentColors.mutedForeground,
                    opacity: 0.5,
                  }}
                />
              </div>
              <div
                className="rounded-lg px-4 py-2"
                style={{ backgroundColor: currentColors.primary }}
              >
                <span
                  style={{
                    color: currentColors.primaryForeground,
                    fontSize: 12,
                    fontWeight: 600,
                  }}
                >
                  زر أساسي
                </span>
              </div>
            </div>
          </div>
          {colorGroups.map((group) => (
            <div key={group.label} className="space-y-3">
              <h4 className="font-heading font-bold text-foreground text-base">
                {group.label}
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {group.keys.map((key) => {
                  const val = currentColors[key as keyof typeof currentColors];
                  const isDefault =
                    val === defaults[key as keyof typeof defaults];
                  return (
                    <div
                      key={key}
                      className="bg-card border border-border rounded-xl p-3 flex items-center gap-3"
                    >
                      <label className="relative cursor-pointer group">
                        <input
                          type="color"
                          value={val}
                          onChange={(e) =>
                            updatePersonalColor(editMode, key, e.target.value)
                          }
                          className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                        />
                        <div
                          className="w-10 h-10 rounded-lg border-2 border-border group-hover:border-primary transition-colors shadow-sm"
                          style={{ backgroundColor: val }}
                        />
                      </label>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          {colorLabels[key] || key}
                        </p>
                        <p className="text-xs text-muted-foreground font-mono">
                          {val}
                        </p>
                      </div>
                      {!isDefault && (
                        <button
                          onClick={() =>
                            updatePersonalColor(
                              editMode,
                              key,
                              defaults[key as keyof typeof defaults],
                            )
                          }
                          className="text-xs text-muted-foreground hover:text-foreground p-1"
                          title="إعادة للافتراضي"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === "typography" && (
        <div className="space-y-4">
          <h4 className="font-heading font-bold text-foreground text-base flex items-center gap-2">
            <Type className="w-4 h-4 text-primary" />
            إعدادات الخطوط
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TokenSlider
              label="حجم الخط الأساسي"
              value={effectiveTokens.fontSizeBase}
              min={12}
              max={22}
              step={1}
              unit="px"
              defaultVal={defaultDesignTokens.fontSizeBase}
              onChange={(v) => updatePersonalDesignToken("fontSizeBase", v)}
            />
            <TokenSlider
              label="حجم العناوين"
              value={effectiveTokens.fontSizeHeading}
              min={16}
              max={40}
              step={1}
              unit="px"
              defaultVal={defaultDesignTokens.fontSizeHeading}
              onChange={(v) => updatePersonalDesignToken("fontSizeHeading", v)}
            />
            <TokenSlider
              label="حجم النص الصغير"
              value={effectiveTokens.fontSizeSmall}
              min={10}
              max={16}
              step={1}
              unit="px"
              defaultVal={defaultDesignTokens.fontSizeSmall}
              onChange={(v) => updatePersonalDesignToken("fontSizeSmall", v)}
            />
            <TokenSlider
              label="سمك الخط الأساسي"
              value={effectiveTokens.fontWeightBody}
              min={300}
              max={700}
              step={100}
              defaultVal={defaultDesignTokens.fontWeightBody}
              onChange={(v) => updatePersonalDesignToken("fontWeightBody", v)}
            />
            <TokenSlider
              label="سمك العناوين"
              value={effectiveTokens.fontWeightHeading}
              min={400}
              max={900}
              step={100}
              defaultVal={defaultDesignTokens.fontWeightHeading}
              onChange={(v) =>
                updatePersonalDesignToken("fontWeightHeading", v)
              }
            />
            <TokenSlider
              label="تباعد الأحرف"
              value={effectiveTokens.letterSpacing}
              min={-5}
              max={15}
              step={1}
              defaultVal={defaultDesignTokens.letterSpacing}
              onChange={(v) => updatePersonalDesignToken("letterSpacing", v)}
            />
            <TokenSlider
              label="ارتفاع السطر"
              value={effectiveTokens.lineHeight}
              min={1.2}
              max={2.2}
              step={0.1}
              defaultVal={defaultDesignTokens.lineHeight}
              onChange={(v) => updatePersonalDesignToken("lineHeight", v)}
            />
          </div>
          <div className="bg-card border border-border rounded-xl p-6 space-y-3">
            <p className="text-muted-foreground text-xs">معاينة مباشرة</p>
            <h2
              className="font-heading"
              style={{
                fontSize: `${effectiveTokens.fontSizeHeading * 1.2}px`,
                fontWeight: effectiveTokens.fontWeightHeading,
              }}
            >
              عنوان تجريبي للمعاينة
            </h2>
            <p
              style={{
                fontSize: `${effectiveTokens.fontSizeBase}px`,
                fontWeight: effectiveTokens.fontWeightBody,
              }}
            >
              هذا نص تجريبي لمعاينة إعدادات الخطوط.
            </p>
            <p
              style={{ fontSize: `${effectiveTokens.fontSizeSmall}px` }}
              className="text-muted-foreground"
            >
              هذا نص صغير للملاحظات
            </p>
          </div>
        </div>
      )}

      {activeTab === "shapes" && (
        <div className="space-y-4">
          <h4 className="font-heading font-bold text-foreground text-base flex items-center gap-2">
            <RectangleHorizontal className="w-4 h-4 text-primary" />
            الحواف والأشكال
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TokenSlider
              label="حواف عامة"
              value={effectiveTokens.borderRadius}
              min={0}
              max={24}
              step={1}
              unit="px"
              defaultVal={defaultDesignTokens.borderRadius}
              onChange={(v) => updatePersonalDesignToken("borderRadius", v)}
            />
            <TokenSlider
              label="حواف الأزرار"
              value={effectiveTokens.buttonRadius}
              min={0}
              max={24}
              step={1}
              unit="px"
              defaultVal={defaultDesignTokens.buttonRadius}
              onChange={(v) => updatePersonalDesignToken("buttonRadius", v)}
            />
            <TokenSlider
              label="حواف الكاردات"
              value={effectiveTokens.cardRadius}
              min={0}
              max={32}
              step={1}
              unit="px"
              defaultVal={defaultDesignTokens.cardRadius}
              onChange={(v) => updatePersonalDesignToken("cardRadius", v)}
            />
          </div>
          <div className="bg-card border border-border rounded-xl p-6 space-y-4">
            <p className="text-muted-foreground text-xs">معاينة مباشرة</p>
            <div className="flex flex-wrap gap-4 items-start">
              <div
                className="border border-border p-4 w-40 text-center"
                style={{ borderRadius: `${effectiveTokens.cardRadius}px` }}
              >
                <p className="text-sm font-medium text-foreground">كارد</p>
              </div>
              <button
                className="bg-primary text-primary-foreground px-6 py-2 text-sm font-medium"
                style={{ borderRadius: `${effectiveTokens.buttonRadius}px` }}
              >
                زر تجريبي
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === "effects" && (
        <div className="space-y-4">
          <h4 className="font-heading font-bold text-foreground text-base flex items-center gap-2">
            <MousePointerClick className="w-4 h-4 text-primary" />
            تأثيرات Hover والظلال
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TokenSlider
              label="شفافية Hover"
              value={effectiveTokens.hoverOpacity}
              min={0.5}
              max={1}
              step={0.05}
              defaultVal={defaultDesignTokens.hoverOpacity}
              onChange={(v) => updatePersonalDesignToken("hoverOpacity", v)}
            />
            <TokenSlider
              label="تكبير Hover"
              value={effectiveTokens.hoverScale}
              min={1}
              max={1.15}
              step={0.01}
              defaultVal={defaultDesignTokens.hoverScale}
              onChange={(v) => updatePersonalDesignToken("hoverScale", v)}
            />
            <TokenSlider
              label="شدة الظلال"
              value={effectiveTokens.shadowIntensity}
              min={0}
              max={1}
              step={0.05}
              defaultVal={defaultDesignTokens.shadowIntensity}
              onChange={(v) => updatePersonalDesignToken("shadowIntensity", v)}
            />
          </div>
          <div className="bg-card border border-border rounded-xl p-6">
            <p className="text-muted-foreground text-xs mb-3">معاينة مباشرة</p>
            <div className="flex gap-4">
              <button
                className="bg-primary text-primary-foreground px-6 py-3 rounded-lg font-medium transition-all"
                style={{ opacity: effectiveTokens.hoverOpacity }}
              >
                Hover شفافية
              </button>
              <button
                className="bg-primary text-primary-foreground px-6 py-3 rounded-lg font-medium transition-all"
                style={{ transform: `scale(${effectiveTokens.hoverScale})` }}
              >
                Hover تكبير
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PersonalThemeEditor;
