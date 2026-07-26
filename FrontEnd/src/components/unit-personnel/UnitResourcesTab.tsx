// @ts-nocheck
import { useEffect, useState } from "react";
import { ShowerHead, Settings2, Plus, Edit2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import BarracksResourceItemsEditor from "@/components/BarracksResourceItemsEditor";
import { createDefaultBathroomItems } from "@/contexts/ResourcesContext";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { selectClass } from "./unitPersonnel.shared";

const statCardClass =
  "rounded-xl border border-border/60 bg-muted/30 px-3 py-2 text-center";

const UnitResourcesTab = ({
  unitBathrooms,
  unitCustomItems,
  reloadBathrooms,
  reloadCustomItems,
  getSubUnitName,
  setShowAddBathroom,
  setEditBathroom,
  confirm,
  deleteBathroom,
  toast,
  setShowAddCustom,
  setEditCustom,
  deleteCustomItem,
  showAddBathroom,
  setShowAddBathroomState,
  bathroomForm,
  setBathroomForm,
  subUnits,
  addBathroom,
  showAddCustom,
  setShowAddCustomState,
  customForm,
  setCustomForm,
  addCustomItem,
  editBathroom,
  updateBathroom,
  setEditBathroomState,
  editCustom,
  updateCustomItem,
  setEditCustomState,
}) => {
  const [resourcesLoading, setResourcesLoading] = useState(false);
  const [resourcesError, setResourcesError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const loadResources = async () => {
      setResourcesLoading(true);
      setResourcesError(null);

      try {
        await Promise.all([reloadBathrooms(), reloadCustomItems()]);
      } catch (error) {
        if (!cancelled) {
          setResourcesError(error instanceof Error ? error.message : "فشل تحميل الموارد");
        }
      } finally {
        if (!cancelled) {
          setResourcesLoading(false);
        }
      }
    };

    loadResources();

    return () => {
      cancelled = true;
    };
  }, [reloadBathrooms, reloadCustomItems]);

  return (
  <div className="space-y-8">
    {resourcesLoading && (
      <div className="bg-card border border-border rounded-2xl p-4 text-sm text-muted-foreground text-center">
        جاري تحميل الموارد...
      </div>
    )}
    {resourcesError && (
      <div className="bg-destructive/10 border border-destructive/20 rounded-2xl p-4 text-sm text-destructive text-center">
        {resourcesError}
      </div>
    )}
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="font-heading text-lg font-bold flex items-center gap-2">
          <ShowerHead className="w-5 h-5 text-primary" />
          الحمامات
        </h3>
        <Button onClick={() => setShowAddBathroom(true)}>
          <Plus className="w-4 h-4 ml-2" />
          إضافة حمام
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {unitBathrooms.map((b) => (
          <div
            key={b.id}
            className="bg-card border border-border rounded-2xl p-5 space-y-4"
          >
            <div className="flex justify-between items-start">
              <div>
                <h4 className="font-bold">{b.name}</h4>
                <p className="text-xs text-muted-foreground">
                  {getSubUnitName(b.subUnitId)}
                </p>
              </div>
              <div className="flex gap-1">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setEditBathroom(b)}
                >
                  <Edit2 className="w-4 h-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    confirm({
                      description: `هل أنت متأكد من حذف الحمام "${b.name}"؟`,
                      onConfirm: () => {
                        deleteBathroom(b.id);
                        toast({ title: "تم الحذف" });
                      },
                    })
                  }
                >
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              <div className={statCardClass}>
                <p className="text-xs text-muted-foreground mb-2">القواعد</p>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <p className="text-muted-foreground">إجمالي</p>
                    <p className="font-bold text-foreground">
                      {b.toilets.total}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">صالح</p>
                    <p className="font-bold text-emerald-500">
                      {b.toilets.total - b.toilets.broken}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">تالف</p>
                    <p className="font-bold text-destructive">
                      {b.toilets.broken}
                    </p>
                  </div>
                </div>
              </div>

              <div className={statCardClass}>
                <p className="text-xs text-muted-foreground mb-2">المبولات</p>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <p className="text-muted-foreground">إجمالي</p>
                    <p className="font-bold text-foreground">
                      {b.urinals.total}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">صالح</p>
                    <p className="font-bold text-emerald-500">
                      {b.urinals.total - b.urinals.broken}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">تالف</p>
                    <p className="font-bold text-destructive">
                      {b.urinals.broken}
                    </p>
                  </div>
                </div>
              </div>

              <div className={statCardClass}>
                <p className="text-xs text-muted-foreground mb-2">الأحواض</p>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <p className="text-muted-foreground">إجمالي</p>
                    <p className="font-bold text-foreground">{b.sinks.total}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">صالح</p>
                    <p className="font-bold text-emerald-500">
                      {b.sinks.total - b.sinks.broken}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">تالف</p>
                    <p className="font-bold text-destructive">
                      {b.sinks.broken}
                    </p>
                  </div>
                </div>
              </div>
            </div>
            {b.items?.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
                {b.items.map((item) => {
                  const totalCount = item.totalCount ?? Number(item.workingCount || 0) + Number(item.brokenCount || 0);
                  return (
                    <div key={`${b.id}-${item.name}`} className={statCardClass}>
                      <p className="text-xs text-muted-foreground mb-2">{item.name}</p>
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        <div>
                          <p className="text-muted-foreground">إجمالي</p>
                          <p className="font-bold text-foreground">{totalCount}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">صالح</p>
                          <p className="font-bold text-emerald-500">{item.workingCount}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">عاطل</p>
                          <p className="font-bold text-destructive">{item.brokenCount}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ))}

        {unitBathrooms.length === 0 && (
          <div className="col-span-full bg-card border border-border rounded-2xl p-8 text-center text-muted-foreground">
            لا توجد حمامات
          </div>
        )}
      </div>
    </div>

    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="font-heading text-lg font-bold flex items-center gap-2">
          <Settings2 className="w-5 h-5 text-primary" />
          أعطال أخرى
        </h3>
        <Button onClick={() => setShowAddCustom(true)}>
          <Plus className="w-4 h-4 ml-2" />
          إضافة عنصر
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {unitCustomItems.map((item) => (
          <div
            key={item.id}
            className="bg-card border border-border rounded-2xl p-5 space-y-4"
          >
            <div className="flex justify-between items-start">
              <div>
                <h4 className="font-bold">{item.name}</h4>
                <p className="text-xs text-muted-foreground">
                  {getSubUnitName(item.subUnitId)}
                </p>
              </div>
              <div className="flex gap-1">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setEditCustom(item)}
                >
                  <Edit2 className="w-4 h-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    confirm({
                      description: `هل أنت متأكد من حذف "${item.name}"؟`,
                      onConfirm: () => {
                        deleteCustomItem(item.id);
                        toast({ title: "تم الحذف" });
                      },
                    })
                  }
                >
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center text-sm">
              <div className={statCardClass}>
                <p className="text-xs text-muted-foreground">إجمالي</p>
                <p className="font-bold text-foreground mt-1">{item.total}</p>
              </div>
              <div className={statCardClass}>
                <p className="text-xs text-muted-foreground">صالح</p>
                <p className="font-bold text-emerald-500 mt-1">
                  {item.total - item.broken}
                </p>
              </div>
              <div className={statCardClass}>
                <p className="text-xs text-muted-foreground">تالف</p>
                <p className="font-bold text-destructive mt-1">{item.broken}</p>
              </div>
            </div>
          </div>
        ))}

        {unitCustomItems.length === 0 && (
          <div className="col-span-full bg-card border border-border rounded-2xl p-8 text-center text-muted-foreground">
            لا يوجد عناصر
          </div>
        )}
      </div>
    </div>

    <Dialog open={showAddBathroom} onOpenChange={setShowAddBathroomState}>
      <DialogContent dir="rtl" className="w-[96vw] max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>إضافة حمام</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <label className="text-sm text-muted-foreground">
              الجناح/الكتيبة
            </label>
            <select
              value={bathroomForm.subUnitId}
              onChange={(e) =>
                setBathroomForm({ ...bathroomForm, subUnitId: e.target.value })
              }
              className={selectClass}
            >
              <option value="">اختر</option>
              {subUnits.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm text-muted-foreground">اسم الحمام</label>
            <Input
              value={bathroomForm.name}
              onChange={(e) =>
                setBathroomForm({ ...bathroomForm, name: e.target.value })
              }
              placeholder="مثال: حمام رقم 1"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-muted-foreground">
                عدد القواعد
              </label>
              <Input
                type="number"
                value={bathroomForm.toilets.total}
                onChange={(e) =>
                  setBathroomForm({
                    ...bathroomForm,
                    toilets: {
                      ...bathroomForm.toilets,
                      total: +e.target.value,
                    },
                  })
                }
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">
                قواعد تالفه
              </label>
              <Input
                type="number"
                value={bathroomForm.toilets.broken}
                onChange={(e) =>
                  setBathroomForm({
                    ...bathroomForm,
                    toilets: {
                      ...bathroomForm.toilets,
                      broken: +e.target.value,
                    },
                  })
                }
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">
                عدد المبولات
              </label>
              <Input
                type="number"
                value={bathroomForm.urinals.total}
                onChange={(e) =>
                  setBathroomForm({
                    ...bathroomForm,
                    urinals: {
                      ...bathroomForm.urinals,
                      total: +e.target.value,
                    },
                  })
                }
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">
                مبولات تالفه
              </label>
              <Input
                type="number"
                value={bathroomForm.urinals.broken}
                onChange={(e) =>
                  setBathroomForm({
                    ...bathroomForm,
                    urinals: {
                      ...bathroomForm.urinals,
                      broken: +e.target.value,
                    },
                  })
                }
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">
                عدد الأحواض
              </label>
              <Input
                type="number"
                value={bathroomForm.sinks.total}
                onChange={(e) =>
                  setBathroomForm({
                    ...bathroomForm,
                    sinks: { ...bathroomForm.sinks, total: +e.target.value },
                  })
                }
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">
                أحواض تالفه
              </label>
              <Input
                type="number"
                value={bathroomForm.sinks.broken}
                onChange={(e) =>
                  setBathroomForm({
                    ...bathroomForm,
                    sinks: { ...bathroomForm.sinks, broken: +e.target.value },
                  })
                }
              />
            </div>
          </div>
          <BarracksResourceItemsEditor
            title="محتويات الحمام"
            capacity={10}
            items={bathroomForm.items || createDefaultBathroomItems()}
            onChange={(items) => setBathroomForm({ ...bathroomForm, items })}
          />

          <Button
            onClick={() => {
              if (!bathroomForm.subUnitId || !bathroomForm.name) {
                toast({ title: "أكمل البيانات", variant: "destructive" });
                return;
              }
              addBathroom(bathroomForm);
              toast({ title: "تم الإضافة" });
              setBathroomForm({
                subUnitId: "",
                name: "",
                toilets: { total: 0, broken: 0 },
                urinals: { total: 0, broken: 0 },
                sinks: { total: 0, broken: 0 },
                items: createDefaultBathroomItems(),
              });
              setShowAddBathroomState(false);
            }}
            className="w-full"
          >
            إضافة
          </Button>
        </div>
      </DialogContent>
    </Dialog>

    <Dialog
      open={!!editBathroom}
      onOpenChange={() => setEditBathroomState(null)}
    >
      <DialogContent dir="rtl" className="w-[96vw] max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>تعديل الحمام</DialogTitle>
        </DialogHeader>
        {editBathroom && (
          <div className="space-y-4">
            <div>
              <label className="text-sm text-muted-foreground">
                اسم الحمام
              </label>
              <Input
                value={editBathroom.name}
                onChange={(e) =>
                  setEditBathroomState({
                    ...editBathroom,
                    name: e.target.value,
                  })
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted-foreground">
                  عدد القواعد
                </label>
                <Input
                  type="number"
                  value={editBathroom.toilets.total}
                  onChange={(e) =>
                    setEditBathroomState({
                      ...editBathroom,
                      toilets: {
                        ...editBathroom.toilets,
                        total: +e.target.value,
                      },
                    })
                  }
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground">
                  قواعد تالفه
                </label>
                <Input
                  type="number"
                  value={editBathroom.toilets.broken}
                  onChange={(e) =>
                    setEditBathroomState({
                      ...editBathroom,
                      toilets: {
                        ...editBathroom.toilets,
                        broken: +e.target.value,
                      },
                    })
                  }
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground">
                  عدد المبولات
                </label>
                <Input
                  type="number"
                  value={editBathroom.urinals.total}
                  onChange={(e) =>
                    setEditBathroomState({
                      ...editBathroom,
                      urinals: {
                        ...editBathroom.urinals,
                        total: +e.target.value,
                      },
                    })
                  }
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground">
                  مبولات تالفه
                </label>
                <Input
                  type="number"
                  value={editBathroom.urinals.broken}
                  onChange={(e) =>
                    setEditBathroomState({
                      ...editBathroom,
                      urinals: {
                        ...editBathroom.urinals,
                        broken: +e.target.value,
                      },
                    })
                  }
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground">
                  عدد الأحواض
                </label>
                <Input
                  type="number"
                  value={editBathroom.sinks.total}
                  onChange={(e) =>
                    setEditBathroomState({
                      ...editBathroom,
                      sinks: { ...editBathroom.sinks, total: +e.target.value },
                    })
                  }
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground">
                  أحواض تالفه
                </label>
                <Input
                  type="number"
                  value={editBathroom.sinks.broken}
                  onChange={(e) =>
                    setEditBathroomState({
                      ...editBathroom,
                      sinks: {
                        ...editBathroom.sinks,
                        broken: +e.target.value,
                      },
                    })
                  }
                />
              </div>
            </div>
            <BarracksResourceItemsEditor
              title="محتويات الحمام"
              capacity={10}
              items={editBathroom.items || createDefaultBathroomItems()}
              onChange={(items) => setEditBathroomState({ ...editBathroom, items })}
            />
            <Button
              onClick={() => {
                updateBathroom(editBathroom.id, {
                  name: editBathroom.name,
                  toilets: editBathroom.toilets,
                  urinals: editBathroom.urinals,
                  sinks: editBathroom.sinks,
                  items: editBathroom.items,
                });
                toast({ title: "تم التعديل" });
                setEditBathroomState(null);
              }}
              className="w-full"
            >
              حفظ
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>

    <Dialog open={showAddCustom} onOpenChange={setShowAddCustomState}>
      <DialogContent dir="rtl" className="max-w-sm">
        <DialogHeader>
          <DialogTitle>إضافة عنصر أعطال</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <label className="text-sm text-muted-foreground">
              الجناح/الكتيبة
            </label>
            <select
              value={customForm.subUnitId}
              onChange={(e) =>
                setCustomForm({ ...customForm, subUnitId: e.target.value })
              }
              className={selectClass}
            >
              <option value="">اختر</option>
              {subUnits.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm text-muted-foreground">اسم العنصر</label>
            <Input
              value={customForm.name}
              onChange={(e) =>
                setCustomForm({ ...customForm, name: e.target.value })
              }
              placeholder="مثال: مراوح سقف"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-muted-foreground">الإجمالي</label>
              <Input
                type="number"
                value={customForm.total}
                onChange={(e) =>
                  setCustomForm({ ...customForm, total: +e.target.value })
                }
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">تالف</label>
              <Input
                type="number"
                value={customForm.broken}
                onChange={(e) =>
                  setCustomForm({ ...customForm, broken: +e.target.value })
                }
              />
            </div>
          </div>
          <Button
            onClick={() => {
              if (!customForm.subUnitId || !customForm.name) {
                toast({ title: "أكمل البيانات", variant: "destructive" });
                return;
              }
              addCustomItem(customForm);
              toast({ title: "تم الإضافة" });
              setCustomForm({ subUnitId: "", name: "", total: 0, broken: 0 });
              setShowAddCustomState(false);
            }}
            className="w-full"
          >
            إضافة
          </Button>
        </div>
      </DialogContent>
    </Dialog>

    <Dialog open={!!editCustom} onOpenChange={() => setEditCustomState(null)}>
      <DialogContent dir="rtl" className="max-w-sm">
        <DialogHeader>
          <DialogTitle>تعديل العنصر</DialogTitle>
        </DialogHeader>
        {editCustom && (
          <div className="space-y-4">
            <div>
              <label className="text-sm text-muted-foreground">
                اسم العنصر
              </label>
              <Input
                value={editCustom.name}
                onChange={(e) =>
                  setEditCustomState({ ...editCustom, name: e.target.value })
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted-foreground">
                  الإجمالي
                </label>
                <Input
                  type="number"
                  value={editCustom.total}
                  onChange={(e) =>
                    setEditCustomState({
                      ...editCustom,
                      total: +e.target.value,
                    })
                  }
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground">تالف</label>
                <Input
                  type="number"
                  value={editCustom.broken}
                  onChange={(e) =>
                    setEditCustomState({
                      ...editCustom,
                      broken: +e.target.value,
                    })
                  }
                />
              </div>
            </div>
            <Button
              onClick={() => {
                updateCustomItem(editCustom.id, {
                  name: editCustom.name,
                  total: editCustom.total,
                  broken: editCustom.broken,
                });
                toast({ title: "تم التعديل" });
                setEditCustomState(null);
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

export default UnitResourcesTab;
