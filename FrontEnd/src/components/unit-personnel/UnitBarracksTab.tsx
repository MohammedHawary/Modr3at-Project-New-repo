// @ts-nocheck
import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Printer,
  Download,
  Edit2,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { usePhases } from "@/contexts/PhasesContext";
import { adminBarracksService } from "@/services/Admin/AdminBarracksService";
import BarracksResourceItemsEditor from "@/components/BarracksResourceItemsEditor";
import { createDefaultBarracksItems, getDefaultBarracksItemTotal } from "@/contexts/BarracksContext";
import { selectClass } from "./unitPersonnel.shared";

const UnitBarracksTab = ({
  unitBarracks,
  unitSoldiers,
  getBarracksUsable,
  getSubUnitName,
  printBarracks,
  exportBarracksSoldiers,
  setEditBarracks,
  confirm,
  deleteBarracks,
  toast,
  showAddBarracks,
  setShowAddBarracks,
  barracksForm,
  setBarracksForm,
  subUnits,
  handleAddBarracks,
  editBarracks,
  updateBarracks,
  setEditBarracksState,
}) => {
  const { selectedPhaseId } = usePhases();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(9);
  const [filterSubUnitId, setFilterSubUnitId] = useState("");
  const [search, setSearch] = useState("");
  const [pageBarracks, setPageBarracks] = useState([]);
  const [totalBarracks, setTotalBarracks] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const resizeItemsForCapacity = (items, capacity) => {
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

  const loadBarracks = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await adminBarracksService.getBarracks({
        phaseId: selectedPhaseId || undefined,
        subUnitId: filterSubUnitId || undefined,
        search: search || undefined,
        page,
        limit: pageSize,
      });

      setPageBarracks(
        response.data.map((b) => ({
          ...b,
          id: String(b.id),
          subUnitId: String(b.subUnitId),
        })),
      );
      setTotalBarracks(response.meta?.total ?? response.data.length);
      setTotalPages(Math.max(1, response.meta?.totalPages ?? 1));
    } catch (err) {
      setPageBarracks([]);
      setTotalBarracks(0);
      setTotalPages(1);
      setError(err instanceof Error ? err.message : "فشل تحميل العنابر");
    } finally {
      setLoading(false);
    }
  }, [filterSubUnitId, page, pageSize, search, selectedPhaseId]);

  useEffect(() => {
    loadBarracks();
  }, [loadBarracks, refreshKey, unitBarracks.length]);

  useEffect(() => {
    setPage(1);
  }, [filterSubUnitId, pageSize, search]);

  useEffect(() => {
    setPage((current) => Math.min(current, totalPages));
  }, [totalPages]);

  return (
  <div className="space-y-6">
    <div className="flex justify-between items-center">
      <div>
        <h3 className="font-heading text-lg font-bold">إدارة العنابر</h3>
        <p className="text-xs text-muted-foreground mt-1">
          {totalBarracks} عنبر
        </p>
      </div>
      <Button onClick={() => setShowAddBarracks(true)}>
        <Plus className="w-4 h-4 ml-2" />
        إضافة عنبر
      </Button>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-card border border-border rounded-2xl p-4">
      <div>
        <label className="text-sm text-muted-foreground mb-2 block">تصفية حسب الجناح/الكتيبة</label>
        <select
          value={filterSubUnitId}
          onChange={(e) => setFilterSubUnitId(e.target.value)}
          className={selectClass}
        >
          <option value="">الأجنحة/الكتائب</option>
          {subUnits.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="text-sm text-muted-foreground mb-2 block">بحث حسب العنبر</label>
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="اسم العنبر..."
          className="rounded-xl"
        />
      </div>
    </div>
    {error && (
      <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-3 text-sm text-destructive">
        {error}
      </div>
    )}
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {loading ? (
        <div className="col-span-full bg-card border border-border rounded-2xl p-8 text-center text-muted-foreground">
          جاري تحميل العنابر...
        </div>
      ) : pageBarracks.map((b) => {
        const occ = b.occupiedCount;
        const usable = getBarracksUsable(b);
        const pct = usable > 0 ? (occ / usable) * 100 : 0;
        return (
          <div
            key={b.id}
            className="bg-card border border-border rounded-2xl p-5 space-y-3"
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
                  onClick={() => printBarracks(b)}
                  title="طباعة"
                >
                  <Printer className="w-4 h-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => exportBarracksSoldiers(b)}
                  title="تصدير Excel"
                >
                  <Download className="w-4 h-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setEditBarracks(b)}
                >
                  <Edit2 className="w-4 h-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    confirm({
                      description: `هل أنت متأكد من حذف العنبر "${b.name}"؟`,
                      onConfirm: () => {
                        Promise.resolve(deleteBarracks(b.id)).finally(() => {
                          setRefreshKey((current) => current + 1);
                        });
                        toast({ title: "تم حذف العنبر" });
                      },
                    })
                  }
                >
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span>السعة: {b.capacity}</span>
                <span>صالح: {usable}</span>
                <span>مشغول: {occ}</span>
                <span>متاح: {b.availableCapacity}</span>
              </div>
              <Progress value={pct} className="h-2" />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>أسِرّة خارج الخدمة: {b.brokenBeds}</span>
                <span>دواليب خارج الخدمة: {b.brokenLockers}</span>
              </div>
              {b.items?.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-sm">
                  {b.items.map((item) => {
                    const totalCount = item.totalCount ?? Number(item.workingCount || 0) + Number(item.brokenCount || 0);
                    return (
                      <div key={`${b.id}-${item.name}`} className="rounded-xl border border-border/60 bg-muted/30 px-3 py-2 text-center">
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
          </div>
        );
      })}
      {!loading && pageBarracks.length === 0 && (
        <div className="col-span-full bg-card border border-border rounded-2xl p-8 text-center text-muted-foreground">
          لا يوجد عنابر - أضف عنبر جديد
        </div>
      )}
    </div>
    {totalBarracks > 0 && (
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-card border border-border rounded-2xl">
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">
            صفحة {page} من {totalPages}
          </span>
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(1);
            }}
            className="h-8 rounded-lg border border-input bg-background px-2 text-xs"
          >
            {[9, 18, 30, 60].map((size) => (
              <option key={size} value={size}>
                {size} عنبر
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-1">
          <Button
            size="sm"
            variant="outline"
            className="h-8 w-8 p-0"
            disabled={page <= 1}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
          {Array.from({ length: Math.min(totalPages, 5) }, (_, index) => {
            const start = Math.max(1, Math.min(page - 2, totalPages - 4));
            const pageNumber = start + index;
            if (pageNumber > totalPages) return null;
            return (
              <Button
                key={pageNumber}
                size="sm"
                variant={pageNumber === page ? "default" : "outline"}
                className="h-8 w-8 p-0 text-xs"
                onClick={() => setPage(pageNumber)}
              >
                {pageNumber}
              </Button>
            );
          })}
          <Button
            size="sm"
            variant="outline"
            className="h-8 w-8 p-0"
            disabled={page >= totalPages}
            onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
        </div>
      </div>
    )}
    <Dialog open={showAddBarracks} onOpenChange={setShowAddBarracks}>
      <DialogContent dir="rtl" className="w-[96vw] max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>إضافة عنبر جديد</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <label className="text-sm text-muted-foreground">
              الجناح/الكتيبة
            </label>
            <select
              value={barracksForm.subUnitId}
              onChange={(e) =>
                setBarracksForm({ ...barracksForm, subUnitId: e.target.value })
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
            <label className="text-sm text-muted-foreground">اسم العنبر</label>
            <Input
              value={barracksForm.name}
              onChange={(e) =>
                setBarracksForm({ ...barracksForm, name: e.target.value })
              }
              placeholder="مثال: عنبر 1"
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-sm text-muted-foreground">السعة</label>
              <Input
                type="number"
                value={barracksForm.capacity}
                onChange={(e) =>
                  {
                    const capacity = Math.max(0, Number(e.target.value) || 0);
                    setBarracksForm({
                      ...barracksForm,
                      capacity,
                      items: resizeItemsForCapacity(barracksForm.items, capacity),
                    });
                  }
                }
              />
            </div>
            <div>
              <label className="text-sm text-muted-foreground">
                أسِرّة خارج الخدمة
              </label>
              <Input
                type="number"
                value={barracksForm.brokenBeds}
                onChange={(e) =>
                  setBarracksForm({
                    ...barracksForm,
                    brokenBeds: +e.target.value,
                  })
                }
              />
            </div>
            <div>
              <label className="text-sm text-muted-foreground">
                دواليب خارج الخدمة
              </label>
              <Input
                type="number"
                value={barracksForm.brokenLockers}
                onChange={(e) =>
                  setBarracksForm({
                    ...barracksForm,
                    brokenLockers: +e.target.value,
                  })
                }
              />
            </div>
          </div>
          <BarracksResourceItemsEditor
            capacity={Number(barracksForm.capacity || 0)}
            items={barracksForm.items || createDefaultBarracksItems(Number(barracksForm.capacity || 0))}
            onChange={(items) => setBarracksForm({ ...barracksForm, items })}
          />
          <Button
            onClick={() => {
              Promise.resolve(handleAddBarracks()).finally(() => {
                setRefreshKey((current) => current + 1);
              });
            }}
            className="w-full"
          >
            إضافة
          </Button>
        </div>
      </DialogContent>
    </Dialog>
    <Dialog
      open={!!editBarracks}
      onOpenChange={() => setEditBarracksState(null)}
    >
      <DialogContent dir="rtl" className="w-[96vw] max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>تعديل العنبر</DialogTitle>
        </DialogHeader>
        {editBarracks && (
          <div className="space-y-4">
            <div>
              <label className="text-sm text-muted-foreground">
                اسم العنبر
              </label>
              <Input
                value={editBarracks.name}
                onChange={(e) =>
                  setEditBarracksState({
                    ...editBarracks,
                    name: e.target.value,
                  })
                }
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-sm text-muted-foreground">السعة</label>
                <Input
                  type="number"
                  value={editBarracks.capacity}
                  onChange={(e) => {
                    const capacity = Math.max(0, Number(e.target.value) || 0);
                    setEditBarracksState({
                      ...editBarracks,
                      capacity,
                      items: resizeItemsForCapacity(editBarracks.items, capacity),
                    });
                  }}
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground">
                  أسِرّة خارج الخدمة
                </label>
                <Input
                  type="number"
                  value={editBarracks.brokenBeds}
                  onChange={(e) =>
                    setEditBarracksState({
                      ...editBarracks,
                      brokenBeds: +e.target.value,
                    })
                  }
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground">
                  دواليب خارج الخدمة
                </label>
                <Input
                  type="number"
                  value={editBarracks.brokenLockers}
                  onChange={(e) =>
                    setEditBarracksState({
                      ...editBarracks,
                      brokenLockers: +e.target.value,
                    })
                  }
                />
              </div>
            </div>
            <BarracksResourceItemsEditor
              capacity={Number(editBarracks.capacity || 0)}
              items={editBarracks.items || createDefaultBarracksItems(Number(editBarracks.capacity || 0))}
              onChange={(items) => setEditBarracksState({ ...editBarracks, items })}
            />
            <Button
              onClick={() => {
                Promise.resolve(
                  updateBarracks(editBarracks.id, {
                    name: editBarracks.name,
                    capacity: editBarracks.capacity,
                    brokenBeds: editBarracks.brokenBeds,
                    brokenLockers: editBarracks.brokenLockers,
                    items: editBarracks.items,
                  }),
                ).finally(() => {
                  setRefreshKey((current) => current + 1);
                });
                toast({ title: "تم التعديل" });
                setEditBarracksState(null);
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

export default UnitBarracksTab;
