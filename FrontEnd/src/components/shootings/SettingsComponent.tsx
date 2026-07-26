import { useState, useEffect, useCallback } from "react";
import { shootingService, type ShootingType } from "@/services/Shooting/ShootingService";
import SettingsPanel from "@/components/SettingsPanel";
import { Target, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useConfirm } from "@/components/ConfirmDialog";

const TRAINING_AUTHORITY_GRADES: { min: number; max: number; label: string }[] = [
  { min: 4, max: 4, label: "ممتاز" },
  { min: 3, max: 3, label: "جيد جداً" },
  { min: 2, max: 2, label: "جيد" },
  { min: 1, max: 1, label: "مقبول" },
  { min: 0, max: 0, label: "ضعيف" },
];

const GRADE_LABELS = ["ممتاز", "جيد جداً", "جيد", "مقبول", "ضعيف"];

const gradeColors: Record<string, string> = {
  "ممتاز": "bg-emerald-500/15 text-emerald-500",
  "جيد جداً": "bg-blue-500/15 text-blue-500",
  "جيد جدًا": "bg-blue-500/15 text-blue-500",
  "جيد": "bg-yellow-500/15 text-yellow-600",
  "مقبول": "bg-orange-500/15 text-orange-500",
  "ضعيف": "bg-destructive/15 text-destructive",
};

const SettingsComponent = () => {
  const [types, setTypes] = useState<ShootingType[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const confirm = useConfirm();

  const [showAddType, setShowAddType] = useState(false);
  const [newTypeName, setNewTypeName] = useState("");
  const [newTypeIsTA, setNewTypeIsTA] = useState(false);
  const [newTypeMaxScore, setNewTypeMaxScore] = useState("100");
  const [newTypeRanges, setNewTypeRanges] = useState<{ from: string; to: string; label: string }[]>([]);

  const fetchTypes = useCallback(async () => {
    setLoading(true);
    try {
      const data = await shootingService.getShootingTypes();
      setTypes(data);
    } catch {
      toast({ title: "فشل تحميل أنواع الرماية", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchTypes();
  }, [fetchTypes]);

  const handleAddType = async () => {
    if (!newTypeName.trim()) { toast({ title: "أدخل اسم النوع", variant: "destructive" }); return; }

    if (!newTypeIsTA) {
      const max = parseInt(newTypeMaxScore);
      if (isNaN(max) || max < 1) { toast({ title: "أدخل أقصى درجة صحيحة", variant: "destructive" }); return; }

      for (const r of newTypeRanges) {
        const from = parseInt(r.from);
        const to = parseInt(r.to);
        if (isNaN(from) || isNaN(to)) { toast({ title: "نطاق تقدير غير صحيح", variant: "destructive" }); return; }
        if (from > to) { toast({ title: `النطاق "${r.label}": من أكبر من إلى`, variant: "destructive" }); return; }
        if (to > max) { toast({ title: `النطاق "${r.label}": إلى أكبر من أقصى درجة`, variant: "destructive" }); return; }
        if (!r.label.trim()) { toast({ title: "أدخل اسم التقدير", variant: "destructive" }); return; }
      }
    }

    try {
      const ranges = newTypeIsTA ? [] : newTypeRanges.map(r => ({
        from: parseInt(r.from),
        to: parseInt(r.to),
        label: r.label,
      }));

      await shootingService.createShootingType({
        name: newTypeName.trim(),
        isTrainingAuthority: newTypeIsTA,
        maxScore: newTypeIsTA ? 4 : parseInt(newTypeMaxScore),
        scoreRanges: ranges,
        sortOrder: types.length,
      });

      toast({ title: "تم إضافة نوع الرماية" });
      setNewTypeName("");
      setNewTypeIsTA(false);
      setNewTypeMaxScore("100");
      setNewTypeRanges([]);
      setShowAddType(false);
      fetchTypes();
    } catch (err) {
      toast({
        title: "فشل إضافة النوع",
        description: err instanceof Error ? err.message : "حدث خطأ",
        variant: "destructive",
      });
    }
  };

  const handleDeleteType = async (type: ShootingType) => {
    try {
      await shootingService.deleteShootingType(type.id);
      toast({ title: `تم حذف "${type.name}"` });
      fetchTypes();
    } catch (err) {
      toast({
        title: "فشل الحذف",
        description: err instanceof Error ? err.message : "حدث خطأ",
        variant: "destructive",
      });
    }
  };

  return (
    <SettingsPanel extraTabLabel="أنواع الرماية">
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="font-heading text-2xl font-bold text-foreground flex items-center gap-2">
            <Target className="w-6 h-6 text-primary" />
            إعدادات أنواع الرماية
          </h2>
          <Button onClick={() => setShowAddType(true)}>
            <Plus className="w-4 h-4 ml-2" />إضافة نوع
          </Button>
        </div>

        {loading && (
          <div className="bg-card border border-border rounded-2xl p-12 text-center text-muted-foreground">
            جاري التحميل...
          </div>
        )}

        {!loading && types.length === 0 && (
          <div className="bg-card border border-border rounded-2xl p-12 text-center text-muted-foreground">
            لم يتم إضافة أنواع رماية بعد. أضف أول نوع من الزر أعلاه.
          </div>
        )}

        {!loading && types.length > 0 && (
          <div className="space-y-3">
            {types.map(type => (
              <div key={type.id} className="bg-card border border-border rounded-2xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <Target className="w-5 h-5 text-primary" />
                    <div>
                      <h3 className="font-bold text-foreground">{type.name}</h3>
                      <p className="text-xs text-muted-foreground">
                        {type.isTrainingAuthority ? "هيئة تدريب (4 طلقات)" : `أقصى درجة: ${type.maxScore}`}
                      </p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => confirm({
                      description: `هل أنت متأكد من حذف "${type.name}"؟ سيتم حذف جميع النتائج المرتبطة.`,
                      onConfirm: () => handleDeleteType(type),
                    })}
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>

                {type.isTrainingAuthority ? (
                  <div className="grid grid-cols-5 gap-2">
                    {TRAINING_AUTHORITY_GRADES.map(g => (
                      <div key={g.label} className={`text-center rounded-lg p-2 text-xs ${gradeColors[g.label] || "bg-muted"}`}>
                        <p className="font-bold">{g.min}</p>
                        <p>{g.label}</p>
                      </div>
                    ))}
                  </div>
                ) : type.scoreRanges && type.scoreRanges.length > 0 ? (
                  <div className="grid grid-cols-5 gap-2">
                    {type.scoreRanges.map((r, i) => (
                      <div key={i} className={`rounded-lg p-2 text-xs text-center ${gradeColors[r.label] || "bg-muted/30 text-muted-foreground"}`}>
                        <p className="font-bold text-foreground">{r.from} - {r.to}</p>
                        <p>{r.label}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">لم يتم تحديد نطاقات التقدير</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Type Dialog */}
      <Dialog open={showAddType} onOpenChange={v => { if (!v) { setNewTypeName(""); setNewTypeIsTA(false); setNewTypeMaxScore("100"); setNewTypeRanges([]); } setShowAddType(v); }}>
        <DialogContent dir="rtl" className="max-w-lg">
          <DialogHeader><DialogTitle>إضافة نوع رماية جديد</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm text-muted-foreground">اسم النوع</label>
              <Input value={newTypeName} onChange={e => setNewTypeName(e.target.value)} placeholder="مثال: رماية كلاشنكوف" />
            </div>
            <div className="flex items-center justify-between">
              <label className="text-sm text-foreground">تابعة لهيئة تدريب</label>
              <Switch checked={newTypeIsTA} onCheckedChange={setNewTypeIsTA} />
            </div>
            {newTypeIsTA ? (
              <div className="bg-muted/30 rounded-xl p-4 space-y-2">
                <p className="text-sm font-medium text-foreground">نظام هيئة تدريب (4 طلقات):</p>
                <div className="grid grid-cols-5 gap-2">
                  {TRAINING_AUTHORITY_GRADES.map(g => (
                    <div key={g.label} className={`text-center rounded-lg p-2 text-xs ${gradeColors[g.label] || "bg-muted"}`}>
                      <p className="font-bold">{g.min}</p>
                      <p>{g.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <>
                <div>
                  <label className="text-sm text-muted-foreground">أقصى درجة</label>
                  <Input type="number" value={newTypeMaxScore} onChange={e => setNewTypeMaxScore(e.target.value)} min="1" />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-sm text-foreground">نطاقات التقدير</label>
                    <Button size="sm" variant="outline" onClick={() => setNewTypeRanges([...newTypeRanges, { from: "", to: "", label: "" }])}>
                      <Plus className="w-3 h-3 ml-1" />إضافة نطاق
                    </Button>
                  </div>
                  {newTypeRanges.map((r, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <Input type="number" value={r.from} onChange={e => { const n = [...newTypeRanges]; n[i].from = e.target.value; setNewTypeRanges(n); }} placeholder="من" className="w-20" />
                      <span className="text-muted-foreground text-xs">إلى</span>
                      <Input type="number" value={r.to} onChange={e => { const n = [...newTypeRanges]; n[i].to = e.target.value; setNewTypeRanges(n); }} placeholder="إلى" className="w-20" />
                      <Select
                        value={r.label}
                        onValueChange={value => { const n = [...newTypeRanges]; n[i].label = value; setNewTypeRanges(n); }}
                      >
                        <SelectTrigger className="flex-1 min-w-[150px]">
                          <SelectValue placeholder="اختر التقدير" />
                        </SelectTrigger>
                        <SelectContent dir="rtl">
                          {GRADE_LABELS.map(label => (
                            <SelectItem key={label} value={label}>{label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Button size="sm" variant="ghost" onClick={() => setNewTypeRanges(newTypeRanges.filter((_, j) => j !== i))}>
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              </>
            )}
            <Button onClick={handleAddType} className="w-full">إضافة</Button>
          </div>
        </DialogContent>
      </Dialog>
    </SettingsPanel>
  );
};

export default SettingsComponent;
