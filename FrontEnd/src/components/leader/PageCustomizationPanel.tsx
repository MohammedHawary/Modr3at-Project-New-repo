import React, { useState } from "react";
import { Settings, RotateCcw, CreditCard, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import type { PageCustomConfig, PageElementOverride } from "./usePageCustomization";

const ColorInput = ({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) => (
  <div className="flex items-center gap-2">
    <Label className="text-xs min-w-[50px]">{label}</Label>
    <div className="relative">
      <input type="color" value={value || "#888888"} onChange={e => onChange(e.target.value)}
        className="w-7 h-7 rounded-md border border-input cursor-pointer" />
    </div>
    {value && <button onClick={() => onChange("")} className="text-[10px] text-destructive hover:underline">مسح</button>}
  </div>
);

const CardEditor = ({ config, onChange }: {
  config: PageElementOverride;
  onChange: (updates: Partial<PageElementOverride>) => void;
}) => (
  <div className="space-y-3">
    <h4 className="text-sm font-bold text-foreground flex items-center gap-2"><CreditCard className="w-4 h-4" />الكاردات</h4>
    <div className="grid grid-cols-2 gap-3">
      <div>
        <Label className="text-xs">سمك البوردر</Label>
        <Slider value={[config.borderWidth ?? 1]} min={0} max={6} step={0.5}
          onValueChange={([v]) => onChange({ borderWidth: v })} className="mt-1" />
        <span className="text-[10px] text-muted-foreground">{config.borderWidth ?? 1}px</span>
      </div>
      <div>
        <Label className="text-xs">استدارة البوردر</Label>
        <Slider value={[config.borderRadius ?? 16]} min={0} max={32} step={1}
          onValueChange={([v]) => onChange({ borderRadius: v })} className="mt-1" />
        <span className="text-[10px] text-muted-foreground">{config.borderRadius ?? 16}px</span>
      </div>
    </div>
    <div className="grid grid-cols-2 gap-3">
      <div>
        <Label className="text-xs">حجم خط الرقم</Label>
        <Slider value={[config.valueFontSize ?? 30]} min={16} max={50} step={1}
          onValueChange={([v]) => onChange({ valueFontSize: v })} className="mt-1" />
        <span className="text-[10px] text-muted-foreground">{config.valueFontSize ?? 30}px</span>
      </div>
      <div>
        <Label className="text-xs">حجم خط العنوان</Label>
        <Slider value={[config.labelFontSize ?? 14]} min={10} max={24} step={1}
          onValueChange={([v]) => onChange({ labelFontSize: v })} className="mt-1" />
        <span className="text-[10px] text-muted-foreground">{config.labelFontSize ?? 14}px</span>
      </div>
    </div>
    <div className="grid grid-cols-2 gap-3">
      <div>
        <Label className="text-xs">المسافة الداخلية</Label>
        <Slider value={[config.padding ?? 20]} min={4} max={40} step={2}
          onValueChange={([v]) => onChange({ padding: v })} className="mt-1" />
        <span className="text-[10px] text-muted-foreground">{config.padding ?? 20}px</span>
      </div>
      <div />
    </div>
    <div className="grid grid-cols-2 gap-3">
      <ColorInput label="لون البوردر" value={config.borderColor || ""} onChange={v => onChange({ borderColor: v || undefined })} />
      <ColorInput label="لون الخلفية" value={config.bgColor || ""} onChange={v => onChange({ bgColor: v || undefined })} />
    </div>
  </div>
);

const FilterEditor = ({ config, onChange }: {
  config: PageElementOverride;
  onChange: (updates: Partial<PageElementOverride>) => void;
}) => (
  <div className="space-y-3">
    <h4 className="text-sm font-bold text-foreground flex items-center gap-2"><SlidersHorizontal className="w-4 h-4" />الفلاتر</h4>
    <div className="grid grid-cols-2 gap-3">
      <div>
        <Label className="text-xs">سمك البوردر</Label>
        <Slider value={[config.borderWidth ?? 1]} min={0} max={6} step={0.5}
          onValueChange={([v]) => onChange({ borderWidth: v })} className="mt-1" />
        <span className="text-[10px] text-muted-foreground">{config.borderWidth ?? 1}px</span>
      </div>
      <div>
        <Label className="text-xs">استدارة البوردر</Label>
        <Slider value={[config.borderRadius ?? 16]} min={0} max={32} step={1}
          onValueChange={([v]) => onChange({ borderRadius: v })} className="mt-1" />
        <span className="text-[10px] text-muted-foreground">{config.borderRadius ?? 16}px</span>
      </div>
    </div>
    <div className="grid grid-cols-2 gap-3">
      <div>
        <Label className="text-xs">حجم الخط</Label>
        <Slider value={[config.fontSize ?? 14]} min={10} max={22} step={1}
          onValueChange={([v]) => onChange({ fontSize: v })} className="mt-1" />
        <span className="text-[10px] text-muted-foreground">{config.fontSize ?? 14}px</span>
      </div>
      <div>
        <Label className="text-xs">المسافة الداخلية</Label>
        <Slider value={[config.padding ?? 16]} min={4} max={40} step={2}
          onValueChange={([v]) => onChange({ padding: v })} className="mt-1" />
        <span className="text-[10px] text-muted-foreground">{config.padding ?? 16}px</span>
      </div>
    </div>
    <div className="grid grid-cols-2 gap-3">
      <ColorInput label="لون البوردر" value={config.borderColor || ""} onChange={v => onChange({ borderColor: v || undefined })} />
      <ColorInput label="لون الخلفية" value={config.bgColor || ""} onChange={v => onChange({ bgColor: v || undefined })} />
    </div>
  </div>
);

interface Props {
  config: PageCustomConfig;
  updateCards: (updates: Partial<PageElementOverride>) => void;
  updateFilters: (updates: Partial<PageElementOverride>) => void;
  resetAll: () => void;
}

const PageCustomizationPanel: React.FC<Props> = ({ config, updateCards, updateFilters, resetAll }) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="outline" size="sm" className="h-7 text-xs gap-1" onClick={() => setOpen(true)}>
        <SlidersHorizontal className="w-3 h-3" />تخصيص الصفحة
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto" dir="rtl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Settings className="w-5 h-5 text-primary" />تخصيص مظهر الصفحة</DialogTitle>
          </DialogHeader>

          <div className="space-y-5">
            <CardEditor config={config.cards} onChange={updateCards} />
            <Separator />
            <FilterEditor config={config.filters} onChange={updateFilters} />
            <Separator />
            <div className="flex justify-between">
              <Button variant="destructive" size="sm" className="text-xs gap-1" onClick={() => { resetAll(); toast.success("تم إعادة التعيين"); }}>
                <RotateCcw className="w-3 h-3" />إعادة تعيين
              </Button>
              <Button size="sm" className="text-xs" onClick={() => setOpen(false)}>تم</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default PageCustomizationPanel;
