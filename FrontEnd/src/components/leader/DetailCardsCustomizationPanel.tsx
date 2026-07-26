import React, { useState } from "react";
import { Settings, RotateCcw, Palette, Type, Grid3X3, ArrowUp, ArrowDown, GripVertical, Highlighter, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import type { DetailCardsConfig } from "./useDetailCardsCustomization";
import { DEFAULT_FIELD_KEYS } from "./useDetailCardsCustomization";

const FIELD_LABELS: Record<string, string> = {
  name: "الأسم",
  militaryNumber: "الرقم العسكري",
  registryNumber: "رقم السجل",
  qualification: "المؤهل",
  weapon: "السلاح",
  unit: "الوحدة",
  subUnit: "الجناح/الكتيبة",
  barracks: "العنبر",
  religion: "الديانة",
  maritalStatus: "الحالة الاجتماعية",
  governorate: "الاتجاه",
  specialization: "التخصص",
  job: "الوظيفة",
  transferUnit: "وحدة الترحيل",
  transferDate: "تاريخ الترحيل",
  attendance: "نوع التمام",
  secondaryAttendance: "التمام الفرعي",
  economicStatus: "الحالة الاقتصادية",
  arrivalDate: "تاريخ التسجيل",
  securityStatus: "الحالة الامنية",
  fitnessLevel: "مستوى اللياقة",
  higherCommittee: "اللجنة العليا",
  externalClinic: "العيادة الخارجية",
  internalClinic: "العيادة الداخلية",
  emergency: "الطوارئ",
};

interface Props {
  config: DetailCardsConfig;
  update: (updates: Partial<DetailCardsConfig>) => void;
  resetAll: () => void;
  moveField: (from: number, to: number) => void;
  toggleHighlight: (fieldKey: string) => void;
  isHighlighted: (fieldKey: string) => boolean;
  fieldKeys?: string[];
  fieldLabels?: Record<string, string>;
}

const ColorInput = ({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) => (
  <div className="flex items-center gap-2">
    <Label className="text-xs min-w-[60px]">{label}</Label>
    <div className="relative">
      <input
        type="color"
        value={value || "#888888"}
        onChange={(e) => onChange(e.target.value)}
        className="h-7 w-7 cursor-pointer rounded-md border border-input"
      />
    </div>
    {value && (
      <button onClick={() => onChange("")} className="text-[10px] text-destructive hover:underline">
        مسح
      </button>
    )}
  </div>
);

type TabType = "style" | "visibility" | "order" | "highlight";

const DetailCardsCustomizationPanel: React.FC<Props> = ({ config, update, resetAll, moveField, toggleHighlight, isHighlighted, fieldKeys, fieldLabels }) => {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<TabType>("style");

  const availableFieldKeys = fieldKeys || DEFAULT_FIELD_KEYS;
  const labels = { ...FIELD_LABELS, ...fieldLabels };
  const fieldOrder = config.fieldOrder.length > 0 ? config.fieldOrder : availableFieldKeys;
  const hiddenFields = config.hiddenFields || [];
  const toggleFieldVisibility = (fieldKey: string) => {
    update({
      hiddenFields: hiddenFields.includes(fieldKey)
        ? hiddenFields.filter((key) => key !== fieldKey)
        : [...hiddenFields, fieldKey],
    });
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="h-7 gap-1 text-xs">
          <Palette className="h-3 w-3" />تخصيص البطاقات
        </Button>
      </PopoverTrigger>

      <PopoverContent align="end" side="bottom" sideOffset={8} className="z-[95] w-[28rem] max-h-[75vh] overflow-y-auto p-4" dir="rtl">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-primary" />
            <h3 className="text-sm font-semibold text-foreground">تخصيص بطاقات البيانات</h3>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 bg-muted rounded-lg p-1">
            <button
              onClick={() => setTab("style")}
              className={`flex-1 text-xs py-1.5 rounded-md transition-colors ${tab === "style" ? "bg-card text-foreground shadow-sm font-semibold" : "text-muted-foreground hover:text-foreground"}`}
            >
              المظهر
            </button>
            <button
              onClick={() => setTab("visibility")}
              className={`flex-1 text-xs py-1.5 rounded-md transition-colors ${tab === "visibility" ? "bg-card text-foreground shadow-sm font-semibold" : "text-muted-foreground hover:text-foreground"}`}
            >
              إظهار الحقول
            </button>
            <button
              onClick={() => setTab("order")}
              className={`flex-1 text-xs py-1.5 rounded-md transition-colors ${tab === "order" ? "bg-card text-foreground shadow-sm font-semibold" : "text-muted-foreground hover:text-foreground"}`}
            >
              ترتيب الحقول
            </button>
            <button
              onClick={() => setTab("highlight")}
              className={`flex-1 text-xs py-1.5 rounded-md transition-colors ${tab === "highlight" ? "bg-card text-foreground shadow-sm font-semibold" : "text-muted-foreground hover:text-foreground"}`}
            >
              تمييز القيم
            </button>
          </div>

          {tab === "style" && (
            <>
              <div className="space-y-3">
                <h4 className="flex items-center gap-2 text-sm font-bold text-foreground">
                  <Grid3X3 className="h-4 w-4" />التوزيع
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-xs">عدد الأعمدة</Label>
                    <Slider value={[config.columns]} min={2} max={8} step={1} onValueChange={([v]) => update({ columns: v })} className="mt-1" />
                    <span className="text-[10px] text-muted-foreground">{config.columns} أعمدة</span>
                  </div>
                  <div>
                    <Label className="text-xs">المسافة بين البطاقات</Label>
                    <Slider value={[config.gap]} min={4} max={24} step={2} onValueChange={([v]) => update({ gap: v })} className="mt-1" />
                    <span className="text-[10px] text-muted-foreground">{config.gap}px</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-xs">حشوة البطاقة</Label>
                    <Slider value={[config.cardPadding]} min={8} max={32} step={2} onValueChange={([v]) => update({ cardPadding: v })} className="mt-1" />
                    <span className="text-[10px] text-muted-foreground">{config.cardPadding}px</span>
                  </div>
                  <div>
                    <Label className="text-xs">استدارة الحواف</Label>
                    <Slider value={[config.borderRadius]} min={4} max={28} step={2} onValueChange={([v]) => update({ borderRadius: v })} className="mt-1" />
                    <span className="text-[10px] text-muted-foreground">{config.borderRadius}px</span>
                  </div>
                </div>
              </div>

              <Separator />

              <div className="space-y-3">
                <h4 className="flex items-center gap-2 text-sm font-bold text-foreground">
                  <Type className="h-4 w-4" />الخطوط
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-xs">حجم خط التسمية</Label>
                    <Slider value={[config.labelFontSize]} min={9} max={20} step={1} onValueChange={([v]) => update({ labelFontSize: v })} className="mt-1" />
                    <span className="text-[10px] text-muted-foreground">{config.labelFontSize}px</span>
                  </div>
                  <div>
                    <Label className="text-xs">حجم خط القيمة</Label>
                    <Slider value={[config.valueFontSize]} min={10} max={24} step={1} onValueChange={([v]) => update({ valueFontSize: v })} className="mt-1" />
                    <span className="text-[10px] text-muted-foreground">{config.valueFontSize}px</span>
                  </div>
                </div>
              </div>

              <Separator />

              <div className="space-y-3">
                <h4 className="flex items-center gap-2 text-sm font-bold text-foreground">
                  <Palette className="h-4 w-4" />الألوان
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  <ColorInput label="لون التسمية" value={config.labelColor} onChange={(v) => update({ labelColor: v })} />
                  <ColorInput label="لون القيمة" value={config.valueColor} onChange={(v) => update({ valueColor: v })} />
                  <ColorInput label="خلفية البطاقة" value={config.cardBgColor} onChange={(v) => update({ cardBgColor: v })} />
                  <ColorInput label="حدود البطاقة" value={config.cardBorderColor} onChange={(v) => update({ cardBorderColor: v })} />
                </div>
              </div>
            </>
          )}

          {tab === "order" && (
            <div className="space-y-2">
              <p className="text-[11px] text-muted-foreground">اضغط الأسهم لتغيير ترتيب الحقول</p>
              <div className="space-y-1 max-h-[45vh] overflow-y-auto">
                {fieldOrder.map((key, idx) => (
                  <div key={key} className="flex items-center gap-2 bg-card border border-border rounded-lg px-3 py-2">
                    <GripVertical className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                    <span className="text-xs font-medium text-foreground flex-1">{labels[key] || key}</span>
                    <span className="text-[10px] text-muted-foreground min-w-[20px] text-center">{idx + 1}</span>
                    <div className="flex gap-0.5">
                      <button
                        disabled={idx === 0}
                        onClick={() => moveField(idx, idx - 1)}
                        className="p-1 rounded hover:bg-muted disabled:opacity-20 transition-colors"
                      >
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button
                        disabled={idx === fieldOrder.length - 1}
                        onClick={() => moveField(idx, idx + 1)}
                        className="p-1 rounded hover:bg-muted disabled:opacity-20 transition-colors"
                      >
                        <ArrowDown className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "visibility" && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4 text-primary" />
                <p className="text-[11px] text-muted-foreground">اختر الحقول التي تريد إظهارها في بطاقات البيانات</p>
              </div>
              <div className="space-y-1 max-h-[45vh] overflow-y-auto">
                {fieldOrder.map((key) => {
                  const visible = !hiddenFields.includes(key);
                  return (
                    <label key={key} className="flex items-center gap-3 bg-card border border-border rounded-lg px-3 py-2 cursor-pointer hover:bg-muted/50 transition-colors">
                      <Checkbox
                        checked={visible}
                        onCheckedChange={() => toggleFieldVisibility(key)}
                      />
                      {visible ? <Eye className="h-3.5 w-3.5 text-primary" /> : <EyeOff className="h-3.5 w-3.5 text-muted-foreground" />}
                      <span className="text-xs font-medium text-foreground flex-1">{labels[key] || key}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {tab === "highlight" && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Highlighter className="h-4 w-4 text-primary" />
                <p className="text-[11px] text-muted-foreground">اختر الحقول التي تريد تمييزها بلون مختلف</p>
              </div>
              <ColorInput label="لون التمييز" value={config.highlightColor || "#fbbf24"} onChange={(v) => update({ highlightColor: v })} />
              <Separator />
              <div className="space-y-1 max-h-[45vh] overflow-y-auto">
                {fieldOrder.map((key) => (
                  <label key={key} className="flex items-center gap-3 bg-card border border-border rounded-lg px-3 py-2 cursor-pointer hover:bg-muted/50 transition-colors">
                    <Checkbox
                      checked={isHighlighted(key)}
                      onCheckedChange={() => toggleHighlight(key)}
                    />
                    <span className="text-xs font-medium text-foreground flex-1">{labels[key] || key}</span>
                    {isHighlighted(key) && (
                      <div className="w-4 h-4 rounded-full border border-border" style={{ backgroundColor: config.highlightColor || "#fbbf24" }} />
                    )}
                  </label>
                ))}
              </div>
            </div>
          )}

          <Separator />

          <div className="flex justify-between gap-2">
            <Button
              variant="destructive"
              size="sm"
              className="gap-1 text-xs"
              onClick={() => {
                resetAll();
                toast.success("تم إعادة التعيين");
              }}
            >
              <RotateCcw className="h-3 w-3" />إعادة تعيين
            </Button>
            <Button size="sm" className="text-xs" onClick={() => setOpen(false)}>
              تم
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default DetailCardsCustomizationPanel;
