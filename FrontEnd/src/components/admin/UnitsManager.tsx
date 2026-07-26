import { useState } from "react";
import { useUnits, type SubUnit } from "@/contexts/UnitsContext";
import { Plus, Trash2, ChevronDown, ChevronUp, Building2, GitBranch, Edit2, Check, X } from "lucide-react";
import { useConfirm } from "@/components/ConfirmDialog";

const subUnitTypes = [
  { value: "PLATOON", label: "فصيلة" },
  { value: "COMPANY", label: "سرية" },
  { value: "BATTALION", label: "كتيبة" },
  { value: "BRIGADE", label: "لواء" },
  { value: "DIVISION", label: "فرقة" },
  { value: "SPECIAL", label: "خاصة" },
];

const UnitsManager = () => {
  const { units, addUnit, updateUnit, deleteUnit, addSubUnit, updateSubUnit, deleteSubUnit } = useUnits();
  const confirm = useConfirm();
  const [newUnitName, setNewUnitName] = useState("");
  const [newUnitCommander, setNewUnitCommander] = useState("");
  const [newUnitDesc, setNewUnitDesc] = useState("");
  const [expandedUnit, setExpandedUnit] = useState<string | null>(null);
  const [addingSubTo, setAddingSubTo] = useState<string | null>(null);
  const [editingUnit, setEditingUnit] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ name: "", commander: "", description: "" });

  // New sub-unit form state
  const [newSub, setNewSub] = useState<Omit<SubUnit, "id">>({ name: "", type: "PLATOON", commander: "", description: "" });

  const handleAddUnit = () => {
    if (!newUnitName.trim()) return;
    addUnit({ name: newUnitName.trim(), commander: newUnitCommander.trim(), description: newUnitDesc.trim() });
    setNewUnitName("");
    setNewUnitCommander("");
    setNewUnitDesc("");
  };

  const handleAddSubUnit = (unitId: string) => {
    if (!newSub.name.trim()) return;
    addSubUnit(unitId, { ...newSub, name: newSub.name.trim() });
    setNewSub({ name: "", type: "PLATOON", commander: "", description: "" });
    setAddingSubTo(null);
  };

  const startEditUnit = (unit: typeof units[0]) => {
    setEditingUnit(unit.id);
    setEditForm({ name: unit.name, commander: unit.commander || "", description: unit.description || "" });
  };

  const saveEditUnit = (id: string) => {
    updateUnit(id, { name: editForm.name, commander: editForm.commander, description: editForm.description });
    setEditingUnit(null);
  };

  return (
    <div className="max-w-3xl space-y-6">
      {/* Add new unit */}
      <div className="border border-border rounded-xl p-5 bg-card space-y-4">
        <h3 className="font-heading text-lg font-bold text-foreground flex items-center gap-2">
          <Plus className="w-5 h-5 text-primary" />
          إضافة وحدة جديدة
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input value={newUnitName} onChange={(e) => setNewUnitName(e.target.value)} placeholder="اسم الوحدة *" className="bg-background border border-border rounded-lg px-4 py-3 text-foreground text-right focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:text-muted-foreground" dir="rtl" />
          <input value={newUnitCommander} onChange={(e) => setNewUnitCommander(e.target.value)} placeholder="قائد الوحدة (اختياري)" className="bg-background border border-border rounded-lg px-4 py-3 text-foreground text-right focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:text-muted-foreground" dir="rtl" />
        </div>
        <textarea value={newUnitDesc} onChange={(e) => setNewUnitDesc(e.target.value)} placeholder="وصف الوحدة (اختياري)" rows={2} className="w-full bg-background border border-border rounded-lg px-4 py-3 text-foreground text-right focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all resize-none placeholder:text-muted-foreground" dir="rtl" />
        <button onClick={handleAddUnit} disabled={!newUnitName.trim()} className="flex items-center gap-2 px-6 py-2.5 rounded-lg gradient-gold text-primary-foreground font-bold hover:scale-105 transition-all text-sm shadow-lg disabled:opacity-50 disabled:hover:scale-100">
          <Plus className="w-4 h-4" />
          إضافة الوحدة
        </button>
      </div>

      {/* Units list */}
      {units.length === 0 && (
        <div className="text-center py-16">
          <Building2 className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
          <p className="text-muted-foreground">لا توجد وحدات حالياً. أضف وحدة جديدة للبدء.</p>
        </div>
      )}

      {units.map((unit) => {
        const isExpanded = expandedUnit === unit.id;
        const isEditing = editingUnit === unit.id;

        return (
          <div key={unit.id} className="border border-border rounded-xl overflow-hidden bg-card">
            {/* Unit header */}
            <div className="flex items-center gap-3 p-5">
              <button onClick={() => setExpandedUnit(isExpanded ? null : unit.id)} className="shrink-0">
                {isExpanded ? <ChevronUp className="w-5 h-5 text-muted-foreground" /> : <ChevronDown className="w-5 h-5 text-muted-foreground" />}
              </button>
              <Building2 className="w-6 h-6 text-primary shrink-0" />

              {isEditing ? (
                <div className="flex-1 space-y-2">
                  <input value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} className="w-full bg-background border border-border rounded-lg px-3 py-2 text-foreground text-right focus:outline-none focus:ring-2 focus:ring-primary/50" dir="rtl" />
                  <input value={editForm.commander} onChange={(e) => setEditForm({ ...editForm, commander: e.target.value })} placeholder="القائد" className="w-full bg-background border border-border rounded-lg px-3 py-2 text-foreground text-right focus:outline-none focus:ring-2 focus:ring-primary/50 placeholder:text-muted-foreground" dir="rtl" />
                  <textarea value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} placeholder="الوصف" rows={2} className="w-full bg-background border border-border rounded-lg px-3 py-2 text-foreground text-right focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none placeholder:text-muted-foreground" dir="rtl" />
                  <div className="flex gap-2">
                    <button onClick={() => saveEditUnit(unit.id)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-sm hover:bg-primary/20 transition-colors">
                      <Check className="w-4 h-4" /> حفظ
                    </button>
                    <button onClick={() => setEditingUnit(null)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-muted text-muted-foreground text-sm hover:bg-muted/80 transition-colors">
                      <X className="w-4 h-4" /> إلغاء
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex-1 min-w-0" onClick={() => setExpandedUnit(isExpanded ? null : unit.id)} role="button">
                  <h4 className="font-heading text-lg font-bold text-foreground">{unit.name}</h4>
                  {unit.commander && <p className="text-sm text-muted-foreground">القائد: {unit.commander}</p>}
                  {unit.description && <p className="text-xs text-muted-foreground mt-1">{unit.description}</p>}
                  <p className="text-xs text-primary mt-1">{unit.subUnits.length} وحدة فرعية</p>
                </div>
              )}

              {!isEditing && (
                <div className="flex items-center gap-1 shrink-0">
                  <button onClick={() => startEditUnit(unit)} className="p-2 rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground transition-colors">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => confirm({ description: `هل أنت متأكد من حذف الوحدة "${unit.name}"؟`, onConfirm: () => deleteUnit(unit.id) })} className="p-2 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {/* Expanded content */}
            {isExpanded && (
              <div className="border-t border-border p-5 space-y-4 bg-background/50">
                {/* Sub-units */}
                {unit.subUnits.map((sub) => (
                  <SubUnitCard key={sub.id} sub={sub} unitId={unit.id} onUpdate={updateSubUnit} onDelete={deleteSubUnit} />
                ))}

                {unit.subUnits.length === 0 && !addingSubTo && (
                  <p className="text-center text-muted-foreground text-sm py-4">لا توجد كتائب أو أجنحة. أضف واحدة جديدة.</p>
                )}

                {/* Add sub-unit form */}
                {addingSubTo === unit.id ? (
                  <div className="border border-primary/20 rounded-xl p-4 space-y-3 bg-card">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <input value={newSub.name} onChange={(e) => setNewSub({ ...newSub, name: e.target.value })} placeholder="اسم الكتيبة / الجناح *" className="bg-background border border-border rounded-lg px-4 py-3 text-foreground text-right focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:text-muted-foreground" dir="rtl" />
                      <select value={newSub.type} onChange={(e) => setNewSub({ ...newSub, type: e.target.value as SubUnit["type"] })} className="bg-background border border-border rounded-lg px-4 py-3 text-foreground text-right focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all" dir="rtl">
                        {subUnitTypes.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                      </select>
                    </div>
                    <input value={newSub.commander || ""} onChange={(e) => setNewSub({ ...newSub, commander: e.target.value })} placeholder="القائد (اختياري)" className="w-full bg-background border border-border rounded-lg px-4 py-3 text-foreground text-right focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:text-muted-foreground" dir="rtl" />
                    <textarea value={newSub.description || ""} onChange={(e) => setNewSub({ ...newSub, description: e.target.value })} placeholder="الوصف (اختياري)" rows={2} className="w-full bg-background border border-border rounded-lg px-4 py-3 text-foreground text-right focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all resize-none placeholder:text-muted-foreground" dir="rtl" />
                    <div className="flex gap-2">
                      <button onClick={() => handleAddSubUnit(unit.id)} disabled={!newSub.name.trim()} className="flex items-center gap-2 px-5 py-2 rounded-lg gradient-gold text-primary-foreground font-bold text-sm hover:scale-105 transition-all disabled:opacity-50 disabled:hover:scale-100">
                        <Plus className="w-4 h-4" /> إضافة
                      </button>
                      <button onClick={() => setAddingSubTo(null)} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-muted text-muted-foreground text-sm hover:bg-muted/80 transition-colors">
                        إلغاء
                      </button>
                    </div>
                  </div>
                ) : (
                  <button onClick={() => { setAddingSubTo(unit.id); setNewSub({ name: "", type: "PLATOON", commander: "", description: "" }); }} className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border-2 border-dashed border-border hover:border-primary/30 text-muted-foreground hover:text-primary transition-all text-sm">
                    <Plus className="w-4 h-4" />
                    إضافة كتيبة / جناح
                  </button>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

const SubUnitCard = ({ sub, unitId, onUpdate, onDelete }: {
  sub: SubUnit;
  unitId: string;
  onUpdate: (unitId: string, subId: string, data: Partial<Omit<SubUnit, "id">>) => void;
  onDelete: (unitId: string, subId: string) => void;
}) => {
  const confirm = useConfirm();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(sub);

  const save = () => {
    onUpdate(unitId, sub.id, { name: form.name, type: form.type, commander: form.commander, description: form.description });
    setEditing(false);
  };

  const typeColors: Record<string, string> = {
    PLATOON: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    COMPANY: "bg-green-500/10 text-green-500 border-green-500/20",
    BATTALION: "bg-primary/10 text-primary border-primary/20",
    BRIGADE: "bg-purple-500/10 text-purple-500 border-purple-500/20",
    DIVISION: "bg-red-500/10 text-red-500 border-red-500/20",
    SPECIAL: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
  };

  if (editing) {
    return (
      <div className="border border-primary/20 rounded-lg p-4 space-y-3 bg-card">
        <div className="grid grid-cols-2 gap-3">
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="bg-background border border-border rounded-lg px-3 py-2 text-foreground text-right focus:outline-none focus:ring-2 focus:ring-primary/50" dir="rtl" />
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as SubUnit["type"] })} className="bg-background border border-border rounded-lg px-3 py-2 text-foreground text-right focus:outline-none focus:ring-2 focus:ring-primary/50" dir="rtl">
            {subUnitTypes.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </div>
        <input value={form.commander || ""} onChange={(e) => setForm({ ...form, commander: e.target.value })} placeholder="القائد" className="w-full bg-background border border-border rounded-lg px-3 py-2 text-foreground text-right focus:outline-none focus:ring-2 focus:ring-primary/50 placeholder:text-muted-foreground" dir="rtl" />
        <div className="flex gap-2">
          <button onClick={save} className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-sm"><Check className="w-4 h-4" /> حفظ</button>
          <button onClick={() => setEditing(false)} className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-muted text-muted-foreground text-sm"><X className="w-4 h-4" /> إلغاء</button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 p-4 rounded-lg border border-border/50 bg-card hover:border-border transition-colors">
      <GitBranch className="w-4 h-4 text-muted-foreground shrink-0" />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="font-heading font-bold text-foreground">{sub.name}</span>
          <span className={`text-[10px] px-2 py-0.5 rounded-full border ${typeColors[sub.type] || typeColors["أخرى"]}`}>{sub.type}</span>
        </div>
        {sub.commander && <p className="text-xs text-muted-foreground">القائد: {sub.commander}</p>}
      </div>
      <div className="flex items-center gap-1 shrink-0">
        <button onClick={() => { setForm(sub); setEditing(true); }} className="p-1.5 rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground transition-colors">
          <Edit2 className="w-3.5 h-3.5" />
        </button>
        <button onClick={() => confirm({ description: `هل أنت متأكد من حذف "${sub.name}"؟`, onConfirm: () => onDelete(unitId, sub.id) })} className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors">
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

export default UnitsManager;
