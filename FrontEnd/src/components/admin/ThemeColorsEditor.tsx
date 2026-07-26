import { useState } from "react";
import { useThemeColors, defaultColors, defaultDesignTokens, themeTemplates } from "@/contexts/ThemeColorsContext";
import type { DesignTokens } from "@/contexts/ThemeColorsContext";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import { Sun, Moon, RotateCcw, Palette, Check, Sparkles, Type, RectangleHorizontal, MousePointerClick, Layers } from "lucide-react";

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
  { label: "الألوان الأساسية", keys: ["primary", "primaryForeground", "background", "foreground"] },
  { label: "الكاردات والعناصر", keys: ["card", "cardForeground", "secondary", "secondaryForeground"] },
  { label: "ألوان مساعدة", keys: ["muted", "mutedForeground", "accent", "accentForeground", "border"] },
  { label: "الألوان العسكرية", keys: ["militaryOlive", "militaryKhaki", "militaryGold", "militaryDark", "militarySurface"] },
];

interface TokenSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  defaultVal: number;
  onChange: (v: number) => void;
}

const TokenSlider = ({ label, value, min, max, step, unit = "", defaultVal, onChange }: TokenSliderProps) => {
  const isDefault = value === defaultVal;
  return (
    <div className="bg-card border border-border rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-foreground">{label}</span>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-muted-foreground bg-muted px-2 py-0.5 rounded">
            {value}{unit}
          </span>
          {!isDefault && (
            <button onClick={() => onChange(defaultVal)} className="text-muted-foreground hover:text-foreground p-1" title="إعادة للافتراضي">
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
        <span>{min}{unit}</span>
        <span>{max}{unit}</span>
      </div>
    </div>
  );
};

const TemplateCard = ({ template, isActive, onApply }: { template: typeof themeTemplates[0]; isActive: boolean; onApply: () => void }) => {
  const darkC = template.dark;
  const lightC = template.light;

  return (
    <button
      onClick={onApply}
      className={`relative rounded-xl border-2 p-3 transition-all duration-300 hover:scale-[1.03] ${
        isActive ? "border-primary shadow-lg ring-2 ring-primary/30" : "border-border hover:border-primary/40"
      }`}
      style={{ backgroundColor: "hsl(var(--card))" }}
    >
      {isActive && (
        <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-primary flex items-center justify-center z-10">
          <Check className="w-3.5 h-3.5 text-primary-foreground" />
        </div>
      )}
      <div className="flex gap-1.5 mb-2">
        <div className="flex-1 rounded-lg p-2 border" style={{ backgroundColor: darkC.background, borderColor: darkC.border }}>
          <div className="h-2 w-8 rounded-sm mb-1.5" style={{ backgroundColor: darkC.primary }} />
          <div className="h-1.5 w-12 rounded-sm mb-1" style={{ backgroundColor: darkC.foreground, opacity: 0.6 }} />
          <div className="h-1.5 w-10 rounded-sm" style={{ backgroundColor: darkC.mutedForeground, opacity: 0.4 }} />
          <div className="flex gap-1 mt-2">
            <div className="w-3 h-3 rounded" style={{ backgroundColor: darkC.primary }} />
            <div className="w-3 h-3 rounded" style={{ backgroundColor: darkC.accent }} />
            <div className="w-3 h-3 rounded" style={{ backgroundColor: darkC.secondary }} />
          </div>
        </div>
        <div className="flex-1 rounded-lg p-2 border" style={{ backgroundColor: lightC.background, borderColor: lightC.border }}>
          <div className="h-2 w-8 rounded-sm mb-1.5" style={{ backgroundColor: lightC.primary }} />
          <div className="h-1.5 w-12 rounded-sm mb-1" style={{ backgroundColor: lightC.foreground, opacity: 0.6 }} />
          <div className="h-1.5 w-10 rounded-sm" style={{ backgroundColor: lightC.mutedForeground, opacity: 0.4 }} />
          <div className="flex gap-1 mt-2">
            <div className="w-3 h-3 rounded" style={{ backgroundColor: lightC.primary }} />
            <div className="w-3 h-3 rounded" style={{ backgroundColor: lightC.accent }} />
            <div className="w-3 h-3 rounded" style={{ backgroundColor: lightC.secondary }} />
          </div>
        </div>
      </div>
      <p className="text-xs font-heading font-bold text-foreground text-center">{template.name}</p>
    </button>
  );
};

const ThemeColorsEditor = () => {
  const { colors, designTokens, updateColors, updateDesignToken, resetColors, resetMode, resetDesignTokens, applyTemplate } = useThemeColors();
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  const [editMode, setEditMode] = useState<"light" | "dark">(theme === "dark" ? "dark" : "light");
  const [activeTab, setActiveTab] = useState<"colors" | "typography" | "shapes" | "effects">("colors");

  const currentColors = editMode === "dark" ? colors.dark : colors.light;
  const defaults = editMode === "dark" ? defaultColors.dark : defaultColors.light;

  const activeTemplate = themeTemplates.find(t => {
    const lMatch = Object.keys(t.light).every(k => t.light[k as keyof typeof t.light] === colors.light[k as keyof typeof colors.light]);
    const dMatch = Object.keys(t.dark).every(k => t.dark[k as keyof typeof t.dark] === colors.dark[k as keyof typeof colors.dark]);
    return lMatch && dMatch;
  });

  const tabs = [
    { id: "colors" as const, label: "الألوان", icon: Palette },
    { id: "typography" as const, label: "الخطوط", icon: Type },
    { id: "shapes" as const, label: "الحواف والأشكال", icon: RectangleHorizontal },
    { id: "effects" as const, label: "التأثيرات", icon: MousePointerClick },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-heading text-xl font-bold flex items-center gap-2">
            <Layers className="w-5 h-5 text-primary" />
            تخصيص مظهر الموقع
          </h3>
          <p className="text-sm text-muted-foreground">ألوان، خطوط، حواف، تأثيرات hover والمزيد</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => { resetDesignTokens(); toast({ title: "تم إعادة إعدادات التصميم للافتراضي" }); }}>
            <RotateCcw className="w-4 h-4 ml-1" />
            إعادة الإعدادات
          </Button>
          <Button variant="destructive" size="sm" onClick={() => { resetColors(); toast({ title: "تم إعادة جميع الإعدادات للافتراضي" }); }}>
            إعادة الكل
          </Button>
        </div>
      </div>

      {/* Main tabs */}
      <div className="flex gap-1 bg-muted rounded-xl p-1.5 flex-wrap">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all min-w-[120px] ${
              activeTab === tab.id ? "bg-card text-foreground shadow-sm border border-border" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* ========== COLORS TAB ========== */}
      {activeTab === "colors" && (
        <div className="space-y-6">
          {/* Templates */}
          <div className="space-y-3">
            <h4 className="font-heading font-bold text-foreground text-base flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              تمبليتات جاهزة
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {themeTemplates.map(t => (
                <TemplateCard key={t.id} template={t} isActive={activeTemplate?.id === t.id} onApply={() => { applyTemplate(t.id); toast({ title: `تم تطبيق تمبليت "${t.name}"` }); }} />
              ))}
            </div>
          </div>

          {/* Mode toggle */}
          <div className="flex gap-2 bg-muted rounded-xl p-1.5">
            <button onClick={() => setEditMode("light")} className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-medium transition-all ${editMode === "light" ? "bg-card text-foreground shadow-sm border border-border" : "text-muted-foreground hover:text-foreground"}`}>
              <Sun className="w-4 h-4" />الوضع الفاتح
            </button>
            <button onClick={() => setEditMode("dark")} className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-medium transition-all ${editMode === "dark" ? "bg-card text-foreground shadow-sm border border-border" : "text-muted-foreground hover:text-foreground"}`}>
              <Moon className="w-4 h-4" />الوضع الداكن
            </button>
          </div>

          {/* Reset mode */}
          <div className="flex justify-end">
            <Button variant="outline" size="sm" onClick={() => { resetMode(editMode); toast({ title: `تم إعادة ألوان الوضع ${editMode === "dark" ? "الداكن" : "الفاتح"}` }); }}>
              <RotateCcw className="w-4 h-4 ml-1" />
              إعادة تعيين هذا الوضع
            </Button>
          </div>

          {/* Preview */}
          <div className="rounded-xl overflow-hidden border border-border">
            <div className="p-6 flex items-center gap-4" style={{ backgroundColor: currentColors.background }}>
              <div className="flex-1 space-y-2">
                <div className="h-4 w-32 rounded" style={{ backgroundColor: currentColors.primary }} />
                <div className="h-3 w-48 rounded" style={{ backgroundColor: currentColors.foreground, opacity: 0.7 }} />
              </div>
              <div className="rounded-xl p-4 border" style={{ backgroundColor: currentColors.card, borderColor: currentColors.border }}>
                <div className="h-3 w-20 rounded mb-2" style={{ backgroundColor: currentColors.cardForeground, opacity: 0.8 }} />
                <div className="h-2 w-16 rounded" style={{ backgroundColor: currentColors.mutedForeground, opacity: 0.5 }} />
              </div>
              <div className="rounded-lg px-4 py-2" style={{ backgroundColor: currentColors.primary }}>
                <span style={{ color: currentColors.primaryForeground, fontSize: 12, fontWeight: 600 }}>زر أساسي</span>
              </div>
            </div>
          </div>

          {/* Color groups */}
          {colorGroups.map((group) => (
            <div key={group.label} className="space-y-3">
              <h4 className="font-heading font-bold text-foreground text-base">{group.label}</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {group.keys.map((key) => {
                  const val = currentColors[key as keyof typeof currentColors];
                  const isDefault = val === defaults[key as keyof typeof defaults];
                  return (
                    <div key={key} className="bg-card border border-border rounded-xl p-3 flex items-center gap-3">
                      <label className="relative cursor-pointer group">
                        <input type="color" value={val} onChange={(e) => updateColors(editMode, key, e.target.value)} className="absolute inset-0 opacity-0 cursor-pointer w-full h-full" />
                        <div className="w-10 h-10 rounded-lg border-2 border-border group-hover:border-primary transition-colors shadow-sm" style={{ backgroundColor: val }} />
                      </label>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{colorLabels[key] || key}</p>
                        <p className="text-xs text-muted-foreground font-mono">{val}</p>
                      </div>
                      {!isDefault && (
                        <button onClick={() => updateColors(editMode, key, defaults[key as keyof typeof defaults])} className="text-xs text-muted-foreground hover:text-foreground p-1" title="إعادة للافتراضي">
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

      {/* ========== TYPOGRAPHY TAB ========== */}
      {activeTab === "typography" && (
        <div className="space-y-4">
          <h4 className="font-heading font-bold text-foreground text-base flex items-center gap-2">
            <Type className="w-4 h-4 text-primary" />
            إعدادات الخطوط
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TokenSlider label="حجم الخط الأساسي" value={designTokens.fontSizeBase} min={12} max={22} step={1} unit="px" defaultVal={defaultDesignTokens.fontSizeBase} onChange={v => updateDesignToken("fontSizeBase", v)} />
            <TokenSlider label="حجم العناوين" value={designTokens.fontSizeHeading} min={16} max={40} step={1} unit="px" defaultVal={defaultDesignTokens.fontSizeHeading} onChange={v => updateDesignToken("fontSizeHeading", v)} />
            <TokenSlider label="حجم النص الصغير" value={designTokens.fontSizeSmall} min={10} max={16} step={1} unit="px" defaultVal={defaultDesignTokens.fontSizeSmall} onChange={v => updateDesignToken("fontSizeSmall", v)} />
            <TokenSlider label="سمك الخط الأساسي" value={designTokens.fontWeightBody} min={300} max={700} step={100} defaultVal={defaultDesignTokens.fontWeightBody} onChange={v => updateDesignToken("fontWeightBody", v)} />
            <TokenSlider label="سمك العناوين" value={designTokens.fontWeightHeading} min={400} max={900} step={100} defaultVal={defaultDesignTokens.fontWeightHeading} onChange={v => updateDesignToken("fontWeightHeading", v)} />
            <TokenSlider label="تباعد الأحرف" value={designTokens.letterSpacing} min={-5} max={15} step={1} defaultVal={defaultDesignTokens.letterSpacing} onChange={v => updateDesignToken("letterSpacing", v)} />
            <TokenSlider label="ارتفاع السطر" value={designTokens.lineHeight} min={1.2} max={2.2} step={0.1} defaultVal={defaultDesignTokens.lineHeight} onChange={v => updateDesignToken("lineHeight", v)} />
          </div>

          {/* Typography preview */}
          <div className="bg-card border border-border rounded-xl p-6 space-y-3">
            <p className="text-muted-foreground text-xs">معاينة مباشرة</p>
            <h2 className="font-heading" style={{ fontSize: `${designTokens.fontSizeHeading * 1.2}px`, fontWeight: designTokens.fontWeightHeading, letterSpacing: `${designTokens.letterSpacing / 100}em`, lineHeight: designTokens.lineHeight }}>عنوان تجريبي للمعاينة</h2>
            <p style={{ fontSize: `${designTokens.fontSizeBase}px`, fontWeight: designTokens.fontWeightBody, letterSpacing: `${designTokens.letterSpacing / 100}em`, lineHeight: designTokens.lineHeight }}>هذا نص تجريبي لمعاينة إعدادات الخطوط. يمكنك تغيير الحجم والسمك وتباعد الأحرف وارتفاع السطر لرؤية التأثير مباشرة.</p>
            <p style={{ fontSize: `${designTokens.fontSizeSmall}px`, fontWeight: designTokens.fontWeightBody }} className="text-muted-foreground">هذا نص صغير للتوضيحات والملاحظات الجانبية</p>
          </div>
        </div>
      )}

      {/* ========== SHAPES TAB ========== */}
      {activeTab === "shapes" && (
        <div className="space-y-4">
          <h4 className="font-heading font-bold text-foreground text-base flex items-center gap-2">
            <RectangleHorizontal className="w-4 h-4 text-primary" />
            الحواف والأشكال
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TokenSlider label="حواف عامة (Radius)" value={designTokens.borderRadius} min={0} max={24} step={1} unit="px" defaultVal={defaultDesignTokens.borderRadius} onChange={v => updateDesignToken("borderRadius", v)} />
            <TokenSlider label="حواف الأزرار" value={designTokens.buttonRadius} min={0} max={24} step={1} unit="px" defaultVal={defaultDesignTokens.buttonRadius} onChange={v => updateDesignToken("buttonRadius", v)} />
            <TokenSlider label="حواف الكاردات" value={designTokens.cardRadius} min={0} max={32} step={1} unit="px" defaultVal={defaultDesignTokens.cardRadius} onChange={v => updateDesignToken("cardRadius", v)} />
          </div>

          {/* Shapes preview */}
          <div className="bg-card border border-border rounded-xl p-6 space-y-4">
            <p className="text-muted-foreground text-xs">معاينة مباشرة</p>
            <div className="flex flex-wrap gap-4 items-start">
              <div className="border border-border p-4 w-40 text-center" style={{ borderRadius: `${designTokens.cardRadius}px` }}>
                <p className="text-sm font-medium text-foreground">كارد</p>
                <p className="text-xs text-muted-foreground">{designTokens.cardRadius}px</p>
              </div>
              <button className="bg-primary text-primary-foreground px-6 py-2 text-sm font-medium" style={{ borderRadius: `${designTokens.buttonRadius}px` }}>
                زر تجريبي
              </button>
              <div className="bg-muted border border-border px-4 py-2" style={{ borderRadius: `${designTokens.borderRadius}px` }}>
                <p className="text-sm text-foreground">عنصر عام</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========== EFFECTS TAB ========== */}
      {activeTab === "effects" && (
        <div className="space-y-4">
          <h4 className="font-heading font-bold text-foreground text-base flex items-center gap-2">
            <MousePointerClick className="w-4 h-4 text-primary" />
            تأثيرات Hover والظلال
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TokenSlider label="شفافية Hover" value={designTokens.hoverOpacity} min={0.5} max={1} step={0.05} defaultVal={defaultDesignTokens.hoverOpacity} onChange={v => updateDesignToken("hoverOpacity", v)} />
            <TokenSlider label="تكبير Hover (Scale)" value={designTokens.hoverScale} min={1} max={1.15} step={0.01} defaultVal={defaultDesignTokens.hoverScale} onChange={v => updateDesignToken("hoverScale", v)} />
            <TokenSlider label="شدة الظلال" value={designTokens.shadowIntensity} min={0} max={1} step={0.05} defaultVal={defaultDesignTokens.shadowIntensity} onChange={v => updateDesignToken("shadowIntensity", v)} />
          </div>

          {/* Effects preview */}
          <div className="bg-card border border-border rounded-xl p-6 space-y-4">
            <p className="text-muted-foreground text-xs">مرر الماوس على العناصر لمعاينة التأثيرات</p>
            <div className="flex flex-wrap gap-4">
              <button
                className="bg-primary text-primary-foreground px-6 py-3 rounded-lg text-sm font-medium transition-all"
                style={{
                  borderRadius: `${designTokens.buttonRadius}px`,
                }}
                onMouseEnter={e => {
                  (e.target as HTMLElement).style.opacity = String(designTokens.hoverOpacity);
                  (e.target as HTMLElement).style.transform = `scale(${designTokens.hoverScale})`;
                }}
                onMouseLeave={e => {
                  (e.target as HTMLElement).style.opacity = "1";
                  (e.target as HTMLElement).style.transform = "scale(1)";
                }}
              >
                مرر هنا للمعاينة
              </button>
              <div
                className="bg-card border border-border p-4 rounded-xl transition-all cursor-pointer"
                style={{
                  boxShadow: `0 ${4 * designTokens.shadowIntensity}px ${20 * designTokens.shadowIntensity}px hsl(var(--primary) / ${0.15 * designTokens.shadowIntensity})`,
                  borderRadius: `${designTokens.cardRadius}px`,
                }}
              >
                <p className="text-sm font-medium text-foreground">كارد بظل</p>
                <p className="text-xs text-muted-foreground">شدة: {Math.round(designTokens.shadowIntensity * 100)}%</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick switch theme */}
      <div className="bg-muted/50 border border-border rounded-xl p-4 flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-foreground">معاينة مباشرة</p>
          <p className="text-xs text-muted-foreground">غيّر وضع الموقع لمشاهدة التعديلات فوراً</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => { const newTheme = theme === "dark" ? "light" : "dark"; setTheme(newTheme); setEditMode(newTheme as "light" | "dark"); }}>
          {theme === "dark" ? <Sun className="w-4 h-4 ml-1" /> : <Moon className="w-4 h-4 ml-1" />}
          التبديل لـ{theme === "dark" ? "الفاتح" : "الداكن"}
        </Button>
      </div>
    </div>
  );
};

export default ThemeColorsEditor;
