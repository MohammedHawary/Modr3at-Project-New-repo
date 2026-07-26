import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import type { Soldier } from "@/contexts/SoldiersContext";
import { usePhases } from "@/contexts/PhasesContext";
import { useSocial, type SocialRecord } from "@/contexts/SocialContext";
import { soldiersService } from "@/services/Personnel/SoldiersService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useConfirm } from "@/components/ConfirmDialog";
import PhaseSelector from "@/components/PhaseSelector";
import SettingsPanel from "@/components/SettingsPanel";
import SocialSoldiersTab from "@/components/social/SocialSoldiersTab";
import SocialStatsTab from "@/components/social/SocialStatsTab";
import SocialTypesTab from "@/components/social/SocialTypesTab";
import { selectClass } from "@/components/social/social.shared";
import { apiToGovernorate, governorateToApi } from "@/components/personnel/personnel.utils";
import { EGYPTIAN_GOVERNORATES } from "@/enums";
import {
  HandHeart,
  LogOut,
  Home,
  Users,
  Settings,
  BarChart3,
  Sliders,
  X,
  Edit2,
} from "lucide-react";

const navItems = [
  { id: "soldiers", label: "تسجيل الحالات", icon: Users },
  { id: "stats", label: "الإحصائيات", icon: BarChart3 },
  { id: "types", label: "أنواع الحالات", icon: Sliders },
  { id: "settings", label: "الإعدادات", icon: Settings },
];

const normalizeSoldier = (soldier: any): Soldier => ({
  ...soldier,
  id: String(soldier.id),
  unitId:
    soldier.unit?.id !== undefined && soldier.unit?.id !== null
      ? String(soldier.unit.id)
      : String(soldier.unitId ?? ""),
  phaseId: String(soldier.phaseId ?? ""),
  religion: soldier.religionAr || soldier.religion,
  governorate: apiToGovernorate(soldier.governorate),
  maritalStatus: soldier.maritalStatusAr || soldier.maritalStatus,
});

type SoldierInfo = {
  id: string;
  name: string;
  militaryNumber: string;
  registryNumber?: string;
  unitName?: string;
  subUnitName?: string;
  barracksName?: string;
  weaponName?: string;
  specializationName?: string;
  religion?: string;
  governorate?: string;
  maritalStatus?: string;
  economicStatus?: string;
  qualification?: string;
  attendance?: string;
  secondaryAttendance?: string;
  transferUnit?: string;
  transferDate?: string;
  arrivalDate?: string;
};

const formatTransferUnit = (value: Soldier["transferUnit"]) => {
  if (!value) return undefined;
  return typeof value === "object" ? value.name : value;
};

const Social = () => {
  const navigate = useNavigate();
  const { logout, currentUnitId, currentUserId, currentUserLabel } = useAuth();
  const { phases, selectedPhaseId } = usePhases();
  const {
    statusTypes,
    records,
    recordsMeta,
    loadStatusTypes,
    loadRecords,
    addStatusType,
    updateStatusType,
    deleteStatusType,
    addRecord,
    updateRecord,
    deleteRecord,
  } = useSocial();
  const { toast } = useToast();
  const confirm = useConfirm();

  const [activeTab, setActiveTab] = useState("soldiers");

  // Add type dialog
  const [showAddType, setShowAddType] = useState(false);
  const [newTypeName, setNewTypeName] = useState("");
  const [editingType, setEditingType] = useState<{
    id: string;
    name: string;
  } | null>(null);

  // Record dialog
  const [recordDialogOpen, setRecordDialogOpen] = useState(false);
  const [recordSoldierId, setRecordSoldierId] = useState<string | null>(null);
  const [recordSoldierSearch, setRecordSoldierSearch] = useState("");
  const [recordSoldierSearchResults, setRecordSoldierSearchResults] = useState<Soldier[]>([]);
  const [recordSoldierSearchLoading, setRecordSoldierSearchLoading] = useState(false);
  const [recForm, setRecForm] = useState({
    statusTypeId: "",
    notes: "",
    date: new Date().toISOString().split("T")[0],
  });
  const [editingRec, setEditingRec] = useState<string | null>(null);
  const [soldierInfoDialogOpen, setSoldierInfoDialogOpen] = useState(false);
  const [viewingSoldierRecordId, setViewingSoldierRecordId] = useState<string | null>(null);
  const [viewingSoldierInfo, setViewingSoldierInfo] = useState<SoldierInfo | null>(null);
  const [viewingSoldierInfoLoading, setViewingSoldierInfoLoading] = useState(false);
  const [viewingSoldierInfoError, setViewingSoldierInfoError] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterReligion, setFilterReligion] = useState("");
  const [filterGov, setFilterGov] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const soldierSearchDebounceRef = useRef<ReturnType<typeof setTimeout>>();
  const soldierSearchIdRef = useRef(0);
  const recordsLoadDebounceRef = useRef<ReturnType<typeof setTimeout>>();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const unitName = (id: string) =>
    currentUnitId && String(id) === String(currentUnitId)
      ? currentUserLabel || "—"
      : "—";
  const typeName = (id: string) =>
    statusTypes.find((t) => t.id === id)?.name || "—";

  const toSoldierInfo = (soldier: Soldier): SoldierInfo => ({
    id: soldier.id,
    name: soldier.name,
    militaryNumber: soldier.militaryNumber,
    registryNumber: soldier.registryNumber,
    unitName: soldier.unit?.name || unitName(soldier.unitId),
    subUnitName: soldier.subUnit?.name,
    barracksName: soldier.barracks?.name,
    weaponName: soldier.weapon?.name,
    specializationName: soldier.specialization?.name,
    religion: soldier.religionAr || soldier.religion,
    governorate: soldier.governorate,
    maritalStatus: soldier.maritalStatusAr || soldier.maritalStatus,
    economicStatus: soldier.economicStatusAr || soldier.economicStatus,
    qualification: soldier.qualification,
    attendance: soldier.attendanceType?.name || soldier.attendanceAr,
    secondaryAttendance:
      soldier.subAttendanceType?.name ||
      soldier.secondaryAttendanceAr ||
      soldier.secondaryAttendance,
    transferUnit: soldier.transferUnitAr || formatTransferUnit(soldier.transferUnit),
    transferDate: soldier.transferDateAr || soldier.transferDate,
    arrivalDate: soldier.arrivalDateAr || soldier.arrivalDate,
  });

  const toSocialSoldierInfo = (soldier: NonNullable<SocialRecord["soldier"]>): SoldierInfo => ({
    id: soldier.id,
    name: soldier.name,
    militaryNumber: soldier.militaryNumber,
    unitName: soldier.unit?.name || unitName(soldier.unitId || ""),
    religion: soldier.religion,
    governorate: soldier.governorate,
  });

  const recordsById = useMemo(
    () => Object.fromEntries(records.map((record) => [record.id, record])),
    [records],
  );

  const effectivePhaseId = useMemo(() => {
    if (!selectedPhaseId) return undefined;
    if (phases.length === 0) return undefined;
    return phases.some((phase) => String(phase.id) === String(selectedPhaseId))
      ? selectedPhaseId
      : undefined;
  }, [phases, selectedPhaseId]);

  const recordQuery = useMemo(
    () => ({
      page,
      limit: pageSize,
      phaseId: effectivePhaseId,
      unitId: currentUnitId || undefined,
      socialStatusTypeId: filterStatus || undefined,
      search: search || undefined,
      religion:
        filterReligion === "مسلم"
          ? "MUSLIM"
          : filterReligion === "مسيحى"
            ? "CHRISTIAN"
            : undefined,
      governorate: filterGov ? governorateToApi(filterGov) : undefined,
    }),
    [currentUnitId, effectivePhaseId, filterGov, filterReligion, filterStatus, page, pageSize, search],
  );

  useEffect(() => {
    if (activeTab === "soldiers" || activeTab === "types" || activeTab === "stats") {
      void loadStatusTypes();
    }
  }, [activeTab, loadStatusTypes]);

  useEffect(() => {
    if (activeTab !== "soldiers") return;

    if (recordsLoadDebounceRef.current) {
      clearTimeout(recordsLoadDebounceRef.current);
    }

    recordsLoadDebounceRef.current = setTimeout(() => {
      void loadRecords(recordQuery);
    }, 150);

    return () => {
      if (recordsLoadDebounceRef.current) {
        clearTimeout(recordsLoadDebounceRef.current);
      }
    };
  }, [activeTab, loadRecords, recordQuery]);

  useEffect(() => {
    setPage(1);
  }, [currentUnitId, effectivePhaseId]);

  const govList = EGYPTIAN_GOVERNORATES;

  useEffect(() => {
    if (soldierSearchDebounceRef.current) {
      clearTimeout(soldierSearchDebounceRef.current);
    }

    const query = recordSoldierSearch.trim();

    if (!recordDialogOpen || !query || query.length < 2 || recordSoldierId) {
      setRecordSoldierSearchResults([]);
      setRecordSoldierSearchLoading(false);
      return;
    }

    setRecordSoldierSearchLoading(true);
    const currentSearchId = ++soldierSearchIdRef.current;

    soldierSearchDebounceRef.current = setTimeout(async () => {
      try {
        const response = await soldiersService.getSoldiers({
          page: 1,
          limit: 10,
          phaseId: selectedPhaseId || undefined,
          unitId: currentUnitId || undefined,
          search: query,
          sortBy: "createdAt",
          sortOrder: "desc",
        });

        if (currentSearchId === soldierSearchIdRef.current) {
          setRecordSoldierSearchResults(response.data.map(normalizeSoldier));
        }
      } catch {
        if (currentSearchId === soldierSearchIdRef.current) {
          setRecordSoldierSearchResults([]);
        }
      } finally {
        if (currentSearchId === soldierSearchIdRef.current) {
          setRecordSoldierSearchLoading(false);
        }
      }
    }, 300);

    return () => {
      if (soldierSearchDebounceRef.current) {
        clearTimeout(soldierSearchDebounceRef.current);
      }
    };
  }, [currentUnitId, recordDialogOpen, recordSoldierId, recordSoldierSearch, selectedPhaseId]);

  const handleAddType = async () => {
    const result = await addStatusType(newTypeName);
    if (!result.success) {
      toast({ title: result.error || "خطأ", variant: "destructive" });
      return;
    }
    toast({ title: "تمت الإضافة" });
    setNewTypeName("");
    setShowAddType(false);
  };

  const resetRecordDialog = () => {
    setRecordDialogOpen(false);
    setRecordSoldierId(null);
    setRecordSoldierSearch("");
    setRecordSoldierSearchResults([]);
    setRecordSoldierSearchLoading(false);
    setEditingRec(null);
    setRecForm({
      statusTypeId: "",
      notes: "",
      date: new Date().toISOString().split("T")[0],
    });
  };

  const openAddRecordDialog = () => {
    setEditingRec(null);
    setRecordSoldierId("");
    setRecordSoldierSearch("");
    setRecordSoldierSearchResults([]);
    setRecForm({
      statusTypeId: "",
      notes: "",
      date: new Date().toISOString().split("T")[0],
    });
    setRecordDialogOpen(true);
  };

  const openRecordDialog = (recordId: string) => {
    const existing = recordsById[recordId];
    const soldier = existing?.soldier;
    setRecordSoldierId(existing?.soldierId || "");
    setRecordSoldierSearch(soldier ? `${soldier.name} (${soldier.militaryNumber})` : "");
    setRecordSoldierSearchResults([]);
    setRecordDialogOpen(true);
    if (existing) {
      setEditingRec(existing.id);
      setRecForm({
        statusTypeId: existing.statusTypeId,
        notes: existing.notes,
        date: existing.date,
      });
    } else {
      setEditingRec(null);
      setRecForm({
        statusTypeId: "",
        notes: "",
        date: new Date().toISOString().split("T")[0],
      });
    }
  };

  const openSoldierInfo = async (recordId: string) => {
    const record = recordsById[recordId];
    if (!record) return;

    setViewingSoldierRecordId(recordId);
    setViewingSoldierInfo(record.soldier ? toSocialSoldierInfo(record.soldier) : null);
    setViewingSoldierInfoError(null);
    setSoldierInfoDialogOpen(true);
    setViewingSoldierInfoLoading(true);

    try {
      const soldier = normalizeSoldier(await soldiersService.getSoldierById(record.soldierId));
      setViewingSoldierInfo(toSoldierInfo(soldier));
    } catch (error) {
      setViewingSoldierInfoError(
        error instanceof Error ? error.message : "تعذر تحميل بيانات الجندي كاملة.",
      );
    } finally {
      setViewingSoldierInfoLoading(false);
    }
  };

  const handleSaveRecord = async () => {
    if (!recordSoldierId || !recForm.statusTypeId) {
      toast({ title: "اختر نوع الحالة", variant: "destructive" });
      return;
    }
    try {
      if (editingRec) {
        await updateRecord(editingRec, {
          statusTypeId: recForm.statusTypeId,
          notes: recForm.notes,
          date: recForm.date,
        });
        toast({ title: "تم التحديث" });
      } else {
        await addRecord({
          soldierId: recordSoldierId,
          statusTypeId: recForm.statusTypeId,
          notes: recForm.notes,
          date: recForm.date,
          createdBy: currentUserId,
        });
        toast({ title: "تم تسجيل الحالة" });
      }
      await loadRecords(recordQuery);
      resetRecordDialog();
    } catch (error) {
      toast({
        title: "فشل حفظ الحالة الاجتماعية",
        description: error instanceof Error ? error.message : "حدث خطأ غير متوقع.",
        variant: "destructive",
      });
    }
  };

  const viewingSocialRecord = viewingSoldierRecordId
    ? recordsById[viewingSoldierRecordId]
    : null;

  return (
    <div className="min-h-screen bg-background flex" dir="rtl">
      <aside className="w-60 bg-card border-l border-border flex flex-col shrink-0 sticky top-0 h-screen">
        <div className="p-4 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center">
              <HandHeart className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="font-heading font-bold text-foreground">
                الحالة الاجتماعية
              </p>
              <p className="text-xs text-muted-foreground">
                {currentUnitId ? unitName(currentUnitId) : "كل الوحدات"}
              </p>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-2 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm transition-all ${activeTab === item.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="border-t border-border p-2 space-y-1">
          <button
            onClick={() => navigate("/")}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <Home className="w-4 h-4" />
            <span>الرئيسية</span>
          </button>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-destructive hover:bg-destructive/10"
          >
            <LogOut className="w-4 h-4" />
            <span>خروج</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 p-6 overflow-y-auto">
        <header className="mb-6 border-b border-border pb-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="text-right">
              <h1 className="font-heading text-2xl font-bold text-foreground">
                الحالة الاجتماعية
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <PhaseSelector />
            </div>
          </div>
        </header>

        {activeTab === "soldiers" && (
          <SocialSoldiersTab
            search={search}
            setSearch={setSearch}
            filterStatus={filterStatus}
            setFilterStatus={setFilterStatus}
            filterReligion={filterReligion}
            setFilterReligion={setFilterReligion}
            filterGov={filterGov}
            setFilterGov={setFilterGov}
            page={page}
            pageSize={pageSize}
            setPage={setPage}
            setPageSize={setPageSize}
            statusTypes={statusTypes}
            govList={govList}
            records={records}
            totalItems={recordsMeta?.total ?? records.length}
            unitName={unitName}
            typeName={typeName}
            openAddRecordDialog={openAddRecordDialog}
            openSoldierInfo={openSoldierInfo}
            deleteRecord={async (id) => {
              await deleteRecord(id);
              await loadRecords(recordQuery);
            }}
            confirm={confirm}
          />
        )}

        {activeTab === "stats" && (
          <SocialStatsTab unitFilterId={currentUnitId} />
        )}

        {activeTab === "types" && (
          <SocialTypesTab
            statusTypes={statusTypes}
            records={records}
            setShowAddType={setShowAddType}
            setEditingType={setEditingType}
            deleteStatusType={deleteStatusType}
            confirm={confirm}
          />
        )}

        {activeTab === "settings" && <SettingsPanel />}
      </main>

      {/* Add type dialog */}
      <Dialog open={showAddType} onOpenChange={setShowAddType}>
        <DialogContent dir="rtl" className="max-w-md">
          <DialogHeader>
            <DialogTitle>إضافة نوع حالة</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <Input
              value={newTypeName}
              onChange={(e) => setNewTypeName(e.target.value)}
              placeholder="مثال: منخفض الدخل"
            />
            <Button onClick={handleAddType} className="w-full">
              إضافة
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit type */}
      <Dialog open={!!editingType} onOpenChange={() => setEditingType(null)}>
        <DialogContent dir="rtl" className="max-w-md">
          <DialogHeader>
            <DialogTitle>تعديل النوع</DialogTitle>
          </DialogHeader>
          {editingType && (
            <div className="space-y-3">
              <Input
                value={editingType.name}
                onChange={(e) =>
                  setEditingType({ ...editingType, name: e.target.value })
                }
              />
              <Button
                onClick={async () => {
                  await updateStatusType(editingType.id, editingType.name);
                  toast({ title: "تم التعديل" });
                  setEditingType(null);
                }}
                className="w-full"
              >
                حفظ
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Record dialog */}
      <Dialog
        open={recordDialogOpen}
        onOpenChange={(open) => {
          if (!open) resetRecordDialog();
        }}
      >
        <DialogContent dir="rtl" className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingRec ? "تعديل" : "تسجيل"} الحالة الاجتماعية
            </DialogTitle>
          </DialogHeader>
          {recordDialogOpen &&
            (() => {
              const currentRecord = editingRec ? recordsById[editingRec] : null;
              const s = recordSoldierId
                ? currentRecord?.soldier ||
                  recordSoldierSearchResults.find((x) => x.id === recordSoldierId)
                : null;
              return (
                <div className="space-y-3">
                  {editingRec && s ? (
                    <div className="text-sm text-muted-foreground">
                      الجندي:{" "}
                      <span className="font-medium text-foreground">
                        {s.name}
                      </span>{" "}
                      — {s.militaryNumber}
                    </div>
                  ) : (
                    <div>
                      <label className="text-sm text-muted-foreground">
                        الجندي
                      </label>
                      {recordSoldierId ? (
                        <div className="flex items-center gap-2 bg-primary/10 rounded-xl px-3 py-2">
                          <span className="text-sm font-medium flex-1">
                            {recordSoldierSearch}
                          </span>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setRecordSoldierId("");
                              setRecordSoldierSearch("");
                            }}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      ) : (
                        <div className="relative">
                          <Input
                            value={recordSoldierSearch}
                            onChange={(e) => setRecordSoldierSearch(e.target.value)}
                            placeholder="ابحث بالاسم أو الرقم العسكري..."
                          />
                          {recordSoldierSearchLoading && (
                            <div className="absolute z-10 w-full mt-1 bg-card border border-border rounded-xl shadow-lg p-3 text-center text-sm text-muted-foreground">
                              جاري البحث...
                            </div>
                          )}
                          {!recordSoldierSearchLoading && recordSoldierSearchResults.length > 0 && (
                            <div className="absolute z-10 w-full mt-1 bg-card border border-border rounded-xl shadow-lg max-h-48 overflow-auto">
                              {recordSoldierSearchResults.map((soldier) => (
                                <button
                                  key={soldier.id}
                                  onClick={() => {
                                    setRecordSoldierId(soldier.id);
                                    setRecordSoldierSearch(`${soldier.name} (${soldier.militaryNumber})`);
                                    setRecordSoldierSearchResults([]);
                                  }}
                                  className="w-full text-right px-3 py-2 hover:bg-muted/50 text-sm"
                                >
                                  {soldier.name} ({soldier.militaryNumber})
                                </button>
                              ))}
                            </div>
                          )}
                          {!recordSoldierSearchLoading &&
                            recordSoldierSearch.trim().length >= 2 &&
                            recordSoldierSearchResults.length === 0 && (
                              <div className="absolute z-10 w-full mt-1 bg-card border border-border rounded-xl shadow-lg p-3 text-center text-sm text-muted-foreground">
                                لا توجد نتائج
                              </div>
                            )}
                        </div>
                      )}
                    </div>
                  )}
                  <div>
                    <label className="text-sm text-muted-foreground">
                      نوع الحالة
                    </label>
                    <select
                      value={recForm.statusTypeId}
                      onChange={(e) =>
                        setRecForm({ ...recForm, statusTypeId: e.target.value })
                      }
                      className={selectClass + " w-full"}
                    >
                      <option value="">اختر النوع</option>
                      {statusTypes.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground">
                      التاريخ
                    </label>
                    <Input
                      type="date"
                      value={recForm.date}
                      onChange={(e) =>
                        setRecForm({ ...recForm, date: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground">
                      ملاحظات
                    </label>
                    <textarea
                      value={recForm.notes}
                      onChange={(e) =>
                        setRecForm({ ...recForm, notes: e.target.value })
                      }
                      maxLength={100}
                      rows={4}
                      className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
                      placeholder="ملاحظات تفصيلية..."
                    />
                    <div className="mt-1 text-left text-xs text-muted-foreground">
                      {recForm.notes.length}/100
                    </div>
                  </div>
                  <Button onClick={handleSaveRecord} className="w-full">
                    حفظ
                  </Button>
                </div>
              );
            })()}
        </DialogContent>
      </Dialog>

      <Dialog
        open={soldierInfoDialogOpen}
        onOpenChange={(open) => {
          setSoldierInfoDialogOpen(open);
          if (!open) {
            setViewingSoldierRecordId(null);
            setViewingSoldierInfo(null);
            setViewingSoldierInfoError(null);
            setViewingSoldierInfoLoading(false);
          }
        }}
      >
        <DialogContent dir="rtl" className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>بيانات الجندي</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 text-sm">
            {viewingSoldierInfoLoading && (
              <div className="rounded-xl border border-border bg-muted/40 px-3 py-2 text-muted-foreground">
                جاري تحميل بيانات الجندي...
              </div>
            )}
            {viewingSoldierInfoError && (
              <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-destructive">
                {viewingSoldierInfoError}
              </div>
            )}
            {viewingSoldierInfo ? (
              <>
                <div className="rounded-2xl border border-border bg-primary/5 p-4">
                  <p className="text-xs text-muted-foreground mb-1">الاسم</p>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-heading text-lg font-bold text-foreground">
                      {viewingSoldierInfo.name}
                    </p>
                    {viewingSocialRecord && (
                      <span className="text-xs px-2 py-1 rounded-lg bg-primary/15 text-primary">
                        {typeName(viewingSocialRecord.statusTypeId)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    ["الرقم العسكري", viewingSoldierInfo.militaryNumber],
                    // ["رقم السجل", viewingSoldierInfo.registryNumber],
                    ["الوحدة", viewingSoldierInfo.unitName],
                    ["الجناح / الكتيبة", viewingSoldierInfo.subUnitName],
                    ["العنبر", viewingSoldierInfo.barracksName],
                    ["السلاح", viewingSoldierInfo.weaponName],
                    // ["التخصص", viewingSoldierInfo.specializationName],
                    // ["الديانة", viewingSoldierInfo.religion],
                    // ["المحافظة", viewingSoldierInfo.governorate],
                    ["الحالة الاجتماعية", viewingSoldierInfo.maritalStatus],
                    // ["الحالة الاقتصادية", viewingSoldierInfo.economicStatus],
                    // ["المؤهل", viewingSoldierInfo.qualification],
                    // ["الموقف", viewingSoldierInfo.attendance],
                    // ["الموقف الفرعي", viewingSoldierInfo.secondaryAttendance],
                    // ["منقول من", viewingSoldierInfo.transferUnit],
                    // ["تاريخ النقل", viewingSoldierInfo.transferDate],
                    // ["تاريخ الوصول", viewingSoldierInfo.arrivalDate],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-xl border border-border bg-muted/30 p-3">
                      <p className="text-xs text-muted-foreground mb-1">{label}</p>
                      <p className="font-medium text-foreground">{value || "—"}</p>
                    </div>
                  ))}
                </div>

                {viewingSocialRecord && (
                  <div className="rounded-xl border border-border bg-muted/30 p-3">
                    <p className="text-xs text-muted-foreground mb-1">
                      ملاحظات الحالة الاجتماعية
                    </p>
                    <p className="whitespace-pre-wrap leading-relaxed text-xl">
                      {viewingSocialRecord.notes || "—"}
                    </p>
                  </div>
                )}

                {viewingSocialRecord && (
                  <div className="flex justify-end pt-1">
                    <Button
                      variant="outline"
                      onClick={() => {
                        const recordId = viewingSocialRecord.id;
                        setSoldierInfoDialogOpen(false);
                        setViewingSoldierRecordId(null);
                        setViewingSoldierInfo(null);
                        setViewingSoldierInfoError(null);
                        setViewingSoldierInfoLoading(false);
                        openRecordDialog(recordId);
                      }}
                    >
                      <Edit2 className="w-4 h-4 ml-2" />
                      تعديل الحالة
                    </Button>
                  </div>
                )}
              </>
            ) : !viewingSoldierInfoLoading ? (
              <div className="py-8 text-center text-muted-foreground">
                لا توجد بيانات للجندي
              </div>
            ) : null}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Social;
