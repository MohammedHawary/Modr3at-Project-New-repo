import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth, SystemUser, UnitUser } from "@/contexts/AuthContext";
import { useUnits } from "@/contexts/UnitsContext";
import { usePhases } from "@/contexts/PhasesContext";
import { useSoldiers } from "@/contexts/SoldiersContext";
import { Shield, LogOut, Home, FileEdit, Users, Settings, BarChart3, Bell, FolderOpen, Building2, Image as ImageIcon, UserPlus, Trash2, Edit2, Archive, Play, RefreshCw, KeyRound, Eye, EyeOff, Palette, Crosshair, Package, Download, Upload, ClipboardCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { adminPhasesService } from "@/services/Admin/AdminServicePhases";
import { ChangePasswordForm } from "@/components/ChangePasswordForm";
import SiteContentEditor from "@/components/admin/SiteContentEditor";
import UnitsManager from "@/components/admin/UnitsManager";
import ImagesEditor from "@/components/admin/ImagesEditor";
import ThemeColorsEditor from "@/components/admin/ThemeColorsEditor";
import SystemUsersAdminManager from "@/components/admin/SystemUsersManager";
import AdminUnitUsersManager from "@/components/admin/AdminUnitUsersManager";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { useConfirm } from "@/components/ConfirmDialog";

const selectClass = "w-full h-10 rounded-xl border border-input bg-background px-3 py-2 text-sm";

const navItems = [
  { id: "content", label: "تعديل المحتوى", icon: FileEdit },
  { id: "images", label: "صور الموقع", icon: ImageIcon },
  { id: "units", label: "الوحدات والكتائب", icon: Building2 },
  { id: "users-manage", label: "إدارة المستخدمين", icon: KeyRound },
  { id: "unit-users", label: "مستخدمي الوحدات", icon: UserPlus },
  { id: "phases", label: "إدارة المراحل", icon: Archive },
  { id: "selection-tests", label: "اختبارات الانتقاء", icon: ClipboardCheck },
  { id: "soldiers", label: "إدارة الجنود", icon: Users, soon: true },
  { id: "reports", label: "التقارير", icon: BarChart3, soon: true },
  { id: "files", label: "الملفات", icon: FolderOpen, soon: true },
  { id: "notifications", label: "الإشعارات", icon: Bell, soon: true },
  { id: "theme", label: "ألوان الموقع", icon: Palette },
  { id: "settings", label: "الإعدادات", icon: Settings },
];

const roleLabels: Record<string, string> = {
  admin: "مدير النظام",
  personnel: "شئون الأفراد",
  medical: "الطبية",
  security: "الأمن",
  fitness: "اللياقة البدنية",
  literacy: "محو الأمية",
  shooting: "الرماية",
  supplies: "المهمات",
  viewer: "مستعلم",
  unit: "وحدة",
  leader: "القائد",
  leader2: "شاشة القائد TV",
};

const SystemUsersManager = () => {
  const { systemUsers, addSystemUser, updateSystemUser, deleteSystemUser, unitUsers } = useAuth();
  const { toast } = useToast();
  const confirm = useConfirm();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ id: "", password: "", role: "personnel" as string, label: "" });
  const [editUser, setEditUser] = useState<(SystemUser & { newPassword: string }) | null>(null);

  const handleAdd = async () => {
    if (!form.id || !form.password || !form.role) {
      toast({ title: "أكمل البيانات", variant: "destructive" });
      return;
    }
    const result = await addSystemUser(form.id, form.password, form.role, form.label || roleLabels[form.role] || form.role);
    if (!result.success) {
      toast({ title: result.error || "حدث خطأ", variant: "destructive" });
      return;
    }
    toast({ title: "تم إضافة المستخدم" });
    setForm({ id: "", password: "", role: "personnel", label: "" });
    setShowAdd(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="font-heading text-xl font-bold flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-primary" />
            إدارة المستخدمين
          </h3>
          <p className="text-sm text-muted-foreground">إضافة وتعديل وحذف مستخدمين النظام وتغيير كلمات السر</p>
        </div>
        <Button onClick={() => setShowAdd(true)}>
          <UserPlus className="w-4 h-4 ml-2" />إضافة مستخدم
        </Button>
      </div>

      {/* Info cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        {["admin", "personnel", "medical", "security", "fitness", "literacy", "viewer"].map((role) => {
          const count = systemUsers.filter(u => u.role === role).length;
          return (
            <div key={role} className="bg-card border border-border rounded-xl p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <KeyRound className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">{roleLabels[role]}</p>
                <p className="text-xs text-muted-foreground">{count} مستخدم</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Users table */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-right p-3 font-medium text-muted-foreground">اسم المستخدم</th>
              <th className="text-right p-3 font-medium text-muted-foreground">الوسم</th>
              <th className="text-right p-3 font-medium text-muted-foreground">الدور</th>
              <th className="text-right p-3 font-medium text-muted-foreground">إجراءات</th>
            </tr>
          </thead>
          <tbody>
            {systemUsers.map((u) => (
              <tr key={u.id} className="border-b border-border/50 hover:bg-muted/20">
                <td className="p-3 font-medium text-foreground">{u.id}</td>
                <td className="p-3 text-foreground">{u.label}</td>
                <td className="p-3">
                  <span className={`text-xs px-2.5 py-1 rounded-lg font-medium ${
                    u.role === "admin" ? "bg-primary/15 text-primary" :
                    u.role === "personnel" ? "bg-accent text-accent-foreground" :
                    "bg-secondary text-secondary-foreground"
                  }`}>
                    {roleLabels[u.role || ""] || u.role}
                  </span>
                </td>
                <td className="p-3 flex gap-1">
                  <Button size="sm" variant="ghost" onClick={() => setEditUser({ ...u, newPassword: "" })}>
                    <Edit2 className="w-4 h-4" />
                  </Button>
                  {systemUsers.filter(s => s.role === "admin").length <= 1 && u.role === "admin" ? (
                    <Button size="sm" variant="ghost" disabled title="لا يمكن حذف آخر مدير">
                      <Trash2 className="w-4 h-4 text-muted-foreground" />
                    </Button>
                  ) : (
                    <Button size="sm" variant="ghost" onClick={() => confirm({ description: `هل أنت متأكد من حذف المستخدم "${u.id}"؟`, onConfirm: async () => { await deleteSystemUser(u.id); toast({ title: "تم حذف المستخدم" }); } })}>
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  )}
                </td>
              </tr>
            ))}
            {systemUsers.length === 0 && (
              <tr><td colSpan={4} className="p-8 text-center text-muted-foreground">لا يوجد مستخدمين</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add dialog */}
      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent dir="rtl" className="max-w-md">
          <DialogHeader><DialogTitle>إضافة مستخدم جديد</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm text-muted-foreground">الدور</label>
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className={selectClass}>
                <option value="admin">مدير النظام</option>
                <option value="personnel">شئون الأفراد</option>
                <option value="medical">الطبية</option>
                <option value="security">الأمن</option>
                <option value="fitness">اللياقة البدنية</option>
                <option value="literacy">محو الأمية</option>
                <option value="leader">القائد</option>
                <option value="leader2">شاشة القائد TV</option>
                <option value="viewer">مستعلم</option>
              </select>
            </div>
            <div>
              <label className="text-sm text-muted-foreground">اسم المستخدم (لتسجيل الدخول)</label>
              <Input value={form.id} onChange={(e) => setForm({ ...form, id: e.target.value })} placeholder="مثال: admin2" />
            </div>
            <div>
              <label className="text-sm text-muted-foreground">كلمة المرور</label>
              <Input value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="كلمة المرور" type="password" />
            </div>
            <div>
              <label className="text-sm text-muted-foreground">وسم (اختياري)</label>
              <Input value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} placeholder="مثال: مدير النظام الاحتياطي" />
            </div>
            <Button onClick={handleAdd} className="w-full">إضافة</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit dialog */}
      <Dialog open={!!editUser} onOpenChange={() => setEditUser(null)}>
        <DialogContent dir="rtl" className="max-w-md">
          <DialogHeader><DialogTitle>تعديل المستخدم: {editUser?.id}</DialogTitle></DialogHeader>
          {editUser && (
            <div className="space-y-4">
              <div>
                <label className="text-sm text-muted-foreground">الدور</label>
                <select value={editUser.role || ""} onChange={(e) => setEditUser({ ...editUser, role: e.target.value as any })} className={selectClass}>
                  <option value="admin">مدير النظام</option>
                  <option value="personnel">شئون الأفراد</option>
                  <option value="medical">الطبية</option>
                  <option value="security">الأمن</option>
                   <option value="fitness">اللياقة البدنية</option>
                   <option value="literacy">محو الأمية</option>
                    <option value="leader">القائد</option>
                    <option value="leader2">شاشة القائد TV</option>
                    <option value="viewer">مستعلم</option>
                </select>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">كلمة مرور جديدة (اتركها فارغة لعدم التغيير)</label>
                <Input value={editUser.newPassword} onChange={(e) => setEditUser({ ...editUser, newPassword: e.target.value })} type="password" placeholder="كلمة مرور جديدة..." />
              </div>
              <div>
                <label className="text-sm text-muted-foreground">الوسم</label>
                <Input value={editUser.label} onChange={(e) => setEditUser({ ...editUser, label: e.target.value })} />
              </div>
              <Button onClick={() => {
                updateSystemUser(editUser.id, {
                  password: editUser.newPassword || undefined,
                  label: editUser.label,
                  role: editUser.role as string || undefined,
                });
                toast({ title: "تم تعديل المستخدم بنجاح" });
                setEditUser(null);
              }} className="w-full">حفظ التعديلات</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

const PhasesManager = () => {
  const { phases, reopenPhase, deletePhase, reloadPhases } = usePhases();
  const { soldiers, reloadSoldiers } = useSoldiers();
  const { toast } = useToast();
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string; year: string; count: number } | null>(null);
  const [confirmText, setConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [backingUpId, setBackingUpId] = useState<string | null>(null);
  const [restoring, setRestoring] = useState(false);
  const [progress, setProgress] = useState<{ open: boolean; mode: "backup" | "restore"; step: string; current: number; total: number; status: "running" | "success" | "error"; message?: string } | null>(null);
  const restoreInputRef = useRef<HTMLInputElement>(null);

  const updateProgress = (patch: Partial<NonNullable<typeof progress>>) => {
    setProgress((p) => (p ? { ...p, ...patch } : p));
  };

  const handleBackup = async (phase: typeof phases[number]) => {
    setBackingUpId(phase.id);
    const tables = [
      "medical_visits", "fitness_tests", "shooting_tests",
      "dismissal_records", "punishment_records", "security_records",
      "supply_distributions", "literacy_enrollments",
    ] as const;
    const labels: Record<string, string> = {
      medical_visits: "الزيارات الطبية",
      fitness_tests: "اختبارات اللياقة",
      shooting_tests: "اختبارات الرماية",
      dismissal_records: "سجلات الفصل",
      punishment_records: "سجلات الجزاءات",
      security_records: "السجلات الأمنية",
      supply_distributions: "توزيع المهمات",
      literacy_enrollments: "محو الأمية - التسجيل",
      literacy_progress: "محو الأمية - التقدم",
      serum_records: "الأمصال",
      blood_donation_records: "التبرع بالدم",
      soldiers: "الجنود",
    };
    const totalSteps = 1 /* soldiers */ + tables.length + 3 /* literacy_progress, serum, blood */ + 1 /* download */;
    let step = 0;
    setProgress({ open: true, mode: "backup", step: "بدء أخذ النسخة...", current: 0, total: totalSteps, status: "running" });
    try {
      step++;
      updateProgress({ step: `جلب ${labels.soldiers}...`, current: step });
      const { data: rawSoldiers, error: sErr } = await supabase.from("soldiers").select("*").eq("phase_id", phase.id);
      if (sErr) throw sErr;
      const phaseSoldiers = rawSoldiers || [];
      const soldierIds = phaseSoldiers.map((s: any) => s.id);

      const data: Record<string, any> = {
        meta: {
          version: 1,
          phase: { id: phase.id, name: phase.name, year: phase.year, status: phase.status, expected_count: phase.expectedCount, created_at: phase.createdAt, ended_at: phase.endedAt || null },
          exportedAt: new Date().toISOString(),
          soldiersCount: phaseSoldiers.length,
        },
        soldiers: phaseSoldiers,
      };

      if (soldierIds.length > 0) {
        for (const t of tables) {
          step++;
          updateProgress({ step: `جلب ${labels[t]}...`, current: step });
          const { data: rows, error } = await (supabase.from(t as any) as any).select("*").in("soldier_id", soldierIds);
          if (error) throw error;
          data[t] = rows || [];
        }
        step++;
        updateProgress({ step: `جلب ${labels.literacy_progress}...`, current: step });
        const enrollmentIds = (data.literacy_enrollments as any[]).map((e) => e.id);
        if (enrollmentIds.length > 0) {
          const { data: progressRows, error } = await supabase.from("literacy_progress").select("*").in("enrollment_id", enrollmentIds);
          if (error) throw error;
          data.literacy_progress = progressRows || [];
        } else data.literacy_progress = [];

        step++;
        updateProgress({ step: `جلب ${labels.serum_records}...`, current: step });
        const { data: serum, error: serErr } = await supabase.from("serum_records").select("*").overlaps("soldier_ids", soldierIds);
        if (serErr) throw serErr;
        data.serum_records = serum || [];

        step++;
        updateProgress({ step: `جلب ${labels.blood_donation_records}...`, current: step });
        const { data: blood, error: blErr } = await supabase.from("blood_donation_records").select("*").overlaps("soldier_ids", soldierIds);
        if (blErr) throw blErr;
        data.blood_donation_records = blood || [];
      } else {
        for (const t of tables) { step++; data[t] = []; }
        step += 3;
        data.literacy_progress = []; data.serum_records = []; data.blood_donation_records = [];
        updateProgress({ current: step });
      }

      step++;
      updateProgress({ step: "تجهيز الملف للتحميل...", current: step });
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const safeName = `${phase.name}_${phase.year}`.replace(/[^\p{L}\p{N}_-]+/gu, "-");
      a.download = `backup_${safeName}_${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      updateProgress({ status: "success", step: "اكتملت النسخة الاحتياطية", message: `تم حفظ ${phaseSoldiers.length} جندي وكل البيانات المرتبطة` });
      toast({ title: "تم تنزيل النسخة الاحتياطية", description: `${phaseSoldiers.length} جندي` });
    } catch (err: any) {
      updateProgress({ status: "error", step: "فشل أخذ النسخة", message: err.message });
      toast({ title: "فشل أخذ النسخة", description: err.message, variant: "destructive" });
    } finally {
      setBackingUpId(null);
    }
  };

  const handleRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) restoreInputRef.current && (restoreInputRef.current.value = "");
    if (!file) return;
    setRestoring(true);
    const relatedTables = [
      "medical_visits", "fitness_tests", "shooting_tests",
      "dismissal_records", "punishment_records", "security_records",
      "supply_distributions", "literacy_enrollments", "literacy_progress",
      "serum_records", "blood_donation_records",
    ];
    const labels: Record<string, string> = {
      medical_visits: "الزيارات الطبية",
      fitness_tests: "اختبارات اللياقة",
      shooting_tests: "اختبارات الرماية",
      dismissal_records: "سجلات الفصل",
      punishment_records: "سجلات الجزاءات",
      security_records: "السجلات الأمنية",
      supply_distributions: "توزيع المهمات",
      literacy_enrollments: "محو الأمية - التسجيل",
      literacy_progress: "محو الأمية - التقدم",
      serum_records: "الأمصال",
      blood_donation_records: "التبرع بالدم",
    };
    const totalSteps = 3 /* read, phase, soldiers */ + relatedTables.length;
    let step = 0;
    setProgress({ open: true, mode: "restore", step: "قراءة الملف...", current: 0, total: totalSteps, status: "running" });
    try {
      step++;
      updateProgress({ step: "قراءة الملف...", current: step });
      const text = await file.text();
      const data = JSON.parse(text);
      if (!data?.meta?.phase || !Array.isArray(data.soldiers)) throw new Error("ملف غير صالح");
      const ph = data.meta.phase;

      step++;
      updateProgress({ step: `استرجاع المرحلة "${ph.name} (${ph.year})"...`, current: step });
      const { data: existPhase } = await supabase.from("phases").select("id").eq("id", ph.id).maybeSingle();
      if (!existPhase) {
        const { error: phErr } = await supabase.from("phases").insert({
          id: ph.id, name: ph.name, year: ph.year, status: ph.status || "ended",
          expected_count: ph.expected_count || 0,
          created_at: ph.created_at || new Date().toISOString(),
          ended_at: ph.ended_at || null,
        } as any);
        if (phErr) throw phErr;
      }

      step++;
      updateProgress({ step: `استرجاع ${data.soldiers.length} جندي...`, current: step });
      if (data.soldiers.length > 0) {
        const normalized = data.soldiers.map((s: any) => ({
          id: s.id,
          name: s.name,
          military_number: s.military_number ?? s.militaryNumber,
          registry_number: s.registry_number ?? s.registryNumber ?? "",
          unit_id: s.unit_id ?? s.unitId ?? null,
          weapon: s.weapon ?? "",
          specialization: s.specialization ?? "",
          religion: s.religion ?? "مسلم",
          governorate: s.governorate ?? "",
          marital_status: s.marital_status ?? s.maritalStatus ?? "أعزب",
          phase_id: s.phase_id ?? s.phaseId ?? null,
          sub_unit_id: s.sub_unit_id ?? s.subUnitId ?? null,
          barracks_id: s.barracks_id ?? s.barracksId ?? null,
          economic_status: s.economic_status ?? s.economicStatus ?? null,
          attendanceTypeId: s.attendanceTypeId ?? undefined,
          secondary_attendance: s.secondary_attendance ?? s.secondaryAttendance ?? "",
          transfer_unit: s.transfer_unit ?? s.transferUnit ?? null,
          transfer_date: s.transfer_date ?? s.transferDate ?? null,
          arrival_date: s.arrival_date ?? s.arrivalDate ?? null,
          created_at: s.created_at ?? s.createdAt ?? new Date().toISOString(),
        }));
        const { error: sErr } = await (supabase.from("soldiers") as any).upsert(normalized, { onConflict: "id" });
        if (sErr) throw sErr;
      }

      for (const t of relatedTables) {
        step++;
        const rows = data[t];
        const count = Array.isArray(rows) ? rows.length : 0;
        updateProgress({ step: `استرجاع ${labels[t]} (${count})...`, current: step });
        if (count > 0) {
          const conflictKey = t === "security_records" ? "soldier_id" : "id";
          const { error } = await (supabase.from(t as any) as any).upsert(rows, { onConflict: conflictKey });
          if (error) throw error;
        }
      }

      await Promise.all([reloadPhases(), reloadSoldiers()]);
      updateProgress({ status: "success", step: "اكتمل الاسترجاع", message: `المرحلة "${ph.name} (${ph.year})" و ${data.soldiers.length} جندي` });
      toast({ title: "تم استرجاع النسخة الاحتياطية", description: `${data.soldiers.length} جندي` });
    } catch (err: any) {
      updateProgress({ status: "error", step: "فشل الاسترجاع", message: err.message });
      toast({ title: "فشل الاسترجاع", description: err.message, variant: "destructive" });
    } finally {
      setRestoring(false);
    }
  };


  const endedPhases = phases.filter((p) => p.status === "ended");
  const activePhases = phases.filter((p) => p.status === "active");

  const expectedConfirm = deleteTarget ? `حذف ${deleteTarget.name}` : "";

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await deletePhase(deleteTarget.id);
    setDeleting(false);
    if (res.success) {
      toast({ title: "تم حذف المرحلة بنجاح", description: `تم حذف ${res.deletedSoldiers || 0} جندي وكل البيانات المرتبطة بهم` });
      setDeleteTarget(null);
      setConfirmText("");
    } else {
      toast({ title: "فشل الحذف", description: res.error, variant: "destructive" });
    }
  };

  const renderPhaseRow = (phase: typeof phases[number], active: boolean) => {
    const count = soldiers.filter((s) => s.phaseId === phase.id).length;
    return (
      <div key={phase.id} className={`border rounded-xl p-4 flex items-center justify-between ${active ? "border-primary/30 bg-primary/5" : "border-border bg-muted/30"}`}>
        <div className="flex items-center gap-3">
          <div className={`w-3 h-3 rounded-full ${active ? "bg-green-500 animate-pulse" : "bg-muted-foreground/30"}`} />
          <div>
            <p className="font-medium text-foreground">{phase.name} ({phase.year})</p>
            <p className="text-xs text-muted-foreground">
              {count} جندي {active && phase.expectedCount > 0 && `من ${phase.expectedCount} مقرر`}
              {!active && ` • انتهت ${phase.endedAt ? new Date(phase.endedAt).toLocaleDateString("ar-EG") : ""}`}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {active ? (
            <span className="text-xs bg-green-500/10 text-green-500 px-3 py-1.5 rounded-lg">نشطة</span>
          ) : (
            <Button variant="outline" size="sm" className="rounded-lg" onClick={() => { reopenPhase(phase.id); toast({ title: "تم إعادة فتح المرحلة", description: `المرحلة "${phase.name}" أصبحت نشطة مرة أخرى` }); }}>
              <RefreshCw className="w-4 h-4 ml-2" />إعادة فتح
            </Button>
          )}
          <Button variant="outline" size="sm" className="rounded-lg" onClick={() => handleBackup(phase)} disabled={backingUpId === phase.id}>
            <Download className="w-4 h-4 ml-2" />{backingUpId === phase.id ? "جارٍ..." : "نسخ احتياطي"}
          </Button>
          <Button variant="destructive" size="sm" className="rounded-lg" onClick={() => { setDeleteTarget({ id: phase.id, name: phase.name, year: phase.year, count }); setConfirmText(""); }}>
            <Trash2 className="w-4 h-4 ml-2" />حذف
          </Button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h3 className="font-heading text-xl font-bold">إدارة المراحل</h3>
          <p className="text-sm text-muted-foreground">إعادة فتح المراحل أو حذفها أو أخذ/استرجاع نسخة احتياطية</p>
        </div>
        <div>
          <input ref={restoreInputRef} type="file" accept="application/json,.json" className="hidden" onChange={handleRestoreFile} />
          <Button variant="outline" className="rounded-lg" onClick={() => restoreInputRef.current?.click()} disabled={restoring}>
            <Upload className="w-4 h-4 ml-2" />{restoring ? "جارٍ الاسترجاع..." : "استرجاع نسخة احتياطية"}
          </Button>
        </div>
      </div>

      {activePhases.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-heading text-lg font-bold text-foreground flex items-center gap-2">
            <Play className="w-4 h-4 text-green-500" /> المراحل النشطة
          </h4>
          {activePhases.map((p) => renderPhaseRow(p, true))}
        </div>
      )}

      {endedPhases.length > 0 ? (
        <div className="space-y-3">
          <h4 className="font-heading text-lg font-bold text-foreground flex items-center gap-2">
            <Archive className="w-4 h-4 text-muted-foreground" /> المراحل المنتهية
          </h4>
          {endedPhases.map((p) => renderPhaseRow(p, false))}
        </div>
      ) : (
        <div className="bg-card border border-border rounded-2xl p-8 text-center text-muted-foreground">
          لا توجد مراحل منتهية
        </div>
      )}

      <Dialog open={!!deleteTarget} onOpenChange={(o) => { if (!o) { setDeleteTarget(null); setConfirmText(""); } }}>
        <DialogContent dir="rtl" className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-destructive flex items-center gap-2">
              <Trash2 className="w-5 h-5" /> حذف نهائي للمرحلة
            </DialogTitle>
          </DialogHeader>
          {deleteTarget && (
            <div className="space-y-4">
              <div className="bg-destructive/10 border border-destructive/30 rounded-xl p-4 space-y-2">
                <p className="font-bold text-destructive">⚠️ تحذير: هذا الإجراء لا يمكن التراجع عنه</p>
                <p className="text-sm text-foreground">سيتم حذف المرحلة <span className="font-bold">{deleteTarget.name} ({deleteTarget.year})</span> بشكل نهائي مع:</p>
                <ul className="text-xs text-muted-foreground list-disc pr-5 space-y-1">
                  <li>{deleteTarget.count} جندي وكل بياناتهم الشخصية</li>
                  <li>كل الزيارات الطبية والتشخيصات</li>
                  <li>كل اختبارات اللياقة والرماية</li>
                  <li>كل سجلات العقوبات والإسقاط والأمنية</li>
                  <li>كل سجلات محو الأمية والتجهيزات</li>
                  <li>كل جلسات التطعيم والتبرع بالدم المرتبطة</li>
                </ul>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-foreground">للتأكيد، اكتب: <span className="font-bold text-destructive font-mono">{expectedConfirm}</span></p>
                <Input value={confirmText} onChange={(e) => setConfirmText(e.target.value)} placeholder={expectedConfirm} className="rounded-xl" />
              </div>
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1 rounded-xl" onClick={() => { setDeleteTarget(null); setConfirmText(""); }} disabled={deleting}>إلغاء</Button>
                <Button variant="destructive" className="flex-1 rounded-xl" disabled={confirmText.trim() !== expectedConfirm || deleting} onClick={handleDelete}>
                  {deleting ? "جارٍ الحذف..." : "حذف نهائي"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!progress?.open} onOpenChange={(o) => { if (!o && progress?.status !== "running") setProgress(null); }}>
        <DialogContent dir="rtl" className="max-w-md" onPointerDownOutside={(e) => { if (progress?.status === "running") e.preventDefault(); }} onEscapeKeyDown={(e) => { if (progress?.status === "running") e.preventDefault(); }}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {progress?.mode === "backup" ? <Download className="w-5 h-5" /> : <Upload className="w-5 h-5" />}
              {progress?.mode === "backup" ? "أخذ نسخة احتياطية" : "استرجاع نسخة احتياطية"}
            </DialogTitle>
          </DialogHeader>
          {progress && (
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className={progress.status === "error" ? "text-destructive font-medium" : progress.status === "success" ? "text-green-600 font-medium" : "text-foreground"}>
                    {progress.step}
                  </span>
                  <span className="text-muted-foreground tabular-nums">{progress.current}/{progress.total}</span>
                </div>
                <Progress value={progress.total > 0 ? (progress.current / progress.total) * 100 : 0} className={progress.status === "error" ? "[&>div]:bg-destructive" : progress.status === "success" ? "[&>div]:bg-green-600" : ""} />
              </div>
              {progress.status === "success" && (
                <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-3 text-sm text-green-700 dark:text-green-400">
                  ✓ {progress.message}
                </div>
              )}
              {progress.status === "error" && (
                <div className="bg-destructive/10 border border-destructive/30 rounded-xl p-3 text-sm text-destructive">
                  ✗ {progress.message}
                </div>
              )}
              {progress.status !== "running" && (
                <Button className="w-full rounded-xl" variant={progress.status === "error" ? "destructive" : "default"} onClick={() => setProgress(null)}>
                  إغلاق
                </Button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

const UnitUsersManager = () => {
  const { unitUsers, addUnitUser, updateUnitUser, deleteUnitUser } = useAuth();
  const { units } = useUnits();
  const { toast } = useToast();
  const confirm = useConfirm();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ id: "", password: "", unitId: "", label: "", role: "unit" });
  const [editUser, setEditUser] = useState<(UnitUser & { newPassword: string }) | null>(null);
  const [filterRole, setFilterRole] = useState<string>("");

  const getUnitName = (id: string) => units.find((u) => u.id === id)?.name || "غير محدد";

  const unitRoleLabels: Record<string, string> = { unit: "فوج أفراد", shooting: "الرماية", supplies: "المهمات", social: "الحالة الاجتماعية" };

  const filteredUsers = filterRole ? unitUsers.filter(u => u.role === filterRole) : unitUsers;

  const handleAdd = async () => {
    if (!form.id || !form.password || !form.unitId) {
      toast({ title: "أكمل البيانات", variant: "destructive" });
      return;
    }
    const defaultLabel = form.label || (form.role === "shooting" ? `رماية - ${getUnitName(form.unitId)}` : form.role === "supplies" ? `مهمات - ${getUnitName(form.unitId)}` : form.role === "social" ? `حالة اجتماعية - ${getUnitName(form.unitId)}` : getUnitName(form.unitId));
    const result = await addUnitUser(form.id, form.password, form.unitId, defaultLabel, form.role);
    if (!result.success) {
      toast({ title: result.error || "حدث خطأ", variant: "destructive" });
      return;
    }
    toast({ title: "تم إضافة المستخدم" });
    setForm({ id: "", password: "", unitId: "", label: "", role: "unit" });
    setShowAdd(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="font-heading text-xl font-bold">مستخدمي الوحدات</h3>
          <p className="text-sm text-muted-foreground">إنشاء حسابات فوج أفراد والرماية والمهمات لكل وحدة</p>
        </div>
        <Button onClick={() => setShowAdd(true)}><UserPlus className="w-4 h-4 ml-2" />إضافة مستخدم</Button>
      </div>

      {/* Info cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-3 cursor-pointer hover:bg-muted/30" onClick={() => setFilterRole("")}>
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center"><Users className="w-5 h-5 text-primary" /></div>
          <div><p className="text-sm font-medium text-foreground">الكل</p><p className="text-xs text-muted-foreground">{unitUsers.length} مستخدم</p></div>
        </div>
        <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-3 cursor-pointer hover:bg-muted/30" onClick={() => setFilterRole("unit")}>
          <div className="w-10 h-10 rounded-lg bg-accent flex items-center justify-center"><UserPlus className="w-5 h-5 text-accent-foreground" /></div>
          <div><p className="text-sm font-medium text-foreground">فوج أفراد</p><p className="text-xs text-muted-foreground">{unitUsers.filter(u => u.role === "unit").length} مستخدم</p></div>
        </div>
        <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-3 cursor-pointer hover:bg-muted/30" onClick={() => setFilterRole("shooting")}>
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center"><Crosshair className="w-5 h-5 text-primary" /></div>
          <div><p className="text-sm font-medium text-foreground">الرماية</p><p className="text-xs text-muted-foreground">{unitUsers.filter(u => u.role === "shooting").length} مستخدم</p></div>
        </div>
        <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-3 cursor-pointer hover:bg-muted/30" onClick={() => setFilterRole("supplies")}>
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center"><Package className="w-5 h-5 text-primary" /></div>
          <div><p className="text-sm font-medium text-foreground">المهمات</p><p className="text-xs text-muted-foreground">{unitUsers.filter(u => u.role === "supplies").length} مستخدم</p></div>
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-right p-3 font-medium text-muted-foreground">اسم المستخدم</th>
              <th className="text-right p-3 font-medium text-muted-foreground">الوسم</th>
              <th className="text-right p-3 font-medium text-muted-foreground">النوع</th>
              <th className="text-right p-3 font-medium text-muted-foreground">الوحدة</th>
              <th className="text-right p-3 font-medium text-muted-foreground">إجراءات</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((u) => (
              <tr key={u.id} className="border-b border-border/50 hover:bg-muted/20">
                <td className="p-3 font-medium">{u.id}</td>
                <td className="p-3">{u.label}</td>
                <td className="p-3">
                  <span className={`text-xs px-2 py-1 rounded-lg ${u.role === "shooting" ? "bg-primary/15 text-primary" : "bg-accent text-accent-foreground"}`}>
                    {unitRoleLabels[u.role] || u.role}
                  </span>
                </td>
                <td className="p-3">{getUnitName(u.unitId)}</td>
                <td className="p-3 flex gap-1">
                  <Button size="sm" variant="ghost" onClick={() => setEditUser({ ...u, newPassword: "" })}><Edit2 className="w-4 h-4" /></Button>
                  <Button size="sm" variant="ghost" onClick={() => confirm({ description: `هل أنت متأكد من حذف المستخدم "${u.id}"؟`, onConfirm: async () => { await deleteUnitUser(u.id); toast({ title: "تم الحذف" }); } })}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                </td>
              </tr>
            ))}
            {filteredUsers.length === 0 && (
              <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">لا يوجد مستخدمين</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add dialog */}
      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent dir="rtl" className="max-w-md">
          <DialogHeader><DialogTitle>إضافة مستخدم وحدة</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm text-muted-foreground">نوع الحساب</label>
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className={selectClass}>
                <option value="unit">فوج أفراد</option>
                <option value="shooting">الرماية</option>
                <option value="supplies">المهمات</option>
                <option value="social">الحالة الاجتماعية</option>
              </select>
            </div>
            <div>
              <label className="text-sm text-muted-foreground">الوحدة</label>
              <select value={form.unitId} onChange={(e) => setForm({ ...form, unitId: e.target.value })} className={selectClass}>
                <option value="">اختر الوحدة</option>
                {units.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm text-muted-foreground">اسم المستخدم (لتسجيل الدخول)</label>
              <Input value={form.id} onChange={(e) => setForm({ ...form, id: e.target.value })} placeholder={form.role === "shooting" ? "مثال: shooting1" : form.role === "supplies" ? "مثال: supplies1" : "مثال: unit1"} />
            </div>
            <div>
              <label className="text-sm text-muted-foreground">كلمة المرور</label>
              <Input value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="كلمة المرور" type="password" />
            </div>
            <div>
              <label className="text-sm text-muted-foreground">وسم (اختياري)</label>
              <Input value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} placeholder={form.role === "shooting" ? "مثال: رماية الكتيبة الأولى" : form.role === "supplies" ? "مثال: مهمات الكتيبة الأولى" : "مثال: فوج أفراد الكتيبة الأولى"} />
            </div>
            <Button onClick={handleAdd} className="w-full">إضافة</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit dialog */}
      <Dialog open={!!editUser} onOpenChange={() => setEditUser(null)}>
        <DialogContent dir="rtl" className="max-w-md">
          <DialogHeader><DialogTitle>تعديل المستخدم</DialogTitle></DialogHeader>
          {editUser && (
            <div className="space-y-4">
              <div>
                <label className="text-sm text-muted-foreground">نوع الحساب</label>
                <select value={editUser.role} onChange={(e) => setEditUser({ ...editUser, role: e.target.value })} className={selectClass}>
                  <option value="unit">فوج أفراد</option>
                  <option value="shooting">الرماية</option>
                  <option value="supplies">المهمات</option>
                  <option value="social">الحالة الاجتماعية</option>
                </select>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">كلمة مرور جديدة (اتركها فارغة لعدم التغيير)</label>
                <Input value={editUser.newPassword} onChange={(e) => setEditUser({ ...editUser, newPassword: e.target.value })} type="password" placeholder="كلمة مرور جديدة..." />
              </div>
              <div>
                <label className="text-sm text-muted-foreground">الوسم</label>
                <Input value={editUser.label} onChange={(e) => setEditUser({ ...editUser, label: e.target.value })} />
              </div>
              <Button onClick={() => {
                updateUnitUser(editUser.id, { password: editUser.newPassword || undefined, label: editUser.label, role: editUser.role });
                toast({ title: "تم التعديل" });
                setEditUser(null);
              }} className="w-full">حفظ</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

const SelectionTestsManager = () => {
  const { phases, selectedPhaseId, setSelectedPhaseId, reloadPhases } = usePhases();
  const { soldiers } = useSoldiers();
  const { toast } = useToast();
  const [tested, setTested] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);

  const activePhases = phases.filter(p => p.status === "active");
  const currentPhase = phases.find(p => p.id === selectedPhaseId) || activePhases[0] || null;
  const phaseSoldiersCount = currentPhase ? soldiers.filter(s => s.phaseId === currentPhase.id).length : 0;
  const testedNum = Math.max(0, parseInt(tested || "0", 10) || 0);
  const notTested = Math.max(0, phaseSoldiersCount - testedNum);

  // Load saved value when phase changes
  const loadValue = async (phaseId: string) => {
    setLoading(true);
    try {
      const phase = await adminPhasesService.getPhaseById(phaseId);
      setTested(String(phase.selection_tested_count ?? 0));
    } catch (error) {
      toast({ title: "خطأ في تحميل البيانات", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  // Initialize on mount/phase switch
  useEffect(() => { if (currentPhase) loadValue(currentPhase.id); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [currentPhase?.id]);

  const handleSave = async () => {
    if (!currentPhase) return;
    setSaving(true);
    try {
      await adminPhasesService.updatePhase(currentPhase.id, { selection_tested_count: testedNum } as any);
      toast({ title: "تم الحفظ" });
      await reloadPhases();
    } catch (error) {
      toast({ title: "خطأ في الحفظ", variant: "destructive" });
    } finally {
      setSaving(false);
    }
};

  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-heading text-xl font-bold flex items-center gap-2">
          <ClipboardCheck className="w-5 h-5 text-primary" />
          اختبارات الانتقاء
        </h3>
        <p className="text-sm text-muted-foreground">تسجيل عدد من اختبر الانتقاء من إجمالي جنود المرحلة</p>
      </div>

      <div>
        <label className="text-sm text-muted-foreground">المرحلة</label>
        <select
          value={currentPhase?.id || ""}
          onChange={(e) => { setSelectedPhaseId(e.target.value); loadValue(e.target.value); }}
          className={selectClass}
          disabled={loading}
        >
          {activePhases.length === 0 && <option value="">لا توجد مراحل نشطة</option>}
          {activePhases.map(p => <option key={p.id} value={p.id}>{p.name} - {p.year}</option>)}
        </select>
      </div>

      {currentPhase && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-card border border-border rounded-2xl p-5">
            <p className="text-xs text-muted-foreground mb-1">إجمالي جنود المرحلة</p>
            <p className="text-3xl font-bold text-foreground tabular-nums">{phaseSoldiersCount}</p>
          </div>
          <div className="bg-card border border-border rounded-2xl p-5">
            <label className="text-xs text-muted-foreground mb-1 block">عدد من اختبر الانتقاء</label>
            <Input
              type="number"
              min={0}
              max={phaseSoldiersCount}
              value={tested}
              onChange={(e) => setTested(e.target.value)}
              className="text-2xl font-bold h-12 tabular-nums"
              disabled={loading}
            />
          </div>
          <div className="bg-card border border-border rounded-2xl p-5">
            <p className="text-xs text-muted-foreground mb-1">عدد من لم يُختبر</p>
            <p className="text-3xl font-bold text-destructive tabular-nums">{notTested}</p>
          </div>
        </div>
      )}

      {currentPhase && (
        <Button onClick={handleSave} disabled={saving || loading} className="rounded-xl">
          {saving ? "جارٍ الحفظ..." : "حفظ"}
        </Button>
      )}
    </div>
  );
};

const Admin = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [activeSection, setActiveSection] = useState("content");

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const activeNav = navItems.find((n) => n.id === activeSection);

  return (
    <div className="min-h-screen bg-background flex" dir="rtl">
      {/* Sidebar */}
      <aside className="w-64 bg-card border-l border-border flex flex-col shrink-0 sticky top-0 h-screen">
        <div className="p-6 border-b border-border">
          <div className="flex items-center gap-3">
            <Shield className="w-8 h-8 text-primary" />
            <div>
              <h1 className="font-heading text-lg font-bold text-foreground">لوحة التحكم</h1>
              <p className="text-xs text-muted-foreground">مركز تدريب المدرعات</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => !item.soon && setActiveSection(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all ${
                activeSection === item.id
                  ? "bg-primary/10 text-primary font-bold border border-primary/20"
                  : item.soon
                  ? "text-muted-foreground/50 cursor-not-allowed"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              <item.icon className="w-5 h-5 shrink-0" />
              <span>{item.label}</span>
              {item.soon && (
                <span className="mr-auto text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground">قريباً</span>
              )}
            </button>
          ))}
        </nav>
        <div className="p-3 border-t border-border space-y-1">
          <button onClick={() => navigate("/")} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-muted-foreground hover:bg-accent hover:text-foreground transition-all">
            <Home className="w-5 h-5" /><span>الصفحة الرئيسية</span>
          </button>
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-destructive hover:bg-destructive/10 transition-all">
            <LogOut className="w-5 h-5" /><span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 min-h-screen">
        <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-xl px-8 py-4">
          <h2 className="font-heading text-xl font-bold text-foreground flex items-center gap-2">
            {activeNav && <activeNav.icon className="w-5 h-5 text-primary" />}
            {activeNav?.label}
          </h2>
        </header>
        <div className="p-8">
          {activeSection === "content" && <SiteContentEditor />}
          {activeSection === "images" && <ImagesEditor />}
          {activeSection === "units" && <UnitsManager />}
          {activeSection === "unit-users" && <AdminUnitUsersManager />}
          {activeSection === "phases" && <PhasesManager />}
          {activeSection === "selection-tests" && <SelectionTestsManager />}
          {activeSection === "users-manage" && <SystemUsersAdminManager />}
          {activeSection === "theme" && <ThemeColorsEditor />}
          {activeSection === "settings" && (
            <div className="space-y-6 max-w-md">
              <h3 className="font-heading text-xl font-bold text-foreground">الإعدادات</h3>
              <ChangePasswordForm />
            </div>
          )}
          {!["content", "images", "units", "unit-users", "phases", "selection-tests", "users-manage", "theme", "settings"].includes(activeSection) && (
            <div className="flex flex-col items-center justify-center py-32 text-center">
              <div className="w-20 h-20 rounded-2xl bg-muted flex items-center justify-center mb-6">
                {activeNav && <activeNav.icon className="w-10 h-10 text-muted-foreground" />}
              </div>
              <h3 className="font-heading text-2xl font-bold text-foreground mb-2">{activeNav?.label}</h3>
              <p className="text-muted-foreground">هذا القسم قيد التطوير وسيكون متاحاً قريباً</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Admin;
