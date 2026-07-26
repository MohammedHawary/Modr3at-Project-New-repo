import React, { useEffect, useMemo, useState } from "react";
import { Edit2, Plus, Trash2, Building2, Layers } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { useToast } from "@/hooks/use-toast";
// import { useConfirm } from "@/hooks/use-confirm";

import {
  adminUnitsService,
  Unit,
  CreateUnitBody,
  UpdateUnitBody,
  CreateSubUnitBody,
} from "@/services/Admin/AdminUnitsService";
import { useConfirm } from "../ConfirmDialog";

const selectClass =
  "w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm";

const UnitUsersManager = () => {
  const { toast } = useToast();
  const confirm = useConfirm();

  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState("");

  const [showAddUnit, setShowAddUnit] = useState(false);
  const [showAddSubUnit, setShowAddSubUnit] = useState(false);
  const [editUnit, setEditUnit] = useState<Unit | null>(null);

  const [unitForm, setUnitForm] = useState<CreateUnitBody>({
    name: "",
    commander: "",
    description: "",
  });

  const [subUnitForm, setSubUnitForm] = useState<CreateSubUnitBody & { unitId: string }>({
    unitId: "",
    name: "",
    type: "",
    commander: "",
    description: "",
  });

  const resetUnitForm = () => {
    setUnitForm({
      name: "",
      commander: "",
      description: "",
    });
  };

  const resetSubUnitForm = () => {
    setSubUnitForm({
      unitId: "",
      name: "",
      type: "",
      commander: "",
      description: "",
    });
  };

  const fetchUnits = async () => {
    setLoading(true);
    try {
      const res = await adminUnitsService.getUnits({
        search: search.trim() || undefined,
      });
      setUnits(res.data ?? []);
    } catch (err) {
      console.error(err);
      toast({
        title: "فشل تحميل الوحدات",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUnits();
  }, []);

  const filteredUnits = useMemo(() => {
    if (!search.trim()) return units;

    const q = search.trim().toLowerCase();

    return units.filter((unit) => {
      const matchesUnit =
        unit.name?.toLowerCase().includes(q) ||
        unit.commander?.toLowerCase().includes(q) ||
        unit.description?.toLowerCase().includes(q);

      const matchesSubUnit = unit.subUnits?.some(
        (sub) =>
          sub.name?.toLowerCase().includes(q) ||
          sub.commander?.toLowerCase().includes(q) ||
          sub.type?.toLowerCase().includes(q) ||
          sub.description?.toLowerCase().includes(q)
      );

      return matchesUnit || matchesSubUnit;
    });
  }, [units, search]);

  const handleCreateUnit = async () => {
    if (!unitForm.name.trim() || !unitForm.commander.trim()) {
      toast({ title: "أكمل بيانات الوحدة", variant: "destructive" });
      return;
    }

    setSubmitting(true);
    try {
      await adminUnitsService.createUnit({
        name: unitForm.name.trim(),
        commander: unitForm.commander.trim(),
        description: unitForm.description.trim(),
      });

      toast({ title: "تم إضافة الوحدة" });
      resetUnitForm();
      setShowAddUnit(false);
      await fetchUnits();
    } catch (err: any) {
      toast({
        title: err.message || "فشل إضافة الوحدة",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateUnit = async () => {
    if (!editUnit) return;

    if (!editUnit.name.trim() || !editUnit.commander.trim()) {
      toast({ title: "أكمل بيانات الوحدة", variant: "destructive" });
      return;
    }

    setSubmitting(true);
    try {
      const body: UpdateUnitBody = {
        name: editUnit.name.trim(),
        commander: editUnit.commander.trim(),
        description: editUnit.description?.trim() || "",
      };

      await adminUnitsService.updateUnit(editUnit.id, body);

      toast({ title: "تم تعديل الوحدة" });
      setEditUnit(null);
      await fetchUnits();
    } catch (err: any) {
      toast({
        title: err.message || "فشل تعديل الوحدة",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteUnit = async (id: string) => {
    try {
      await adminUnitsService.deleteUnit(id);
      toast({ title: "تم حذف الوحدة" });
      await fetchUnits();
    } catch (err: any) {
      toast({
        title: err.message || "فشل حذف الوحدة",
        variant: "destructive",
      });
    }
  };

  const handleCreateSubUnit = async () => {
    if (
      !subUnitForm.unitId ||
      !subUnitForm.name.trim() ||
      !subUnitForm.type.trim() ||
      !subUnitForm.commander.trim()
    ) {
      toast({ title: "أكمل بيانات الوحدة الفرعية", variant: "destructive" });
      return;
    }

    setSubmitting(true);
    try {
      await adminUnitsService.createSubUnit(subUnitForm.unitId, {
        name: subUnitForm.name.trim(),
        type: subUnitForm.type.trim(),
        commander: subUnitForm.commander.trim(),
        description: subUnitForm.description.trim(),
      });

      toast({ title: "تم إضافة الوحدة الفرعية" });
      resetSubUnitForm();
      setShowAddSubUnit(false);
      await fetchUnits();
    } catch (err: any) {
      toast({
        title: err.message || "فشل إضافة الوحدة الفرعية",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h3 className="font-heading text-xl font-bold">إدارة الوحدات</h3>
          <p className="text-sm text-muted-foreground">
            إضافة وتعديل وحذف الوحدات والوحدات الفرعية
          </p>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowAddSubUnit(true)}>
            <Layers className="w-4 h-4 ml-2" />
            إضافة وحدة فرعية
          </Button>

          <Button onClick={() => setShowAddUnit(true)}>
            <Plus className="w-4 h-4 ml-2" />
            إضافة وحدة
          </Button>
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl p-4">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ابحث باسم الوحدة أو القائد أو الوحدة الفرعية..."
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="bg-card border border-border rounded-xl p-4">
          <p className="text-sm text-muted-foreground">عدد الوحدات</p>
          <p className="text-2xl font-bold">{units.length}</p>
        </div>

        <div className="bg-card border border-border rounded-xl p-4">
          <p className="text-sm text-muted-foreground">عدد الوحدات الفرعية</p>
          <p className="text-2xl font-bold">
            {units.reduce((acc, unit) => acc + (unit.subUnits?.length || 0), 0)}
          </p>
        </div>

        <div className="bg-card border border-border rounded-xl p-4">
          <p className="text-sm text-muted-foreground">المعروض الآن</p>
          <p className="text-2xl font-bold">{filteredUnits.length}</p>
        </div>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="bg-card border border-border rounded-2xl p-8 text-center text-muted-foreground">
            جاري تحميل الوحدات...
          </div>
        ) : filteredUnits.length === 0 ? (
          <div className="bg-card border border-border rounded-2xl p-8 text-center text-muted-foreground">
            لا توجد وحدات
          </div>
        ) : (
          filteredUnits.map((unit) => (
            <div
              key={unit.id}
              className="bg-card border border-border rounded-2xl overflow-hidden"
            >
              <div className="p-4 border-b border-border flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-primary" />
                    <h4 className="font-bold text-lg">{unit.name}</h4>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    القائد: {unit.commander || "غير محدد"}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {unit.description || "لا يوجد وصف"}
                  </p>
                </div>

                <div className="flex gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setEditUnit(unit)}
                  >
                    <Edit2 className="w-4 h-4" />
                  </Button>

                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      confirm({
                        description: `هل أنت متأكد من حذف الوحدة "${unit.name}"؟`,
                        onConfirm: async () => {
                          await handleDeleteUnit(unit.id);
                        },
                      })
                    }
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </div>

              <div className="p-4">
                <p className="font-medium mb-3">الوحدات الفرعية</p>

                {!unit.subUnits || unit.subUnits.length === 0 ? (
                  <div className="text-sm text-muted-foreground">
                    لا توجد وحدات فرعية
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border bg-muted/30">
                          <th className="text-right p-3">الاسم</th>
                          <th className="text-right p-3">النوع</th>
                          <th className="text-right p-3">القائد</th>
                          <th className="text-right p-3">الوصف</th>
                        </tr>
                      </thead>
                      <tbody>
                        {unit.subUnits.map((sub) => (
                          <tr key={sub.id} className="border-b border-border/50">
                            <td className="p-3">{sub.name}</td>
                            <td className="p-3">{sub.type}</td>
                            <td className="p-3">{sub.commander}</td>
                            <td className="p-3">{sub.description || "-"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <Dialog
        open={showAddUnit}
        onOpenChange={(open) => {
          setShowAddUnit(open);
          if (!open) resetUnitForm();
        }}
      >
        <DialogContent dir="rtl" className="max-w-md">
          <DialogHeader>
            <DialogTitle>إضافة وحدة</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="text-sm text-muted-foreground">اسم الوحدة</label>
              <Input
                value={unitForm.name}
                onChange={(e) =>
                  setUnitForm({ ...unitForm, name: e.target.value })
                }
                placeholder="اسم الوحدة"
              />
            </div>

            <div>
              <label className="text-sm text-muted-foreground">القائد</label>
              <Input
                value={unitForm.commander}
                onChange={(e) =>
                  setUnitForm({ ...unitForm, commander: e.target.value })
                }
                placeholder="اسم القائد"
              />
            </div>

            <div>
              <label className="text-sm text-muted-foreground">الوصف</label>
              <Input
                value={unitForm.description}
                onChange={(e) =>
                  setUnitForm({ ...unitForm, description: e.target.value })
                }
                placeholder="وصف الوحدة"
              />
            </div>

            <Button
              onClick={handleCreateUnit}
              className="w-full"
              disabled={submitting}
            >
              {submitting ? "جارٍ الإضافة..." : "إضافة"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={showAddSubUnit}
        onOpenChange={(open) => {
          setShowAddSubUnit(open);
          if (!open) resetSubUnitForm();
        }}
      >
        <DialogContent dir="rtl" className="max-w-md">
          <DialogHeader>
            <DialogTitle>إضافة وحدة فرعية</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="text-sm text-muted-foreground">الوحدة الرئيسية</label>
              <select
                value={subUnitForm.unitId}
                onChange={(e) =>
                  setSubUnitForm({ ...subUnitForm, unitId: e.target.value })
                }
                className={selectClass}
              >
                <option value="">اختر الوحدة</option>
                {units.map((unit) => (
                  <option key={unit.id} value={unit.id}>
                    {unit.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm text-muted-foreground">اسم الوحدة الفرعية</label>
              <Input
                value={subUnitForm.name}
                onChange={(e) =>
                  setSubUnitForm({ ...subUnitForm, name: e.target.value })
                }
                placeholder="اسم الوحدة الفرعية"
              />
            </div>

            <div>
              <label className="text-sm text-muted-foreground">النوع</label>
              <Input
                value={subUnitForm.type}
                onChange={(e) =>
                  setSubUnitForm({ ...subUnitForm, type: e.target.value })
                }
                placeholder="نوع الوحدة الفرعية"
              />
            </div>

            <div>
              <label className="text-sm text-muted-foreground">القائد</label>
              <Input
                value={subUnitForm.commander}
                onChange={(e) =>
                  setSubUnitForm({ ...subUnitForm, commander: e.target.value })
                }
                placeholder="اسم القائد"
              />
            </div>

            <div>
              <label className="text-sm text-muted-foreground">الوصف</label>
              <Input
                value={subUnitForm.description}
                onChange={(e) =>
                  setSubUnitForm({ ...subUnitForm, description: e.target.value })
                }
                placeholder="وصف الوحدة الفرعية"
              />
            </div>

            <Button
              onClick={handleCreateSubUnit}
              className="w-full"
              disabled={submitting}
            >
              {submitting ? "جارٍ الإضافة..." : "إضافة"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!editUnit} onOpenChange={() => setEditUnit(null)}>
        <DialogContent dir="rtl" className="max-w-md">
          <DialogHeader>
            <DialogTitle>تعديل الوحدة</DialogTitle>
          </DialogHeader>

          {editUnit && (
            <div className="space-y-4">
              <div>
                <label className="text-sm text-muted-foreground">اسم الوحدة</label>
                <Input
                  value={editUnit.name}
                  onChange={(e) =>
                    setEditUnit({ ...editUnit, name: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="text-sm text-muted-foreground">القائد</label>
                <Input
                  value={editUnit.commander}
                  onChange={(e) =>
                    setEditUnit({ ...editUnit, commander: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="text-sm text-muted-foreground">الوصف</label>
                <Input
                  value={editUnit.description}
                  onChange={(e) =>
                    setEditUnit({ ...editUnit, description: e.target.value })
                  }
                />
              </div>

              <Button
                onClick={handleUpdateUnit}
                className="w-full"
                disabled={submitting}
              >
                {submitting ? "جارٍ الحفظ..." : "حفظ"}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default UnitUsersManager;