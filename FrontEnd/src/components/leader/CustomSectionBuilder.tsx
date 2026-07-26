import React, { useState } from "react";
import { Plus, Trash2, Save, X, PlusCircle, Database, Edit2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  AVAILABLE_TABLES,
  type CustomSectionConfig,
  type CustomCardConfig,
  type AggregationType,
  type TableMeta,
} from "./useCustomSections";

const AGGREGATION_LABELS: Record<AggregationType, string> = {
  count: "عدد الصفوف",
  count_filtered: "عدد بفلتر",
  sum: "مجموع",
  avg: "متوسط",
  distinct_count: "عدد القيم الفريدة",
};

function generateId() {
  return `custom_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

// ─── Card Config Form ───
function CardConfigForm({
  card,
  onChange,
  onRemove,
}: {
  card: CustomCardConfig;
  onChange: (c: CustomCardConfig) => void;
  onRemove: () => void;
}) {
  const tableMeta = AVAILABLE_TABLES.find(t => t.id === card.table);
  const needsColumn = ["sum", "avg", "distinct_count"].includes(card.aggregation);
  const needsFilter = card.aggregation === "count_filtered";
  const numericColumns = tableMeta?.columns.filter(c => c.type === "number") || [];
  const allColumns = tableMeta?.columns || [];

  return (
    <div className="border border-border rounded-lg p-3 space-y-2 bg-muted/30">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-foreground">كارد</span>
        <button onClick={onRemove} className="text-destructive hover:text-destructive/80">
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Label */}
      <div className="space-y-1">
        <Label className="text-xs">عنوان الكارد</Label>
        <Input
          value={card.label}
          onChange={e => onChange({ ...card, label: e.target.value })}
          placeholder="مثال: عدد الجنود"
          className="h-8 text-sm"
        />
      </div>

      {/* Table */}
      <div className="space-y-1">
        <Label className="text-xs">الجدول</Label>
        <Select
          value={card.table}
          onValueChange={v => onChange({ ...card, table: v, column: "", filterColumn: "", filterValue: "" })}
        >
          <SelectTrigger className="h-8 text-sm">
            <SelectValue placeholder="اختر الجدول" />
          </SelectTrigger>
          <SelectContent>
            {AVAILABLE_TABLES.map(t => (
              <SelectItem key={t.id} value={t.id}>{t.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Aggregation */}
      <div className="space-y-1">
        <Label className="text-xs">نوع العملية</Label>
        <Select
          value={card.aggregation}
          onValueChange={v => onChange({ ...card, aggregation: v as AggregationType })}
        >
          <SelectTrigger className="h-8 text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(AGGREGATION_LABELS).map(([k, v]) => (
              <SelectItem key={k} value={k}>{v}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Column for sum/avg/distinct */}
      {needsColumn && (
        <div className="space-y-1">
          <Label className="text-xs">العمود</Label>
          <Select value={card.column || ""} onValueChange={v => onChange({ ...card, column: v })}>
            <SelectTrigger className="h-8 text-sm">
              <SelectValue placeholder="اختر العمود" />
            </SelectTrigger>
            <SelectContent>
              {allColumns.map(c => (
                <SelectItem key={c.id} value={c.id}>{c.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Filter for count_filtered */}
      {needsFilter && (
        <>
          <div className="space-y-1">
            <Label className="text-xs">عمود الفلتر</Label>
            <Select value={card.filterColumn || ""} onValueChange={v => onChange({ ...card, filterColumn: v })}>
              <SelectTrigger className="h-8 text-sm">
                <SelectValue placeholder="اختر العمود" />
              </SelectTrigger>
              <SelectContent>
                {allColumns.map(c => (
                  <SelectItem key={c.id} value={c.id}>{c.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">القيمة</Label>
            <Input
              value={card.filterValue || ""}
              onChange={e => onChange({ ...card, filterValue: e.target.value })}
              placeholder="مثال: متزوج"
              className="h-8 text-sm"
            />
          </div>
        </>
      )}
    </div>
  );
}

// ─── Section Form Dialog ───
export function SectionFormDialog({
  existingSection,
  onSave,
  trigger,
}: {
  existingSection?: CustomSectionConfig;
  onSave: (section: CustomSectionConfig) => void;
  trigger: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(existingSection?.title || "");
  const [cards, setCards] = useState<CustomCardConfig[]>(
    existingSection?.cards || []
  );

  const resetForm = () => {
    if (existingSection) {
      setTitle(existingSection.title);
      setCards([...existingSection.cards]);
    } else {
      setTitle("");
      setCards([]);
    }
  };

  const addCard = () => {
    setCards([
      ...cards,
      {
        id: generateId(),
        label: "",
        table: "soldiers",
        aggregation: "count",
      },
    ]);
  };

  const updateCard = (idx: number, card: CustomCardConfig) => {
    const newCards = [...cards];
    newCards[idx] = card;
    setCards(newCards);
  };

  const removeCard = (idx: number) => {
    setCards(cards.filter((_, i) => i !== idx));
  };

  const handleSave = () => {
    if (!title.trim()) {
      toast.error("يجب إدخال عنوان القسم");
      return;
    }
    if (cards.length === 0) {
      toast.error("يجب إضافة كارد واحد على الأقل");
      return;
    }
    const invalidCard = cards.find(c => !c.label.trim());
    if (invalidCard) {
      toast.error("يجب إدخال عنوان لكل كارد");
      return;
    }
    const needsColumn = cards.find(c => 
      ["sum", "avg", "distinct_count"].includes(c.aggregation) && !c.column
    );
    if (needsColumn) {
      toast.error(`يجب اختيار العمود للكارد: ${needsColumn.label}`);
      return;
    }
    const needsFilter = cards.find(c => 
      c.aggregation === "count_filtered" && (!c.filterColumn || !c.filterValue)
    );
    if (needsFilter) {
      toast.error(`يجب تحديد عمود وقيمة الفلتر للكارد: ${needsFilter.label}`);
      return;
    }

    onSave({
      id: existingSection?.id || generateId(),
      title: title.trim(),
      cards,
    });
    setOpen(false);
    toast.success(existingSection ? "تم تحديث القسم" : "تم إضافة القسم");
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (v) resetForm();
      }}
    >
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Database className="w-5 h-5 text-primary" />
            {existingSection ? "تعديل القسم" : "إضافة قسم مخصص"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Section title */}
          <div className="space-y-1">
            <Label className="text-sm font-bold">عنوان القسم</Label>
            <Input
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="مثال: إحصائيات التموين"
              className="h-9"
            />
          </div>

          {/* Cards */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-bold">الكاردات</Label>
              <Button variant="outline" size="sm" onClick={addCard} className="h-7 text-xs">
                <PlusCircle className="w-3.5 h-3.5 ml-1" />
                إضافة كارد
              </Button>
            </div>

            {cards.length === 0 && (
              <p className="text-xs text-muted-foreground text-center py-4">
                لم يتم إضافة كاردات بعد
              </p>
            )}

            {cards.map((card, idx) => (
              <CardConfigForm
                key={card.id}
                card={card}
                onChange={c => updateCard(idx, c)}
                onRemove={() => removeCard(idx)}
              />
            ))}
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setOpen(false)} className="h-8">
              <X className="w-4 h-4 ml-1" />
              إلغاء
            </Button>
            <Button onClick={handleSave} className="h-8">
              <Save className="w-4 h-4 ml-1" />
              حفظ
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Custom Sections Manager (shown in edit mode) ───
export default function CustomSectionsManager({
  sections,
  onAdd,
  onUpdate,
  onRemove,
}: {
  sections: CustomSectionConfig[];
  onAdd: (s: CustomSectionConfig) => void;
  onUpdate: (id: string, s: CustomSectionConfig) => void;
  onRemove: (id: string) => void;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-bold text-foreground flex items-center gap-2">
          <Database className="w-4 h-4 text-primary" />
          أقسام مخصصة
        </h4>
        <SectionFormDialog
          onSave={onAdd}
          trigger={
            <Button variant="outline" size="sm" className="h-7 text-xs">
              <Plus className="w-3.5 h-3.5 ml-1" />
              إضافة قسم
            </Button>
          }
        />
      </div>

      {sections.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {sections.map(s => (
            <div
              key={s.id}
              className="flex items-center gap-1 bg-muted rounded-lg px-2 py-1 text-xs"
            >
              <span className="font-medium">{s.title}</span>
              <span className="text-muted-foreground">({s.cards.length} كارد)</span>
              <SectionFormDialog
                existingSection={s}
                onSave={updated => onUpdate(s.id, updated)}
                trigger={
                  <button className="p-0.5 hover:text-primary">
                    <Edit2 className="w-3 h-3" />
                  </button>
                }
              />
              <button
                onClick={() => onRemove(s.id)}
                className="p-0.5 hover:text-destructive"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
