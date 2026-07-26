import { useEffect, useState } from "react";
import { useSiteContent, type Commander, type SiteContent, EGYPTIAN_RANKS } from "@/contexts/SiteContentContext";
import { RotateCcw, Save, ChevronDown, ChevronUp, Plus, Trash2, Eye, EyeOff } from "lucide-react";

const Section = ({ title, children, defaultOpen = false }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-border rounded-xl overflow-hidden">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between p-5 bg-card hover:bg-accent/50 transition-colors">
        <h3 className="font-heading text-lg font-bold text-foreground">{title}</h3>
        {open ? <ChevronUp className="w-5 h-5 text-muted-foreground" /> : <ChevronDown className="w-5 h-5 text-muted-foreground" />}
      </button>
      {open && <div className="p-5 bg-card/50 space-y-4 border-t border-border">{children}</div>}
    </div>
  );
};

const Field = ({ label, value, onChange, multiline = false }: { label: string; value: string; onChange: (v: string) => void; multiline?: boolean }) => (
  <div>
    <label className="block text-sm font-body text-muted-foreground mb-1.5">{label}</label>
    {multiline ? (
      <textarea value={value} onChange={(e) => onChange(e.target.value)} rows={3} className="w-full bg-background border border-border rounded-lg px-4 py-3 text-foreground text-right focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all resize-none" dir="rtl" />
    ) : (
      <input value={value} onChange={(e) => onChange(e.target.value)} className="w-full bg-background border border-border rounded-lg px-4 py-3 text-foreground text-right focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all" dir="rtl" />
    )}
  </div>
);

const SiteContentEditor = () => {
  const { content, updateContent, resetContent, error } = useSiteContent();
  const [draft, setDraft] = useState<SiteContent>(content);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setDraft(content);
  }, [content]);

  const handleSave = async () => {
    try {
      await updateContent(draft);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {
      setSaved(false);
    }
  };

  const handleReset = async () => {
    try {
      await resetContent();
      setSaved(false);
    } catch {
      setSaved(false);
    }
  };

  const updateCommander = (index: number, field: keyof Commander, value: string | boolean) => {
    const newCommanders = [...draft.commanders];
    newCommanders[index] = { ...newCommanders[index], [field]: value };
    setDraft({ ...draft, commanders: newCommanders });
  };

  const addCommander = () => {
    setDraft({
      ...draft,
      commanders: [...draft.commanders, { name: "قائد جديد", title: "المنصب", rank: "عميد" }],
    });
  };

  const removeCommander = (index: number) => {
    if (!confirm("هل تريد حذف هذا القائد نهائياً؟")) return;
    setDraft({
      ...draft,
      commanders: draft.commanders.filter((_, i) => i !== index),
    });
  };

  const toggleCommanderHidden = (index: number) => {
    updateCommander(index, "hidden", !draft.commanders[index].hidden);
  };

  const updateStat = (index: number, field: "num" | "label", value: string) => {
    const newStats = [...draft.stats];
    newStats[index] = { ...newStats[index], [field]: value };
    setDraft({ ...draft, stats: newStats });
  };

  const updateArmorItem = (index: number, field: "title" | "desc", value: string) => {
    const newItems = [...draft.armorItems];
    newItems[index] = { ...newItems[index], [field]: value };
    setDraft({ ...draft, armorItems: newItems });
  };

  return (
    <div className="max-w-3xl space-y-6">
      {error && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="flex items-center gap-3 justify-end">
        <button onClick={handleReset} className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-accent transition-colors text-sm">
          <RotateCcw className="w-4 h-4" />
          استعادة الافتراضي
        </button>
        <button onClick={handleSave} className="flex items-center gap-2 px-6 py-2.5 rounded-lg gradient-gold text-primary-foreground font-bold hover:scale-105 transition-all text-sm shadow-lg">
          <Save className="w-4 h-4" />
          {saved ? "تم الحفظ ✓" : "حفظ التغييرات"}
        </button>
      </div>

      <Section title="القسم الرئيسي (Hero)" defaultOpen>
        <Field label="العنوان الرئيسي" value={draft.heroTitle} onChange={(v) => setDraft({ ...draft, heroTitle: v })} />
        <Field label="العنوان الفرعي" value={draft.heroSubtitle} onChange={(v) => setDraft({ ...draft, heroSubtitle: v })} />
        <Field label="النص التحتي" value={draft.heroSubtitle2} onChange={(v) => setDraft({ ...draft, heroSubtitle2: v })} />
      </Section>

      <Section title="القيادة">
        <Field label="عنوان القسم" value={draft.commandersSectionTitle} onChange={(v) => setDraft({ ...draft, commandersSectionTitle: v })} />
        <Field label="وصف القسم" value={draft.commandersSectionSubtitle} onChange={(v) => setDraft({ ...draft, commandersSectionSubtitle: v })} />
        <div className="h-px bg-border my-4" />
        {draft.commanders.map((cmd, i) => (
          <div key={i} className={`p-4 border border-border/50 rounded-lg space-y-3 bg-background/50 ${cmd.hidden ? "opacity-50" : ""}`}>
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-primary">القائد {i + 1} {cmd.hidden && "(مخفي)"}</p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleCommanderHidden(i)}
                  className="p-1.5 rounded-md hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
                  title={cmd.hidden ? "إظهار" : "إخفاء"}
                >
                  {cmd.hidden ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => removeCommander(i)}
                  className="p-1.5 rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                  title="حذف"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            <Field label="الاسم" value={cmd.name} onChange={(v) => updateCommander(i, "name", v)} />
            <Field label="المنصب" value={cmd.title} onChange={(v) => updateCommander(i, "title", v)} />
            <div>
              <label className="block text-sm font-body text-muted-foreground mb-1.5">الرتبة</label>
              <select
                value={cmd.rank}
                onChange={(e) => updateCommander(i, "rank", e.target.value)}
                className="w-full bg-background border border-border rounded-lg px-4 py-3 text-foreground text-right focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                dir="rtl"
              >
                {EGYPTIAN_RANKS.map((r) => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
            </div>
          </div>
        ))}
        <button
          onClick={addCommander}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 border-dashed border-border hover:border-primary hover:bg-primary/5 text-muted-foreground hover:text-primary transition-all"
        >
          <Plus className="w-4 h-4" />
          إضافة قائد جديد
        </button>
      </Section>

      <Section title="سلاح المدرعات">
        <Field label="عنوان القسم" value={draft.armorSectionTitle} onChange={(v) => setDraft({ ...draft, armorSectionTitle: v })} />
        <Field label="وصف القسم" value={draft.armorSectionSubtitle} onChange={(v) => setDraft({ ...draft, armorSectionSubtitle: v })} />
        <div className="h-px bg-border my-4" />
        {draft.armorItems.map((item, i) => (
          <div key={i} className="p-4 border border-border/50 rounded-lg space-y-3 bg-background/50">
            <Field label="العنوان" value={item.title} onChange={(v) => updateArmorItem(i, "title", v)} />
            <Field label="الوصف" value={item.desc} onChange={(v) => updateArmorItem(i, "desc", v)} multiline />
          </div>
        ))}
      </Section>

      <Section title="عن المركز">
        <Field label="عنوان القسم" value={draft.aboutTitle} onChange={(v) => setDraft({ ...draft, aboutTitle: v })} />
        <Field label="الفقرة الأولى" value={draft.aboutText1} onChange={(v) => setDraft({ ...draft, aboutText1: v })} multiline />
        <Field label="الفقرة الثانية" value={draft.aboutText2} onChange={(v) => setDraft({ ...draft, aboutText2: v })} multiline />
        <div className="h-px bg-border my-4" />
        <p className="text-sm font-bold text-primary">الإحصائيات</p>
        {draft.stats.map((stat, i) => (
          <div key={i} className="grid grid-cols-2 gap-3">
            <Field label="الرقم" value={stat.num} onChange={(v) => updateStat(i, "num", v)} />
            <Field label="الوصف" value={stat.label} onChange={(v) => updateStat(i, "label", v)} />
          </div>
        ))}
      </Section>

      <Section title="الفوتر">
        <Field label="نص الفوتر" value={draft.footerText} onChange={(v) => setDraft({ ...draft, footerText: v })} />
        <Field label="حقوق النشر" value={draft.footerCopy} onChange={(v) => setDraft({ ...draft, footerCopy: v })} />
      </Section>
    </div>
  );
};

export default SiteContentEditor;
