import { Plus, Trash2 } from "lucide-react";
import type { BarracksResourceItem } from "@/contexts/BarracksContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface BarracksResourceItemsEditorProps {
  capacity: number;
  items: BarracksResourceItem[];
  onChange: (items: BarracksResourceItem[]) => void;
  title?: string;
}

const BarracksResourceItemsEditor = ({ capacity, items, onChange, title = "محتويات العنبر" }: BarracksResourceItemsEditorProps) => {
  const updateItem = (index: number, updates: Partial<BarracksResourceItem>) => {
    onChange(items.map((item, currentIndex) => currentIndex === index ? { ...item, ...updates } : item));
  };

  const addItem = () => {
    onChange([
      ...items,
      { name: "", totalCount: capacity, workingCount: capacity, brokenCount: 0, sortOrder: items.length + 1 },
    ]);
  };

  const removeItem = (index: number) => {
    onChange(items.filter((_item, currentIndex) => currentIndex !== index));
  };

  return (
    <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-3">
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-sm font-bold text-foreground">{title}</h4>
        <Button type="button" size="sm" variant="outline" className="h-8 text-xs" onClick={addItem}>
          <Plus className="w-3.5 h-3.5 ml-1" />
          إضافة بند
        </Button>
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-3 max-h-[58vh] overflow-y-auto pr-1">
        {items.map((item, index) => {
          const totalCount = Number(item.totalCount ?? Number(item.workingCount || 0) + Number(item.brokenCount || 0));
          const rowTotal = Number(item.workingCount || 0) + Number(item.brokenCount || 0);
          const invalidTotal = rowTotal !== totalCount;
          return (
            <div key={`${item.id || "new"}-${index}`} className="rounded-xl border border-border bg-background p-3 space-y-3">
              <div className="flex items-start gap-2">
                <div className="flex-1 min-w-0">
                  <label className="mb-1 block text-xs font-bold text-muted-foreground">اسم البند</label>
                  <Input
                    value={item.name}
                    onChange={(event) => updateItem(index, { name: event.target.value })}
                    placeholder="اسم البند"
                    className="text-right"
                  />
                </div>
                <Button type="button" size="icon" variant="ghost" className="mt-5 h-10 w-10 shrink-0" onClick={() => removeItem(index)}>
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="min-w-0">
                  <label className="mb-1 block text-xs font-bold text-muted-foreground">إجمالي</label>
                  <Input
                    type="number"
                    min={0}
                    value={totalCount}
                    onChange={(event) => updateItem(index, { totalCount: Number(event.target.value) })}
                    placeholder="إجمالي"
                  />
                </div>
                <div className="min-w-0">
                  <label className="mb-1 block text-xs font-bold text-muted-foreground">صالح</label>
                  <Input
                    type="number"
                    min={0}
                    value={item.workingCount}
                    onChange={(event) => updateItem(index, { workingCount: Number(event.target.value) })}
                    placeholder="صالح"
                  />
                </div>
                <div className="min-w-0">
                  <label className="mb-1 block text-xs font-bold text-muted-foreground">عاطل</label>
                  <Input
                    type="number"
                    min={0}
                    value={item.brokenCount}
                    onChange={(event) => updateItem(index, { brokenCount: Number(event.target.value) })}
                    placeholder="عاطل"
                  />
                </div>
              </div>
              {invalidTotal && (
                <p className="mt-1 text-[11px] text-destructive">
                  يجب أن يساوي إجمالي هذا البند صالح + عاطل. الإجمالي: {totalCount}، الحالي: {rowTotal}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default BarracksResourceItemsEditor;
