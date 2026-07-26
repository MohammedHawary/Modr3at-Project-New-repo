import { useEffect, useState } from "react";
import { Crosshair, Edit2, Package, Trash2, UserPlus, Users } from "lucide-react";

import { useAuth, UnitUser } from "@/contexts/AuthContext";
import { useUnits } from "@/contexts/UnitsContext";
import { useToast } from "@/hooks/use-toast";
import { useConfirm } from "@/components/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const selectClass = "w-full h-10 rounded-xl border border-input bg-background px-3 py-2 text-sm";

const unitRoleLabels: Record<string, string> = {
  unit: "فوج أفراد",
  shooting: "الرماية",
  supplies: "المهمات",
  social: "الحالة الاجتماعية",
};

const AdminUnitUsersManager = () => {
  const { unitUsers, addUnitUser, updateUnitUser, deleteUnitUser, reloadUnitUsers } = useAuth();
  const { units } = useUnits();
  const { toast } = useToast();
  const confirm = useConfirm();
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ militaryId: "", username: "", password: "", unitId: "", label: "", role: "unit" });
  const [editUser, setEditUser] = useState<(UnitUser & { newPassword: string }) | null>(null);
  const [filterRole, setFilterRole] = useState("");

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void reloadUnitUsers(search);
    }, 300);

    return () => window.clearTimeout(timeout);
  }, [reloadUnitUsers, search]);

  const getUnitName = (id: string) => units.find((u) => String(u.id) === String(id))?.name || "غير محدد";
  const filteredUsers = filterRole ? unitUsers.filter((u) => u.role === filterRole) : unitUsers;

  const handleAdd = async () => {
    if (!form.militaryId || !form.username || !form.password || !form.unitId) {
      toast({ title: "أكمل البيانات", variant: "destructive" });
      return;
    }

    const result = await addUnitUser({
      militaryId: form.militaryId,
      username: form.username,
      password: form.password,
      unitId: form.unitId,
      label:
        form.label ||
        (form.role === "shooting"
          ? `الرماية - ${getUnitName(form.unitId)}`
          : form.role === "supplies"
            ? `المهمات - ${getUnitName(form.unitId)}`
            : form.role === "social"
              ? `الحالة الاجتماعية - ${getUnitName(form.unitId)}`
              : getUnitName(form.unitId)),
      role: form.role,
    });

    if (!result.success) {
      toast({ title: result.error || "حدث خطأ", variant: "destructive" });
      return;
    }

    toast({ title: "تم إضافة المستخدم" });
    setForm({ militaryId: "", username: "", password: "", unitId: "", label: "", role: "unit" });
    setShowAdd(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="font-heading text-xl font-bold">مستخدمي الوحدات</h3>
          <p className="text-sm text-muted-foreground">إنشاء حسابات فوج أفراد والرماية والمهمات لكل وحدة</p>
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

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-3 cursor-pointer hover:bg-muted/30" onClick={() => setFilterRole("")}>
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center"><Users className="w-5 h-5 text-primary" /></div>
          <div><p className="text-sm font-medium text-foreground">الكل</p><p className="text-xs text-muted-foreground">{unitUsers.length} مستخدم</p></div>
        </div>
        <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-3 cursor-pointer hover:bg-muted/30" onClick={() => setFilterRole("unit")}>
          <div className="w-10 h-10 rounded-lg bg-accent flex items-center justify-center"><UserPlus className="w-5 h-5 text-accent-foreground" /></div>
          <div><p className="text-sm font-medium text-foreground">فوج أفراد</p><p className="text-xs text-muted-foreground">{unitUsers.filter((u) => u.role === "unit").length} مستخدم</p></div>
        </div>
        <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-3 cursor-pointer hover:bg-muted/30" onClick={() => setFilterRole("shooting")}>
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center"><Crosshair className="w-5 h-5 text-primary" /></div>
          <div><p className="text-sm font-medium text-foreground">الرماية</p><p className="text-xs text-muted-foreground">{unitUsers.filter((u) => u.role === "shooting").length} مستخدم</p></div>
        </div>
        <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-3 cursor-pointer hover:bg-muted/30" onClick={() => setFilterRole("supplies")}>
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center"><Package className="w-5 h-5 text-primary" /></div>
          <div><p className="text-sm font-medium text-foreground">المهمات</p><p className="text-xs text-muted-foreground">{unitUsers.filter((u) => u.role === "supplies").length} مستخدم</p></div>
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-right p-3 font-medium text-muted-foreground">اسم المستخدم</th>
              <th className="text-right p-3 font-medium text-muted-foreground">الرقم العسكري</th>
              <th className="text-right p-3 font-medium text-muted-foreground">الوسم</th>
              <th className="text-right p-3 font-medium text-muted-foreground">النوع</th>
              <th className="text-right p-3 font-medium text-muted-foreground">الوحدة</th>
              <th className="text-right p-3 font-medium text-muted-foreground">إجراءات</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((u) => (
              <tr key={u.backendId} className="border-b border-border/50 hover:bg-muted/20">
                <td className="p-3 font-medium">{u.username}</td>
                <td className="p-3">{u.militaryId}</td>
                <td className="p-3">{u.label}</td>
                <td className="p-3">
                  <span className={`text-xs px-2 py-1 rounded-lg ${u.role === "shooting" ? "bg-primary/15 text-primary" : "bg-accent text-accent-foreground"}`}>
                    {unitRoleLabels[u.role] || u.role}
                  </span>
                </td>
                <td className="p-3">{getUnitName(u.unitId)}</td>
                <td className="p-3 flex gap-1">
                  <Button size="sm" variant="ghost" onClick={() => setEditUser({ ...u, newPassword: "" })}><Edit2 className="w-4 h-4" /></Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      confirm({
                        description: `هل أنت متأكد من حذف المستخدم "${u.username}"؟`,
                        onConfirm: async () => {
                          await deleteUnitUser(u.backendId);
                          toast({ title: "تم الحذف" });
                        },
                      })
                    }
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </td>
              </tr>
            ))}
            {filteredUsers.length === 0 && (
              <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">لا يوجد مستخدمين</td></tr>
            )}
          </tbody>
        </table>
      </div>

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
              <label className="text-sm text-muted-foreground">الرقم العسكري</label>
              <Input value={form.militaryId} onChange={(e) => setForm({ ...form, militaryId: e.target.value })} placeholder="مثال: UNIT-001" />
            </div>
            <div>
              <label className="text-sm text-muted-foreground">اسم المستخدم</label>
              <Input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} placeholder="مثال: unit1" />
            </div>
            <div>
              <label className="text-sm text-muted-foreground">كلمة المرور</label>
              <Input value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} type="password" placeholder="كلمة المرور" />
            </div>
            <div>
              <label className="text-sm text-muted-foreground">وسم (اختياري)</label>
              <Input value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} placeholder="مثال: فوج أفراد الكتيبة الأولى" />
            </div>
            <Button onClick={handleAdd} className="w-full">إضافة</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!editUser} onOpenChange={() => setEditUser(null)}>
        <DialogContent dir="rtl" className="max-w-md">
          <DialogHeader><DialogTitle>تعديل المستخدم</DialogTitle></DialogHeader>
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
                <label className="text-sm text-muted-foreground">نوع الحساب</label>
                <select value={editUser.role} onChange={(e) => setEditUser({ ...editUser, role: e.target.value })} className={selectClass}>
                  <option value="unit">فوج أفراد</option>
                  <option value="shooting">الرماية</option>
                  <option value="supplies">المهمات</option>
                  <option value="social">الحالة الاجتماعية</option>
                </select>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">الوحدة</label>
                <select value={editUser.unitId} onChange={(e) => setEditUser({ ...editUser, unitId: e.target.value })} className={selectClass}>
                  <option value="">اختر الوحدة</option>
                  {units.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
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
                  await updateUnitUser(editUser.backendId, {
                    militaryId: editUser.militaryId,
                    password: editUser.newPassword || undefined,
                    unitId: editUser.unitId,
                    label: editUser.label,
                    role: editUser.role,
                  });
                  toast({ title: "تم التعديل" });
                  setEditUser(null);
                }}
                className="w-full"
              >
                حفظ
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminUnitUsersManager;
