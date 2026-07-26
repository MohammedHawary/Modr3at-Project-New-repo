import React, { useState } from "react";
import { Settings, RotateCcw, Palette, Type, Grid3X3, Box } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import type { ProfileCustomConfig } from "./useProfileCustomization";

const ColorInput = ({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) => (
  <div className="flex items-center gap-2">
    <Label className="text-xs min-w-[60px]">{label}</Label>
    <div className="relative">
      <input type="color" value={value || "#888888"} onChange={e => onChange(e.target.value)}
        className="h-7 w-7 cursor-pointer rounded-md border border-input" />
    </div>
    {value && <button onClick={() => onChange("")} className="text-[10px] text-destructive hover:underline">مسح</button>}
  </div>
);

type TabType = "sections" | "items" | "fonts" | "records";

interface Props {
  config: ProfileCustomConfig;
  update: (updates: Partial<ProfileCustomConfig>) => void;
  resetAll: () => void;
}

const ProfileCustomizationPanel: React.FC<Props> = ({ config, update, resetAll }) => {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<TabType>("sections");

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="h-7 gap-1 text-xs">
          <Palette className="h-3 w-3" />تخصيص الملف
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" side="bottom" sideOffset={8} className="z-[110] w-[28rem] max-h-[75vh] overflow-y-auto p-4" dir="rtl">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-primary" />
            <h3 className="text-sm font-semibold text-foreground">تخصيص الملف الشخصي</h3>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 bg-muted rounded-lg p-1">
            {([
              { id: "sections" as TabType, label: "الأقسام" },
              { id: "items" as TabType, label: "العناصر" },
              { id: "fonts" as TabType, label: "الخطوط" },
              { id: "records" as TabType, label: "السجلات" },
            ]).map(t => (
              <button key={t.id} onClick={() => setTab(t.id)}
                className={`flex-1 text-xs py-1.5 rounded-md transition-colors ${tab === t.id ? "bg-card text-foreground shadow-sm font-semibold" : "text-muted-foreground hover:text-foreground"}`}>
                {t.label}
              </button>
            ))}
          </div>

          {tab === "sections" && (
            <div className="space-y-3">
              <h4 className="flex items-center gap-2 text-sm font-bold text-foreground"><Box className="h-4 w-4" />الأقسام الرئيسية</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs">سمك الحدود</Label>
                  <Slider value={[config.sectionBorderWidth]} min={0} max={6} step={0.5} onValueChange={([v]) => update({ sectionBorderWidth: v })} className="mt-1" />
                  <span className="text-[10px] text-muted-foreground">{config.sectionBorderWidth}px</span>
                </div>
                <div>
                  <Label className="text-xs">استدارة الحواف</Label>
                  <Slider value={[config.sectionBorderRadius]} min={0} max={32} step={2} onValueChange={([v]) => update({ sectionBorderRadius: v })} className="mt-1" />
                  <span className="text-[10px] text-muted-foreground">{config.sectionBorderRadius}px</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs">المسافة الداخلية</Label>
                  <Slider value={[config.sectionPadding]} min={8} max={40} step={2} onValueChange={([v]) => update({ sectionPadding: v })} className="mt-1" />
                  <span className="text-[10px] text-muted-foreground">{config.sectionPadding}px</span>
                </div>
                <div>
                  <Label className="text-xs">المسافة بين الأقسام</Label>
                  <Slider value={[config.sectionGap]} min={8} max={40} step={2} onValueChange={([v]) => update({ sectionGap: v })} className="mt-1" />
                  <span className="text-[10px] text-muted-foreground">{config.sectionGap}px</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <ColorInput label="لون الحدود" value={config.sectionBorderColor} onChange={v => update({ sectionBorderColor: v })} />
                <ColorInput label="لون الخلفية" value={config.sectionBgColor} onChange={v => update({ sectionBgColor: v })} />
              </div>
            </div>
          )}

          {tab === "items" && (
            <div className="space-y-3">
              <h4 className="flex items-center gap-2 text-sm font-bold text-foreground"><Grid3X3 className="h-4 w-4" />عناصر البيانات</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs">عدد أعمدة البيانات</Label>
                  <Slider value={[config.dataColumns]} min={2} max={6} step={1} onValueChange={([v]) => update({ dataColumns: v })} className="mt-1" />
                  <span className="text-[10px] text-muted-foreground">{config.dataColumns} أعمدة</span>
                </div>
                <div>
                  <Label className="text-xs">أعمدة الشاشة الكبيرة</Label>
                  <Slider value={[config.dataColumnsLg]} min={3} max={8} step={1} onValueChange={([v]) => update({ dataColumnsLg: v })} className="mt-1" />
                  <span className="text-[10px] text-muted-foreground">{config.dataColumnsLg} أعمدة</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs">استدارة العنصر</Label>
                  <Slider value={[config.itemBorderRadius]} min={0} max={24} step={2} onValueChange={([v]) => update({ itemBorderRadius: v })} className="mt-1" />
                  <span className="text-[10px] text-muted-foreground">{config.itemBorderRadius}px</span>
                </div>
                <div>
                  <Label className="text-xs">المسافة الداخلية</Label>
                  <Slider value={[config.itemPadding]} min={4} max={24} step={2} onValueChange={([v]) => update({ itemPadding: v })} className="mt-1" />
                  <span className="text-[10px] text-muted-foreground">{config.itemPadding}px</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <ColorInput label="لون حدود العنصر" value={config.itemBorderColor} onChange={v => update({ itemBorderColor: v })} />
                <ColorInput label="لون خلفية العنصر" value={config.itemBgColor} onChange={v => update({ itemBgColor: v })} />
              </div>
            </div>
          )}

          {tab === "fonts" && (
            <div className="space-y-3">
              <h4 className="flex items-center gap-2 text-sm font-bold text-foreground"><Type className="h-4 w-4" />الخطوط والألوان</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs">حجم خط التسمية</Label>
                  <Slider value={[config.labelFontSize]} min={8} max={18} step={1} onValueChange={([v]) => update({ labelFontSize: v })} className="mt-1" />
                  <span className="text-[10px] text-muted-foreground">{config.labelFontSize}px</span>
                </div>
                <div>
                  <Label className="text-xs">حجم خط القيمة</Label>
                  <Slider value={[config.valueFontSize]} min={10} max={24} step={1} onValueChange={([v]) => update({ valueFontSize: v })} className="mt-1" />
                  <span className="text-[10px] text-muted-foreground">{config.valueFontSize}px</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <ColorInput label="لون التسمية" value={config.labelColor} onChange={v => update({ labelColor: v })} />
                <ColorInput label="لون القيمة" value={config.valueColor} onChange={v => update({ valueColor: v })} />
              </div>
            </div>
          )}

          {tab === "records" && (
            <div className="space-y-3">
              <h4 className="flex items-center gap-2 text-sm font-bold text-foreground"><Grid3X3 className="h-4 w-4" />سجلات (الكشوفات / اللجان / الرماية / إلخ)</h4>
              <div>
                <Label className="text-xs">عدد الأعمدة</Label>
                <Slider value={[config.recordsColumns]} min={1} max={6} step={1} onValueChange={([v]) => update({ recordsColumns: v })} className="mt-1" />
                <span className="text-[10px] text-muted-foreground">{config.recordsColumns} أعمدة</span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs">حجم خط التسمية (العيادة/النتيجة)</Label>
                  <Slider value={[config.recordsLabelFontSize]} min={8} max={20} step={1} onValueChange={([v]) => update({ recordsLabelFontSize: v })} className="mt-1" />
                  <span className="text-[10px] text-muted-foreground">{config.recordsLabelFontSize}px</span>
                </div>
                <div>
                  <Label className="text-xs">حجم خط القيمة (النتيجة)</Label>
                  <Slider value={[config.recordsValueFontSize]} min={8} max={22} step={1} onValueChange={([v]) => update({ recordsValueFontSize: v })} className="mt-1" />
                  <span className="text-[10px] text-muted-foreground">{config.recordsValueFontSize}px</span>
                </div>
              </div>
            </div>
          )}

          <Separator />
          <div className="flex justify-between gap-2">
            <Button variant="destructive" size="sm" className="gap-1 text-xs" onClick={() => { resetAll(); toast.success("تم إعادة التعيين"); }}>
              <RotateCcw className="h-3 w-3" />إعادة تعيين
            </Button>
            <Button size="sm" className="text-xs" onClick={() => setOpen(false)}>تم</Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default ProfileCustomizationPanel;
