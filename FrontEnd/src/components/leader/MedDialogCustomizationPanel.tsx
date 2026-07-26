import React, { useState } from "react";
import { Settings, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import type { MedDialogCustomConfig } from "./useMedDialogCustomization";

interface Props {
  config: MedDialogCustomConfig;
  update: (u: Partial<MedDialogCustomConfig>) => void;
  reset: () => void;
}

const MedDialogCustomizationPanel: React.FC<Props> = ({ config, update, reset }) => {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="h-7 gap-1 text-xs">
          <Settings className="h-3 w-3" />تخصيص
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" side="bottom" sideOffset={8} className="z-[200] w-72 p-4" dir="rtl">
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-foreground">تخصيص العرض</h3>
          <div>
            <Label className="text-xs">عدد الأعمدة</Label>
            <Slider value={[config.columns]} min={1} max={4} step={1} onValueChange={([v]) => update({ columns: v })} className="mt-1" />
            <span className="text-[10px] text-muted-foreground">{config.columns} أعمدة</span>
          </div>
          <div>
            <Label className="text-xs">حجم خط العنوان (العيادة/النتيجة/السبب)</Label>
            <Slider value={[config.labelFontSize]} min={9} max={20} step={1} onValueChange={([v]) => update({ labelFontSize: v })} className="mt-1" />
            <span className="text-[10px] text-muted-foreground">{config.labelFontSize}px</span>
          </div>
          <div>
            <Label className="text-xs">حجم خط القيمة</Label>
            <Slider value={[config.valueFontSize]} min={9} max={22} step={1} onValueChange={([v]) => update({ valueFontSize: v })} className="mt-1" />
            <span className="text-[10px] text-muted-foreground">{config.valueFontSize}px</span>
          </div>
          <div>
            <Label className="text-xs">حجم خط نوع العيادة (داخلية/طوارئ...)</Label>
            <Slider value={[config.clinicFontSize]} min={9} max={20} step={1} onValueChange={([v]) => update({ clinicFontSize: v })} className="mt-1" />
            <span className="text-[10px] text-muted-foreground">{config.clinicFontSize}px</span>
          </div>
          <Separator />
          <div className="flex justify-between gap-2">
            <Button variant="destructive" size="sm" className="gap-1 text-xs" onClick={() => { reset(); toast.success("تم إعادة التعيين"); }}>
              <RotateCcw className="h-3 w-3" />إعادة تعيين
            </Button>
            <Button size="sm" className="text-xs" onClick={() => setOpen(false)}>تم</Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default MedDialogCustomizationPanel;
