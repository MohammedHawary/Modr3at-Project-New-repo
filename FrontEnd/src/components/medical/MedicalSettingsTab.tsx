import { Activity, AlertTriangle, ClipboardList, Plus, Settings, Stethoscope, Syringe, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import SettingsPanel from "@/components/SettingsPanel";
import { FIXED_DISMISSAL_RESULTS } from "@/constants/medicalSettings";

const SETTINGS_SECTIONS = [
  { key: "specialties", label: "العيادات التخصصية", icon: Stethoscope },
  { key: "hospitals", label: "المستشفيات", icon: Activity },
  { key: "visitResults", label: "نتائج الكشف", icon: ClipboardList },
  { key: "internalVisitResults", label: "نتائج الكشف الداخلي", icon: ClipboardList },
  { key: "internalMedicalStatuses", label: "الموقف الطبي داخلي", icon: ClipboardList },
  { key: "dismissalReasons", label: "أسباب الرفت", icon: AlertTriangle },
  { key: "dismissalResults", label: "نتائج اللجنة العليا", icon: ClipboardList },
  { key: "serumTypes", label: "أنواع الأمصال", icon: Syringe },
];

const MedicalSettingsTab = ({ settings, settingsNewItems, setSettingsNewItems, addItem, removeItem, confirm, serumTypes, addSerumType, deleteSerumType, toast }: any) => {
  return (
    <SettingsPanel>
      <div className="space-y-6">
        <h3 className="text-lg font-bold text-foreground flex items-center gap-2"><Settings className="w-5 h-5 text-primary" />إعدادات القوائم المنسدلة</h3>
        <p className="text-sm text-muted-foreground">أضف أو احذف العناصر من القوائم المنسدلة المستخدمة في النماذج.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {SETTINGS_SECTIONS.map(({ key, label, icon: SectionIcon }) => {
            if (key === "serumTypes") {
              return (
                <div key={key} className="bg-card border border-border rounded-2xl p-5 space-y-3">
                  <div className="flex items-center gap-2 mb-2">
                    <SectionIcon className="w-5 h-5 text-primary" />
                    <h4 className="font-bold text-foreground">{label}</h4>
                    <span className="text-xs text-muted-foreground mr-auto">({(serumTypes || []).length})</span>
                  </div>
                  <div className="flex gap-2">
                    <Input
                      value={settingsNewItems[key] || ""}
                      onChange={(e) => setSettingsNewItems((prev: any) => ({ ...prev, [key]: e.target.value }))}
                      placeholder={`أضف ${label} جديد...`}
                      className="rounded-xl h-9 text-sm flex-1"
                      onKeyDown={async (e) => {
                        if (e.key === "Enter" && (settingsNewItems[key] || "").trim()) {
                          try {
                            await addSerumType((settingsNewItems[key] || "").trim());
                            setSettingsNewItems((prev: any) => ({ ...prev, [key]: "" }));
                            toast({ title: "تم إضافة نوع المصل" });
                          } catch (error) {
                            toast({ title: "خطأ", description: error instanceof Error ? error.message : "فشل إضافة نوع المصل", variant: "destructive" });
                          }
                        }
                      }}
                    />
                    <Button
                      size="sm"
                      className="h-9 px-3"
                      onClick={async () => {
                        const name = (settingsNewItems[key] || "").trim();
                        if (!name) return;
                        try {
                          await addSerumType(name);
                          setSettingsNewItems((prev: any) => ({ ...prev, [key]: "" }));
                          toast({ title: "تم إضافة نوع المصل" });
                        } catch (error) {
                          toast({ title: "خطأ", description: error instanceof Error ? error.message : "فشل إضافة نوع المصل", variant: "destructive" });
                        }
                      }}
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="space-y-1 max-h-60 overflow-y-auto">
                    {(serumTypes || []).map((type: any) => (
                      <div key={type.id} className="flex items-center justify-between gap-2 px-3 py-2 bg-muted/30 rounded-xl text-sm group hover:bg-muted/50 transition-colors">
                        <span>{type.name}</span>
                        <button
                          onClick={() => confirm({
                            description: `هل أنت متأكد من حذف "${type.name}"؟`,
                            onConfirm: async () => {
                              try {
                                await deleteSerumType(type.id);
                                toast({ title: "تم حذف نوع المصل" });
                              } catch (error) {
                                toast({ title: "خطأ", description: error instanceof Error ? error.message : "فشل حذف نوع المصل", variant: "destructive" });
                              }
                            },
                          })}
                          className="opacity-0 group-hover:opacity-100 text-destructive hover:text-destructive/80 transition-all"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                    {(!serumTypes || serumTypes.length === 0) && (
                      <div className="px-3 py-6 text-center text-sm text-muted-foreground">لا توجد أنواع أمصال مضافة</div>
                    )}
                  </div>
                </div>
              );
            }

            return (
              <div key={key} className="bg-card border border-border rounded-2xl p-5 space-y-3">
                <div className="flex items-center gap-2 mb-2"><SectionIcon className="w-5 h-5 text-primary" /><h4 className="font-bold text-foreground">{label}</h4><span className="text-xs text-muted-foreground mr-auto">({settings[key].length})</span></div>
                <div className="flex gap-2">
                  <Input value={settingsNewItems[key] || ""} onChange={(e) => setSettingsNewItems((prev: any) => ({ ...prev, [key]: e.target.value }))} placeholder={`أضف ${label} جديد...`} className="rounded-xl h-9 text-sm flex-1" onKeyDown={async (e) => { if (e.key === "Enter" && (settingsNewItems[key] || "").trim()) { try { await addItem(key, settingsNewItems[key]); setSettingsNewItems((prev: any) => ({ ...prev, [key]: "" })); } catch (error) { toast({ title: "خطأ", description: error instanceof Error ? error.message : "فشل حفظ الإعداد", variant: "destructive" }); } } }} />
                  <Button size="sm" className="h-9 px-3" onClick={async () => { if ((settingsNewItems[key] || "").trim()) { try { await addItem(key, settingsNewItems[key]); setSettingsNewItems((prev: any) => ({ ...prev, [key]: "" })); } catch (error) { toast({ title: "خطأ", description: error instanceof Error ? error.message : "فشل حفظ الإعداد", variant: "destructive" }); } } }}><Plus className="w-4 h-4" /></Button>
                </div>
                <div className="space-y-1 max-h-60 overflow-y-auto">
                  {settings[key].map((item: string) => {
                    const isFixed = key === "dismissalResults" && FIXED_DISMISSAL_RESULTS.includes(item);
                    return (
                      <div key={item} className="flex items-center justify-between gap-2 px-3 py-2 bg-muted/30 rounded-xl text-sm group hover:bg-muted/50 transition-colors">
                        <span>{item}{isFixed ? <span className="text-[10px] text-muted-foreground mr-1">(ثابت)</span> : ""}</span>
                        {!isFixed && <button onClick={() => confirm({ description: `هل أنت متأكد من حذف "${item}"؟`, onConfirm: async () => { try { await removeItem(key, item); } catch (error) { toast({ title: "خطأ", description: error instanceof Error ? error.message : "فشل حذف الإعداد", variant: "destructive" }); } } })} className="opacity-0 group-hover:opacity-100 text-destructive hover:text-destructive/80 transition-all"><X className="w-3.5 h-3.5" /></button>}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </SettingsPanel>
  );
};

export default MedicalSettingsTab;
