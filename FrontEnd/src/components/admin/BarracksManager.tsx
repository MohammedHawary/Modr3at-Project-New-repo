import { Fragment, useEffect, useMemo, useState } from "react";
import { Plus, Trash2, Edit2, Check, X, BedDouble, Search, RefreshCw } from "lucide-react";
import { useConfirm } from "@/components/ConfirmDialog";
import { useToast } from "@/hooks/use-toast";
import BarracksResourceItemsEditor from "@/components/BarracksResourceItemsEditor";
import { createDefaultBarracksItems, getDefaultBarracksItemTotal } from "@/contexts/BarracksContext";
import {
  adminBarracksService,
  type Barracks,
  type CreateBarracksPayload,
  type UpdateBarracksPayload,
} from "@/services/Admin/AdminBarracksService";

const DEFAULT_LIMIT = 25;

const createEmptyForm = (): CreateBarracksPayload => ({
  subUnitId: "",
  name: "",
  capacity: 0,
  brokenBeds: 0,
  brokenLockers: 0,
  items: createDefaultBarracksItems(0),
});

const resizeItemsForCapacity = (
  items: CreateBarracksPayload["items"],
  capacity: number,
) => {
  const sourceItems = items?.length ? items : createDefaultBarracksItems(capacity);
  return sourceItems.map((item, index) => {
    const totalCount = getDefaultBarracksItemTotal(item.name, capacity);
    const brokenCount = Math.min(Number(item.brokenCount || 0), totalCount);
    return {
      ...item,
      totalCount,
      brokenCount,
      workingCount: totalCount - brokenCount,
      sortOrder: item.sortOrder ?? index + 1,
    };
  });
};

const BarracksManager = () => {
  const confirm = useConfirm();
  const { toast } = useToast();

  const [barracks, setBarracks] = useState<Barracks[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [page, setPage] = useState(1);
  const [limit] = useState(DEFAULT_LIMIT);

  const [meta, setMeta] = useState({
    total: 0,
    page: 1,
    limit: DEFAULT_LIMIT,
    totalPages: 1,
    hasPreviousPage: false,
    hasNextPage: false,
  });

  const [createForm, setCreateForm] = useState<CreateBarracksPayload>(createEmptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<UpdateBarracksPayload>({
    subUnitId: "",
    name: "",
    capacity: 0,
    brokenBeds: 0,
    brokenLockers: 0,
    items: createDefaultBarracksItems(0),
  });

  const loadBarracks = async (targetPage = page, targetSearch = search) => {
    try {
      setLoading(true);

      const response = await adminBarracksService.getBarracks({
        page: targetPage,
        limit,
        search: targetSearch || undefined,
      });

      setBarracks(response.data);
      setMeta(response.meta);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to load barracks";
      toast({
        title: "خطأ",
        description: message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBarracks(page, search);
  }, [page, search]);

  const resetCreateForm = () => {
    setCreateForm(createEmptyForm());
  };

  const handleCreate = async () => {
    if (!createForm.subUnitId.trim() || !createForm.name.trim()) return;

    try {
      setSubmitting(true);

      await adminBarracksService.createBarracks({
        subUnitId: createForm.subUnitId.trim(),
        name: createForm.name.trim(),
        capacity: Number(createForm.capacity),
        brokenBeds: Number(createForm.brokenBeds),
        brokenLockers: Number(createForm.brokenLockers),
        items: createForm.items,
      });

      toast({
        title: "تم بنجاح",
        description: "تمت إضافة العنبر بنجاح",
      });

      resetCreateForm();
      await loadBarracks(1, search);
      setPage(1);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to create barracks";
      toast({
        title: "خطأ",
        description: message,
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (item: Barracks) => {
    setEditingId(item.id);
    setEditForm({
      subUnitId: item.subUnitId,
      name: item.name,
      capacity: item.capacity,
      brokenBeds: item.brokenBeds,
      brokenLockers: item.brokenLockers,
      items: item.items,
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({
      subUnitId: "",
      name: "",
      capacity: 0,
      brokenBeds: 0,
      brokenLockers: 0,
      items: createDefaultBarracksItems(0),
    });
  };

  const handleUpdate = async (id: string) => {
    if (!editForm.subUnitId?.trim() || !editForm.name?.trim()) return;

    try {
      setSubmitting(true);

      await adminBarracksService.updateBarracks(id, {
        subUnitId: editForm.subUnitId.trim(),
        name: editForm.name.trim(),
        capacity: Number(editForm.capacity),
        brokenBeds: Number(editForm.brokenBeds),
        brokenLockers: Number(editForm.brokenLockers),
        items: editForm.items,
      });

      toast({
        title: "تم بنجاح",
        description: "تم تعديل العنبر بنجاح",
      });

      cancelEdit();
      await loadBarracks();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to update barracks";
      toast({
        title: "خطأ",
        description: message,
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    confirm({
      description: `هل أنت متأكد من حذف العنبر "${name}"؟`,
      onConfirm: async () => {
        try {
          await adminBarracksService.deleteBarracks(id);

          toast({
            title: "تم بنجاح",
            description: "تم حذف العنبر بنجاح",
          });

          const shouldGoPrev = barracks.length === 1 && page > 1;
          const nextPage = shouldGoPrev ? page - 1 : page;

          if (shouldGoPrev) {
            setPage(nextPage);
          } else {
            await loadBarracks(nextPage, search);
          }
        } catch (error) {
          const message = error instanceof Error ? error.message : "Failed to delete barracks";
          toast({
            title: "خطأ",
            description: message,
            variant: "destructive",
          });
        }
      },
    });
  };

  const stats = useMemo(() => {
    return {
      totalCapacity: barracks.reduce((sum, item) => sum + item.capacity, 0),
      totalBrokenBeds: barracks.reduce((sum, item) => sum + item.brokenBeds, 0),
      totalBrokenLockers: barracks.reduce((sum, item) => sum + item.brokenLockers, 0),
    };
  }, [barracks]);

  return (
    <div className="space-y-6">
      <div className="border border-border rounded-xl p-5 bg-card space-y-4">
        <h3 className="font-heading text-lg font-bold text-foreground flex items-center gap-2">
          <Plus className="w-5 h-5 text-primary" />
          إضافة عنبر جديد
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            value={createForm.subUnitId}
            onChange={(e) => setCreateForm({ ...createForm, subUnitId: e.target.value })}
            placeholder="Sub Unit ID *"
            className="bg-background border border-border rounded-lg px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
          <input
            value={createForm.name}
            onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
            placeholder="اسم العنبر *"
            className="bg-background border border-border rounded-lg px-4 py-3 text-foreground text-right focus:outline-none focus:ring-2 focus:ring-primary/50"
            dir="rtl"
          />
          <input
            type="number"
            min={0}
            value={createForm.capacity}
            onChange={(e) => {
              const capacity = Math.max(0, Number(e.target.value) || 0);
              setCreateForm({
                ...createForm,
                capacity,
                items: resizeItemsForCapacity(createForm.items, capacity),
              });
            }}
            placeholder="السعة"
            className="bg-background border border-border rounded-lg px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
          <input
            type="number"
            min={0}
            value={createForm.brokenBeds}
            onChange={(e) => setCreateForm({ ...createForm, brokenBeds: Number(e.target.value) })}
            placeholder="الأسرة المكسورة"
            className="bg-background border border-border rounded-lg px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
          <input
            type="number"
            min={0}
            value={createForm.brokenLockers}
            onChange={(e) => setCreateForm({ ...createForm, brokenLockers: Number(e.target.value) })}
            placeholder="الدواليب المكسورة"
            className="bg-background border border-border rounded-lg px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 md:col-span-2"
          />
        </div>

        <BarracksResourceItemsEditor
          capacity={Number(createForm.capacity || 0)}
          items={createForm.items || []}
          onChange={(items) => setCreateForm({ ...createForm, items })}
        />

        <button
          onClick={handleCreate}
          disabled={submitting || !createForm.subUnitId.trim() || !createForm.name.trim()}
          className="flex items-center gap-2 px-6 py-2.5 rounded-lg gradient-gold text-primary-foreground font-bold hover:scale-105 transition-all text-sm shadow-lg disabled:opacity-50 disabled:hover:scale-100"
        >
          <Plus className="w-4 h-4" />
          إضافة العنبر
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">إجمالي العنابر</p>
          <p className="text-2xl font-bold">{meta.total}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">إجمالي السعة</p>
          <p className="text-2xl font-bold">{stats.totalCapacity}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">الأسرة المكسورة</p>
          <p className="text-2xl font-bold">{stats.totalBrokenBeds}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">الدواليب المكسورة</p>
          <p className="text-2xl font-bold">{stats.totalBrokenLockers}</p>
        </div>
      </div>

      <div className="border border-border rounded-xl p-4 bg-card">
        <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
          <div className="flex gap-2 w-full md:max-w-xl">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="ابحث باسم العنبر"
                className="w-full bg-background border border-border rounded-lg pr-4 pl-9 py-2.5 text-right focus:outline-none focus:ring-2 focus:ring-primary/50"
                dir="rtl"
              />
            </div>

            <button
              onClick={() => {
                setPage(1);
                setSearch(searchInput.trim());
              }}
              className="px-4 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium"
            >
              بحث
            </button>

            <button
              onClick={() => {
                setSearchInput("");
                setSearch("");
                setPage(1);
              }}
              className="px-4 py-2.5 rounded-lg bg-muted text-muted-foreground text-sm font-medium"
            >
              مسح
            </button>
          </div>

          <button
            onClick={() => loadBarracks()}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-border hover:bg-accent transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            تحديث
          </button>
        </div>
      </div>

      <div className="border border-border rounded-xl overflow-hidden bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-right p-3">الاسم</th>
                <th className="text-right p-3">Sub Unit ID</th>
                <th className="text-right p-3">السعة</th>
                <th className="text-right p-3">الأسرة المكسورة</th>
                <th className="text-right p-3">الدواليب المكسورة</th>
                <th className="text-right p-3">تاريخ الإنشاء</th>
                <th className="text-right p-3">الإجراءات</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-muted-foreground">
                    جاري تحميل العنابر...
                  </td>
                </tr>
              ) : barracks.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-10 text-center text-muted-foreground">
                    <div className="flex flex-col items-center gap-3">
                      <BedDouble className="w-10 h-10 opacity-30" />
                      <span>لا توجد عنابر حالياً</span>
                    </div>
                  </td>
                </tr>
              ) : (
                barracks.map((item) => {
                  const isEditing = editingId === item.id;

                  return (
                    <Fragment key={item.id}>
                    <tr key={item.id} className="border-b border-border last:border-0">
                      <td className="p-3">
                        {isEditing ? (
                          <input
                            value={editForm.name ?? ""}
                            onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                            className="w-full bg-background border border-border rounded-lg px-3 py-2 text-right focus:outline-none focus:ring-2 focus:ring-primary/50"
                            dir="rtl"
                          />
                        ) : (
                          item.name
                        )}
                      </td>

                      <td className="p-3">
                        {isEditing ? (
                          <input
                            value={editForm.subUnitId ?? ""}
                            onChange={(e) => setEditForm({ ...editForm, subUnitId: e.target.value })}
                            className="w-full bg-background border border-border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/50"
                          />
                        ) : (
                          item.subUnitId
                        )}
                      </td>

                      <td className="p-3">
                        {isEditing ? (
                          <input
                            type="number"
                            min={0}
                            value={Number(editForm.capacity ?? 0)}
                            onChange={(e) => {
                              const capacity = Math.max(0, Number(e.target.value) || 0);
                              setEditForm({
                                ...editForm,
                                capacity,
                                items: resizeItemsForCapacity(editForm.items, capacity),
                              });
                            }}
                            className="w-24 bg-background border border-border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/50"
                          />
                        ) : (
                          item.capacity
                        )}
                      </td>

                      <td className="p-3">
                        {isEditing ? (
                          <input
                            type="number"
                            min={0}
                            value={Number(editForm.brokenBeds ?? 0)}
                            onChange={(e) => setEditForm({ ...editForm, brokenBeds: Number(e.target.value) })}
                            className="w-24 bg-background border border-border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/50"
                          />
                        ) : (
                          item.brokenBeds
                        )}
                      </td>

                      <td className="p-3">
                        {isEditing ? (
                          <input
                            type="number"
                            min={0}
                            value={Number(editForm.brokenLockers ?? 0)}
                            onChange={(e) => setEditForm({ ...editForm, brokenLockers: Number(e.target.value) })}
                            className="w-24 bg-background border border-border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/50"
                          />
                        ) : (
                          item.brokenLockers
                        )}
                      </td>

                      <td className="p-3 whitespace-nowrap">
                        {new Date(item.createdAt).toLocaleString("ar-EG")}
                      </td>

                      <td className="p-3">
                        {isEditing ? (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleUpdate(item.id)}
                              disabled={submitting}
                              className="p-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            <button
                              onClick={cancelEdit}
                              className="p-2 rounded-lg bg-muted text-muted-foreground hover:bg-muted/80 transition-colors"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => startEdit(item)}
                              className="p-2 rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(item.id, item.name)}
                              className="p-2 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                    {isEditing && (
                      <tr className="border-b border-border bg-muted/20">
                        <td colSpan={7} className="p-3">
                          <BarracksResourceItemsEditor
                            capacity={Number(editForm.capacity || 0)}
                            items={editForm.items || []}
                            onChange={(items) => setEditForm({ ...editForm, items })}
                          />
                        </td>
                      </tr>
                    )}
                    </Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex items-center justify-between border border-border rounded-xl p-4 bg-card">
        <div className="text-sm text-muted-foreground">
          صفحة {meta.page} من {meta.totalPages} — إجمالي {meta.total}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
            disabled={!meta.hasPreviousPage}
            className="px-4 py-2 rounded-lg bg-muted text-muted-foreground disabled:opacity-50"
          >
            السابق
          </button>
          <button
            onClick={() => setPage((prev) => prev + 1)}
            disabled={!meta.hasNextPage}
            className="px-4 py-2 rounded-lg bg-muted text-muted-foreground disabled:opacity-50"
          >
            التالي
          </button>
        </div>
      </div>
    </div>
  );
};

export default BarracksManager;
