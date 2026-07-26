import { useEffect, useState } from "react";
import { Edit2, KeyRound, Trash2, UserPlus } from "lucide-react";

import { useAuth, SystemUser } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useConfirm } from "@/components/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const selectClass = "w-full h-10 rounded-xl border border-input bg-background px-3 py-2 text-sm";

const roleLabels: Record<string, string> = {
  admin: "مدير النظام",
  personnel: "شؤون الأفراد",
  medical: "الطبية",
  security: "الأمن",
  fitness: "اللياقة البدنية",
  literacy: "محو الأمية",
  social: "الحالة الاجتماعية",
  viewer: "مستعلم",
  leader: "القائد",
  leader2: "شاشة القائد TV",
};

const SystemUsersManager = () => {
  const { systemUsers, addSystemUser, updateSystemUser, deleteSystemUser, reloadSystemUsers } = useAuth();
  const { toast } = useToast();
  const confirm = useConfirm();
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ militaryId: "", username: "", password: "", role: "personnel", label: "" });
  const [editUser, setEditUser] = useState<(SystemUser & { newPassword: string }) | null>(null);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void reloadSystemUsers(search);
    }, 300);

    return () => window.clearTimeout(timeout);
  }, [reloadSystemUsers, search]);

  const handleAdd = async () => {
    if (!form.militaryId || !form.username || !form.password || !form.role) {
      toast({ title: "أكمل البيانات", variant: "destructive" });
      return;
    }

    const result = await addSystemUser({
      militaryId: form.militaryId,
      username: form.username,
      password: form.password,
      role: form.role,
      label: form.label || roleLabels[form.role] || form.role,
    });

    if (!result.success) {
      toast({ title: result.error || "حدث خطأ", variant: "destructive" });
      return;
    }

    toast({ title: "تم إضافة المستخدم" });
    setForm({ militaryId: "", username: "", password: "", role: "personnel", label: "" });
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
          <p className="text-sm text-muted-foreground">إضافة وتعديل وحذف مستخدمي النظام وتغيير كلمات السر</p>
        </div>
        <Button onClick={() => setShowAdd(true)}>
          <UserPlus className="w-4 h-4 ml-2" />إضافة مستخدم
        </Button>
      </div>

      <div className="bg-card border border-border rounded-2xl p-4">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ابحث باسم المستخدم أو الرقم العسكري أو الوسم..."
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        {["admin", "personnel", "medical", "security", "fitness", "literacy", "viewer"].map((role) => (
          <div key={role} className="bg-card border border-border rounded-xl p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <KeyRound className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">{roleLabels[role] || role}</p>
              <p className="text-xs text-muted-foreground">{systemUsers.filter((u) => u.role === role).length} مستخدم</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-right p-3 font-medium text-muted-foreground">اسم المستخدم</th>
              <th className="text-right p-3 font-medium text-muted-foreground">الرقم العسكري</th>
              <th className="text-right p-3 font-medium text-muted-foreground">الوسم</th>
              <th className="text-right p-3 font-medium text-muted-foreground">الدور</th>
              <th className="text-right p-3 font-medium text-muted-foreground">إجراءات</th>
            </tr>
          </thead>
          <tbody>
            {systemUsers.map((u) => (
              <tr key={u.backendId} className="border-b border-border/50 hover:bg-muted/20">
                <td className="p-3 font-medium text-foreground">{u.username}</td>
                <td className="p-3 text-foreground">{u.militaryId}</td>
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
                  {systemUsers.filter((s) => s.role === "admin").length <= 1 && u.role === "admin" ? (
                    <Button size="sm" variant="ghost" disabled title="لا يمكن حذف آخر مدير">
                      <Trash2 className="w-4 h-4 text-muted-foreground" />
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        confirm({
                          description: `هل أنت متأكد من حذف المستخدم "${u.username}"؟`,
                          onConfirm: async () => {
                            await deleteSystemUser(u.backendId);
                            toast({ title: "تم حذف المستخدم" });
                          },
                        })
                      }
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  )}
                </td>
              </tr>
            ))}
            {systemUsers.length === 0 && (
              <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">لا يوجد مستخدمين</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent dir="rtl" className="max-w-md">
          <DialogHeader><DialogTitle>إضافة مستخدم جديد</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm text-muted-foreground">الدور</label>
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className={selectClass}>
                <option value="admin">مدير النظام</option>
                <option value="personnel">شؤون الأفراد</option>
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
              <label className="text-sm text-muted-foreground">الرقم العسكري</label>
              <Input value={form.militaryId} onChange={(e) => setForm({ ...form, militaryId: e.target.value })} placeholder="مثال: MIL-ADMIN-2" />
            </div>
            <div>
              <label className="text-sm text-muted-foreground">اسم المستخدم</label>
              <Input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} placeholder="مثال: admin2" />
            </div>
            <div>
              <label className="text-sm text-muted-foreground">كلمة المرور</label>
              <Input value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} type="password" placeholder="كلمة المرور" />
            </div>
            <div>
              <label className="text-sm text-muted-foreground">وسم (اختياري)</label>
              <Input value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} placeholder="مثال: مدير النظام الاحتياطي" />
            </div>
            <Button onClick={handleAdd} className="w-full">إضافة</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!editUser} onOpenChange={() => setEditUser(null)}>
        <DialogContent dir="rtl" className="max-w-md">
          <DialogHeader><DialogTitle>تعديل المستخدم: {editUser?.username}</DialogTitle></DialogHeader>
          {editUser && (
            <div className="space-y-4">
              <div>
                <label className="text-sm text-muted-foreground">الرقم العسكري</label>
                <Input value={editUser.militaryId} onChange={(e) => setEditUser({ ...editUser, militaryId: e.target.value })} />
              </div>
              <div>
                <label className="text-sm text-muted-foreground">اسم المستخدم</label>
                <Input value={editUser.username} disabled />
              </div>
              <div>
                <label className="text-sm text-muted-foreground">الدور</label>
                <select value={editUser.role || ""} onChange={(e) => setEditUser({ ...editUser, role: e.target.value as any })} className={selectClass}>
                  <option value="admin">مدير النظام</option>
                  <option value="personnel">شؤون الأفراد</option>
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
              <Button
                onClick={async () => {
                  await updateSystemUser(editUser.backendId, {
                    militaryId: editUser.militaryId,
                    password: editUser.newPassword || undefined,
                    label: editUser.label,
                    role: editUser.role as string || undefined,
                  });
                  toast({ title: "تم تعديل المستخدم بنجاح" });
                  setEditUser(null);
                }}
                className="w-full"
              >
                حفظ التعديلات
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SystemUsersManager;
