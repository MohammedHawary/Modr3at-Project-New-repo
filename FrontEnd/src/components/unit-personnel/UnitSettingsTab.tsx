// @ts-nocheck
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import SettingsPanel from "@/components/SettingsPanel";

const UnitSettingsTab = ({
  newSpecName,
  setNewSpecName,
  addSpecialization,
  specializations,
  removeSpecialization,
  confirm,
  toast,
}) => (
  <SettingsPanel>
    <div className="space-y-6">
      <div className="bg-card border border-border rounded-2xl p-6">
        <h3 className="font-heading text-lg font-bold text-foreground mb-4">إدارة التخصصات</h3>
        <div className="flex gap-3 mb-4">
          <Input
            id="unit-new-specialization"
            placeholder="اسم التخصص"
            value={newSpecName}
            className="rounded-xl flex-1"
            onChange={(e) => setNewSpecName(e.target.value)}
            onKeyDown={async (e) => {
              if (e.key !== "Enter") return;
              const value = newSpecName.trim();
              if (!value) return;
              if (specializations.some((sp) => sp === value)) {
                toast({ title: "التخصص موجود بالفعل", variant: "destructive" });
                return;
              }

              try {
                await addSpecialization(value);
                setNewSpecName("");
                toast({ title: "تم إضافة التخصص" });
              } catch (error) {
                toast({
                  title: "خطأ",
                  description: error instanceof Error ? error.message : "تعذر إضافة التخصص",
                  variant: "destructive",
                });
              }
            }}
          />
          <Button
            className="rounded-xl"
            onClick={async () => {
              const value = newSpecName.trim();
              if (!value) return;
              if (specializations.some((sp) => sp === value)) {
                toast({ title: "التخصص موجود بالفعل", variant: "destructive" });
                return;
              }

              try {
                await addSpecialization(value);
                setNewSpecName("");
                toast({ title: "تم إضافة التخصص" });
              } catch (error) {
                toast({
                  title: "خطأ",
                  description: error instanceof Error ? error.message : "تعذر إضافة التخصص",
                  variant: "destructive",
                });
              }
            }}
          >
            إضافة
          </Button>
        </div>
        {specializations.length === 0 ? (
          <p className="text-center text-muted-foreground py-4">لا توجد تخصصات مضافة بعد</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {specializations.map((sp) => (
              <span key={sp} className="inline-flex items-center gap-1.5 bg-muted/50 border border-border rounded-lg px-3 py-1.5 text-sm text-foreground">
                {sp}
                <button
                  onClick={() =>
                    confirm({
                      title: "حذف التخصص",
                      description: `هل أنت متأكد من حذف التخصص "${sp}"؟`,
                      onConfirm: async () => {
                        try {
                          await removeSpecialization(sp);
                          toast({ title: "تم حذف التخصص" });
                        } catch (error) {
                          toast({
                            title: "خطأ",
                            description: error instanceof Error ? error.message : "تعذر حذف التخصص",
                            variant: "destructive",
                          });
                        }
                      },
                    })
                  }
                  className="text-muted-foreground hover:text-destructive transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  </SettingsPanel>
);

export default UnitSettingsTab;
