import { Edit2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { SocialRecord, SocialStatusType } from "@/contexts/SocialContext";

type SocialTypesTabProps = {
  statusTypes: SocialStatusType[];
  records: SocialRecord[];
  setShowAddType: (value: boolean) => void;
  setEditingType: (value: { id: string; name: string } | null) => void;
  deleteStatusType: (id: string) => void;
  confirm: (options: { description: string; onConfirm: () => void }) => void;
};

const SocialTypesTab = ({
  statusTypes,
  records,
  setShowAddType,
  setEditingType,
  deleteStatusType,
  confirm,
}: SocialTypesTabProps) => {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="font-heading text-xl font-bold">
            أنواع الحالات الاجتماعية
          </h2>
          <p className="text-sm text-muted-foreground">
            قائمة مشتركة بين كل الوحدات
          </p>
        </div>
        <Button onClick={() => setShowAddType(true)}>
          <Plus className="w-4 h-4 ml-2" />
          إضافة نوع
        </Button>
      </div>
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/30">
            <tr>
              <th className="text-right p-3 font-medium text-muted-foreground">
                الاسم
              </th>
              <th className="text-right p-3 font-medium text-muted-foreground">
                عدد الجنود
              </th>
              <th className="text-right p-3 font-medium text-muted-foreground">
                إجراءات
              </th>
            </tr>
          </thead>
          <tbody>
            {statusTypes.map((t) => (
              <tr
                key={t.id}
                className="border-b border-border/50 hover:bg-muted/20"
              >
                <td className="p-3 font-medium">{t.name}</td>
                <td className="p-3">
                  {records.filter((r) => r.statusTypeId === t.id).length}
                </td>
                <td className="p-3 flex gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setEditingType({ id: t.id, name: t.name })}
                  >
                    <Edit2 className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      confirm({
                        description: `حذف "${t.name}"؟ سيؤدي لحذف كل سجلات هذه الحالة.`,
                        onConfirm: () => deleteStatusType(t.id),
                      })
                    }
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </td>
              </tr>
            ))}
            {statusTypes.length === 0 && (
              <tr>
                <td colSpan={3} className="p-8 text-center text-muted-foreground">
                  لا توجد أنواع. اضغط "إضافة نوع" للبدء.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SocialTypesTab;
