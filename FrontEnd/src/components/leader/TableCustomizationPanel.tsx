import React, { useState } from "react";
import { Settings, RotateCcw, Palette, Type, Circle, Square, Minus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import type { TableCustomConfig, ColumnOverride } from "./useTableCustomization";

interface Props {
  config: TableCustomConfig;
  columns: { key: string; label: string }[];
  updateColumn: (key: string, override: Partial<ColumnOverride>) => void;
  updateGlobal: (updates: Partial<Omit<TableCustomConfig, "columns">>) => void;
  resetAll: () => void;
}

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

const TableCustomizationPanel: React.FC<Props> = ({ config, columns, updateColumn, updateGlobal, resetAll }) => {
  const [open, setOpen] = useState(false);
  const [selectedCol, setSelectedCol] = useState<string | null>(null);

  return (
    <>
      <Button variant="outline" size="sm" className="h-7 text-xs gap-1" onClick={() => setOpen(true)}>
        <Palette className="w-3 h-3" />تخصيص الجدول
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto" dir="rtl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Settings className="w-5 h-5 text-primary" />تخصيص مظهر الجدول</DialogTitle>
          </DialogHeader>

          <div className="space-y-5">
            {/* Global Settings */}
            <div className="space-y-3">
              <h4 className="text-sm font-bold text-foreground flex items-center gap-2"><Type className="w-4 h-4" />إعدادات عامة</h4>
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs">حجم خط الهيدر</Label>
                  <Slider value={[config.globalHeaderFontSize || 12]} min={9} max={18} step={1}
                    onValueChange={([v]) => updateGlobal({ globalHeaderFontSize: v })} className="mt-1" />
                  <span className="text-[10px] text-muted-foreground">{config.globalHeaderFontSize || 12}px</span>
                </div>
                <div>
                  <Label className="text-xs">حجم خط القيم</Label>
                  <Slider value={[config.globalFontSize || 13]} min={9} max={20} step={1}
                    onValueChange={([v]) => updateGlobal({ globalFontSize: v })} className="mt-1" />
                  <span className="text-[10px] text-muted-foreground">{config.globalFontSize || 13}px</span>
                </div>
              </div>

              <ColorInput label="لون الهوفر" value={config.hoverColor || ""} onChange={v => updateGlobal({ hoverColor: v || undefined })} />
              
              <div className="flex items-center gap-4">
                <ColorInput label="لون الفاصل" value={config.separatorColor || ""} onChange={v => updateGlobal({ separatorColor: v || undefined })} />
                <div className="flex-1">
                  <Label className="text-xs">سمك الفاصل</Label>
                  <Slider value={[config.separatorSize || 1]} min={0} max={5} step={0.5}
                    onValueChange={([v]) => updateGlobal({ separatorSize: v })} className="mt-1" />
                  <span className="text-[10px] text-muted-foreground">{config.separatorSize || 1}px</span>
                </div>
              </div>
            </div>

            <Separator />

            {/* Column Settings */}
            <div className="space-y-3">
              <h4 className="text-sm font-bold text-foreground flex items-center gap-2"><Palette className="w-4 h-4" />تخصيص الأعمدة</h4>
              <div className="flex flex-wrap gap-1.5">
                {columns.map(col => (
                  <button key={col.key} onClick={() => setSelectedCol(selectedCol === col.key ? null : col.key)}
                    className={`text-xs px-2.5 py-1.5 rounded-lg border transition-colors ${
                      selectedCol === col.key ? "bg-primary text-primary-foreground border-primary" : "bg-muted/50 border-border hover:border-primary/50"
                    }`}>
                    {config.columns[col.key]?.label || col.label}
                  </button>
                ))}
              </div>

              {selectedCol && (() => {
                const col = columns.find(c => c.key === selectedCol);
                const override = config.columns[selectedCol] || {};
                if (!col) return null;
                return (
                  <div className="bg-muted/30 rounded-xl p-3 space-y-3 border border-border/50">
                    <h5 className="text-xs font-bold text-foreground">{col.label}</h5>
                    
                    <div>
                      <Label className="text-xs">اسم العمود (اختياري)</Label>
                      <Input value={override.label || ""} onChange={e => updateColumn(selectedCol, { label: e.target.value || undefined })}
                        placeholder={col.label} className="h-8 text-xs mt-1" />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <ColorInput label="لون الهيدر" value={override.headerColor || ""} onChange={v => updateColumn(selectedCol, { headerColor: v || undefined })} />
                      <ColorInput label="لون القيم" value={override.valueColor || ""} onChange={v => updateColumn(selectedCol, { valueColor: v || undefined })} />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-xs">حجم الهيدر</Label>
                        <Slider value={[override.headerFontSize || config.globalHeaderFontSize || 12]} min={9} max={18} step={1}
                          onValueChange={([v]) => updateColumn(selectedCol, { headerFontSize: v })} className="mt-1" />
                        <span className="text-[10px] text-muted-foreground">{override.headerFontSize || config.globalHeaderFontSize || 12}px</span>
                      </div>
                      <div>
                        <Label className="text-xs">حجم القيم</Label>
                        <Slider value={[override.valueFontSize || config.globalFontSize || 13]} min={9} max={20} step={1}
                          onValueChange={([v]) => updateColumn(selectedCol, { valueFontSize: v })} className="mt-1" />
                        <span className="text-[10px] text-muted-foreground">{override.valueFontSize || config.globalFontSize || 13}px</span>
                      </div>
                    </div>

                    <Separator />
                    
                    <div>
                      <Label className="text-xs">تمييز القيم</Label>
                      <div className="flex gap-2 mt-1">
                        {(["none", "circle", "square"] as const).map(style => (
                          <button key={style} onClick={() => updateColumn(selectedCol, { highlightStyle: style })}
                            className={`flex items-center gap-1 text-xs px-2 py-1 rounded-md border transition-colors ${
                              (override.highlightStyle || "none") === style ? "bg-primary text-primary-foreground" : "bg-muted/50 border-border"
                            }`}>
                            {style === "none" && <><Minus className="w-3 h-3" />بدون</>}
                            {style === "circle" && <><Circle className="w-3 h-3" />دائرة</>}
                            {style === "square" && <><Square className="w-3 h-3" />مربع</>}
                          </button>
                        ))}
                      </div>
                      
                      {override.highlightStyle && override.highlightStyle !== "none" && (
                        <div className="mt-2 space-y-2">
                          <ColorInput label="لون التمييز" value={override.highlightColor || ""} onChange={v => updateColumn(selectedCol, { highlightColor: v || undefined })} />
                          <div>
                            <Label className="text-xs">القيم المميزة (فاصل بفاصلة، اتركه فارغ لتمييز الكل)</Label>
                            <Input value={(override.highlightValues || []).join(",")} onChange={e => {
                              const vals = e.target.value ? e.target.value.split(",").map(v => v.trim()).filter(Boolean) : [];
                              updateColumn(selectedCol, { highlightValues: vals.length ? vals : undefined });
                            }} placeholder="مثال: متابع,فحص" className="h-8 text-xs mt-1" />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>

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

export default TableCustomizationPanel;
