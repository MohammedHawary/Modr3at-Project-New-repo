import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useUnits } from "@/contexts/UnitsContext";
import { useSoldiers } from "@/contexts/SoldiersContext";
import PhaseSelector from "@/components/PhaseSelector";
import { usePhases } from "@/contexts/PhasesContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useConfirm } from "@/components/ConfirmDialog";
import * as XLSX from "xlsx";
import {
  Package, LogOut, Home, Settings, Users, Filter, Check, X, Plus, Trash2, Edit2,
  CheckCircle2, XCircle, Search, ChevronDown, ChevronUp, Download, Upload,
  FileSpreadsheet, TrendingUp, AlertCircle, CheckCheck, Clock, Boxes
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Progress } from "@/components/ui/progress";
import SettingsPanel from "@/components/SettingsPanel";
import TablePagination from "@/components/TablePagination";

interface SupplyItem {
  id: string;
  name: string;
  sortOrder: number;
}

interface Distribution {
  id: string;
  soldierId: string;
  supplyItemId: string;
  distributed: boolean;
  distributedAt: string | null;
}

const navItems = [
  { id: "distribute", label: "تسليم المهمات", icon: Package },
  { id: "items", label: "إعدادات المهمات", icon: Boxes },
  { id: "password", label: "تغيير كلمة السر", icon: Settings },
];

const Supplies = () => {
  const navigate = useNavigate();
  const { logout, currentUnitId } = useAuth();
  const { units } = useUnits();
  const { soldiers } = useSoldiers();
  const { selectedPhaseId } = usePhases();
  const { toast } = useToast();
  const confirm = useConfirm();

  const [activeTab, setActiveTab] = useState("distribute");
  const [supplyItems, setSupplyItems] = useState<SupplyItem[]>([]);
  const [distributions, setDistributions] = useState<Distribution[]>([]);
  const [selectedUnit, setSelectedUnit] = useState<string>(currentUnitId || "");
  const lockedToUnit = !!currentUnitId;
  const [selectedSubUnit, setSelectedSubUnit] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterMode, setFilterMode] = useState<"all" | "complete" | "incomplete" | "none">("all");
  const [filterItemId, setFilterItemId] = useState<string>("");
  const [newItemName, setNewItemName] = useState("");
  const [editingItem, setEditingItem] = useState<SupplyItem | null>(null);
  const [editName, setEditName] = useState("");
  const [showBulkDialog, setShowBulkDialog] = useState(false);
  const [bulkItemId, setBulkItemId] = useState("");
  const [selectedSoldierIds, setSelectedSoldierIds] = useState<string[]>([]);
  const [supPage, setSupPage] = useState(1);
  const [supPageSize, setSupPageSize] = useState(10);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const soldierIdList = useMemo(() => soldiers.map((s) => s.id), [soldiers]);

  const loadItems = useCallback(async () => {
    const { data } = await supabase.from("supply_items").select("*").order("sort_order");
    if (data) setSupplyItems(data.map(i => ({ id: i.id, name: i.name, sortOrder: i.sort_order })));
  }, []);

  const loadDistributions = useCallback(async () => {
    if (soldierIdList.length === 0) {
      setDistributions([]);
      return;
    }

    const { data } = await supabase.from("supply_distributions").select("*").in("soldier_id", soldierIdList);
    if (data) setDistributions(data.map(d => ({
      id: d.id, soldierId: d.soldier_id, supplyItemId: d.supply_item_id,
      distributed: d.distributed, distributedAt: d.distributed_at,
    })));
  }, [soldierIdList]);

  useEffect(() => { loadItems(); loadDistributions(); }, [loadItems, loadDistributions]);

  const currentUnit = units.find(u => u.id === (selectedUnit || currentUnitId));
  const subUnits = currentUnit?.subUnits || [];

  const filteredSoldiers = useMemo(() => {
    let result = soldiers.filter(s => selectedPhaseId ? s.phaseId === selectedPhaseId : true);
    if (selectedUnit) result = result.filter(s => s.unitId === selectedUnit);
    if (selectedSubUnit) result = result.filter(s => s.subUnitId === selectedSubUnit);
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(s => s.name.includes(q) || s.militaryNumber.includes(q));
    }
    if (filterMode === "complete") {
      result = result.filter(s => {
        const items = filterItemId ? supplyItems.filter(i => i.id === filterItemId) : supplyItems;
        return items.every(item => distributions.some(d => d.soldierId === s.id && d.supplyItemId === item.id && d.distributed));
      });
    } else if (filterMode === "incomplete") {
      if (filterItemId) {
        result = result.filter(s => !distributions.some(d => d.soldierId === s.id && d.supplyItemId === filterItemId && d.distributed));
      } else {
        result = result.filter(s => supplyItems.some(item => !distributions.some(d => d.soldierId === s.id && d.supplyItemId === item.id && d.distributed)));
      }
    } else if (filterMode === "none") {
      result = result.filter(s => !distributions.some(d => d.soldierId === s.id && d.distributed));
    }
    return result;
  }, [soldiers, selectedPhaseId, selectedUnit, selectedSubUnit, searchQuery, filterMode, filterItemId, supplyItems, distributions]);

  const stats = useMemo(() => {
    const totalSoldiers = filteredSoldiers.length;
    const itemStats = supplyItems.map(item => {
      const received = filteredSoldiers.filter(s => distributions.some(d => d.soldierId === s.id && d.supplyItemId === item.id && d.distributed)).length;
      return { ...item, received, total: totalSoldiers, percent: totalSoldiers > 0 ? Math.round((received / totalSoldiers) * 100) : 0 };
    });
    const fullyEquipped = filteredSoldiers.filter(s => supplyItems.every(item => distributions.some(d => d.soldierId === s.id && d.supplyItemId === item.id && d.distributed))).length;
    const noneEquipped = filteredSoldiers.filter(s => !distributions.some(d => d.soldierId === s.id && d.distributed)).length;
    const overallPercent = totalSoldiers > 0 && supplyItems.length > 0
      ? Math.round((itemStats.reduce((sum, i) => sum + i.received, 0) / (totalSoldiers * supplyItems.length)) * 100) : 0;
    return { totalSoldiers, itemStats, fullyEquipped, noneEquipped, overallPercent };
  }, [filteredSoldiers, supplyItems, distributions]);

  const toggleDistribution = async (soldierId: string, itemId: string) => {
    const existing = distributions.find(d => d.soldierId === soldierId && d.supplyItemId === itemId);
    if (existing) {
      const newVal = !existing.distributed;
      await supabase.from("supply_distributions").update({
        distributed: newVal, distributed_at: newVal ? new Date().toISOString() : null,
      }).eq("id", existing.id);
    } else {
      await supabase.from("supply_distributions").insert({
        soldier_id: soldierId, supply_item_id: itemId, distributed: true, distributed_at: new Date().toISOString(),
      });
    }
    await loadDistributions();
  };

  const distributeAllForSoldier = async (soldierId: string) => {
    for (const item of supplyItems) {
      const existing = distributions.find(d => d.soldierId === soldierId && d.supplyItemId === item.id);
      if (existing && !existing.distributed) {
        await supabase.from("supply_distributions").update({ distributed: true, distributed_at: new Date().toISOString() }).eq("id", existing.id);
      } else if (!existing) {
        await supabase.from("supply_distributions").insert({ soldier_id: soldierId, supply_item_id: item.id, distributed: true, distributed_at: new Date().toISOString() });
      }
    }
    await loadDistributions();
    toast({ title: "تم تسليم كل الأصناف" });
  };

  const handleBulkDistribute = async () => {
    if (!bulkItemId || selectedSoldierIds.length === 0) return;
    for (const sid of selectedSoldierIds) {
      const existing = distributions.find(d => d.soldierId === sid && d.supplyItemId === bulkItemId);
      if (existing) {
        await supabase.from("supply_distributions").update({ distributed: true, distributed_at: new Date().toISOString() }).eq("id", existing.id);
      } else {
        await supabase.from("supply_distributions").insert({ soldier_id: sid, supply_item_id: bulkItemId, distributed: true, distributed_at: new Date().toISOString() });
      }
    }
    await loadDistributions();
    toast({ title: `تم تسليم ${selectedSoldierIds.length} جندي` });
    setShowBulkDialog(false);
    setSelectedSoldierIds([]);
    setBulkItemId("");
  };

  const addItem = async () => {
    if (!newItemName.trim()) return;
    await supabase.from("supply_items").insert({ name: newItemName.trim(), sort_order: supplyItems.length });
    setNewItemName("");
    await loadItems();
    toast({ title: "تم إضافة الصنف" });
  };

  const saveEditItem = async () => {
    if (!editingItem || !editName.trim()) return;
    await supabase.from("supply_items").update({ name: editName.trim() }).eq("id", editingItem.id);
    setEditingItem(null);
    await loadItems();
  };

  const deleteItem = async (id: string) => {
    await supabase.from("supply_distributions").delete().eq("supply_item_id", id);
    await supabase.from("supply_items").delete().eq("id", id);
    await loadItems();
    await loadDistributions();
    toast({ title: "تم حذف الصنف" });
  };

  const getSoldierDist = (soldierId: string, itemId: string) => {
    return distributions.find(d => d.soldierId === soldierId && d.supplyItemId === itemId);
  };

  const getMissingItems = (soldierId: string) => {
    return supplyItems.filter(item => !getSoldierDist(soldierId, item.id)?.distributed);
  };

  const handleLogout = () => { logout(); navigate("/"); };

  const exportSuppliesToExcel = () => {
    const dataToExport = filteredSoldiers.map(s => {
      const row: Record<string, string> = { "الاسم": s.name, "الرقم العسكري": s.militaryNumber };
      supplyItems.forEach(item => { row[item.name] = getSoldierDist(s.id, item.id)?.distributed ? "تم" : "لم يتم"; });
      const receivedCount = supplyItems.filter(item => getSoldierDist(s.id, item.id)?.distributed).length;
      row["الحالة"] = receivedCount === supplyItems.length ? "مكتمل" : `${receivedCount}/${supplyItems.length}`;
      return row;
    });
    if (dataToExport.length === 0) { toast({ title: "لا يوجد بيانات" }); return; }
    const ws = XLSX.utils.json_to_sheet(dataToExport);
    ws["!cols"] = Object.keys(dataToExport[0]).map(() => ({ wch: 16 }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "المهمات");
    XLSX.writeFile(wb, `المهمات_${new Date().toISOString().slice(0, 10)}.xlsx`);
    toast({ title: "تم التصدير" });
  };

  const downloadSuppliesTemplate = () => {
    const headers = ["الرقم العسكري", ...supplyItems.map(i => i.name)];
    const example = ["123456", ...supplyItems.map(() => "تم")];
    const ws = XLSX.utils.aoa_to_sheet([headers, example]);
    ws["!cols"] = headers.map(() => ({ wch: 16 }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "نموذج المهمات");
    XLSX.writeFile(wb, "نموذج_تسليم_المهمات.xlsx");
  };

  const handleSuppliesImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const wb = XLSX.read(evt.target?.result, { type: "binary" });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json<Record<string, string>>(ws, { defval: "" });
        let updated = 0, errors = 0;
        for (const row of rows) {
          const milNum = (row["الرقم العسكري"] || "").toString().trim();
          const soldier = soldiers.find(s => s.militaryNumber === milNum);
          if (!soldier) { errors++; continue; }
          for (const item of supplyItems) {
            const val = (row[item.name] || "").toString().trim();
            if (val === "تم") {
              const existing = distributions.find(d => d.soldierId === soldier.id && d.supplyItemId === item.id);
              if (existing && !existing.distributed) {
                await supabase.from("supply_distributions").update({ distributed: true, distributed_at: new Date().toISOString() }).eq("id", existing.id);
              } else if (!existing) {
                await supabase.from("supply_distributions").insert({ soldier_id: soldier.id, supply_item_id: item.id, distributed: true, distributed_at: new Date().toISOString() });
              }
              updated++;
            }
          }
        }
        await loadDistributions();
        toast({ title: "تم الاستيراد", description: `تم تحديث ${updated} تسليم${errors > 0 ? ` | ${errors} أخطاء` : ""}` });
      } catch { toast({ title: "خطأ", description: "تعذر قراءة الملف", variant: "destructive" }); }
    };
    reader.readAsBinaryString(file);
    e.target.value = "";
  };

  const selectAll = () => setSelectedSoldierIds(filteredSoldiers.map(s => s.id));
  const deselectAll = () => setSelectedSoldierIds([]);
  const toggleSelect = (id: string) => {
    setSelectedSoldierIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  // Circular progress component
  const CircularProgress = ({ percent, size = 56, stroke = 5 }: { percent: number; size?: number; stroke?: number }) => {
    const r = (size - stroke) / 2;
    const circ = 2 * Math.PI * r;
    const offset = circ - (percent / 100) * circ;
    const color = percent === 100 ? "hsl(var(--primary))" : percent >= 50 ? "hsl(142 76% 36%)" : "hsl(var(--destructive))";
    return (
      <svg width={size} height={size} className="shrink-0">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="hsl(var(--border))" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke}
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`} className="transition-all duration-500" />
        <text x="50%" y="50%" dominantBaseline="central" textAnchor="middle"
          className="text-xs font-bold fill-foreground">{percent}%</text>
      </svg>
    );
  };

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-background flex" dir="rtl">
        {/* Sidebar */}
        <aside className="w-64 bg-card border-l border-border flex flex-col shrink-0 sticky top-0 h-screen">
          <div className="p-5 border-b border-border">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl gradient-gold-static flex items-center justify-center">
                <Package className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="font-heading text-base font-bold text-foreground">المهمات</h1>
                <p className="text-[11px] text-muted-foreground">تسليم المهمات والأصناف</p>
              </div>
            </div>
          </div>

          {/* Sidebar stats mini */}
          {supplyItems.length > 0 && (
            <div className="px-4 py-3 border-b border-border">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">نسبة التسليم</span>
                <span className="font-bold text-foreground">{stats.overallPercent}%</span>
              </div>
              <Progress value={stats.overallPercent} className="mt-1.5 h-1.5" />
              <div className="flex items-center justify-between mt-2 text-[10px] text-muted-foreground">
                <span>أصناف: {supplyItems.length}</span>
                <span>جنود: {stats.totalSoldiers}</span>
              </div>
            </div>
          )}

          <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
            {navItems.map(item => (
              <button key={item.id} onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all ${
                  activeTab === item.id
                    ? "bg-primary/10 text-primary font-bold border border-primary/20"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                }`}>
                <item.icon className="w-5 h-5 shrink-0" />
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
          <div className="p-3 border-t border-border space-y-1">
            <button onClick={() => navigate("/")} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-muted-foreground hover:bg-accent hover:text-foreground transition-all">
              <Home className="w-5 h-5" /><span>الرئيسية</span>
            </button>
            <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-destructive hover:bg-destructive/10 transition-all">
              <LogOut className="w-5 h-5" /><span>تسجيل الخروج</span>
            </button>
          </div>
        </aside>

        {/* Main */}
        <main className="flex-1 min-h-screen">
          <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-xl px-8 py-4 flex items-center justify-between">
            <h2 className="font-heading text-xl font-bold text-foreground flex items-center gap-2">
              <Package className="w-5 h-5 text-primary" />
              {navItems.find(n => n.id === activeTab)?.label}
            </h2>
            {activeTab === "distribute" && (
              <div className="flex items-center gap-2">
                <PhaseSelector />
                {lockedToUnit ? (
                  <span className="h-9 flex items-center px-3 text-sm text-muted-foreground bg-muted rounded-lg">{currentUnit?.name || "الوحدة"}</span>
                ) : (
                  <select value={selectedUnit} onChange={e => { setSelectedUnit(e.target.value); setSelectedSubUnit(""); }} className="h-9 rounded-lg border border-input bg-background px-3 text-sm">
                    <option value="">الوحدات</option>
                    {units.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                  </select>
                )}
                {subUnits.length > 0 && (
                  <select value={selectedSubUnit} onChange={e => setSelectedSubUnit(e.target.value)} className="h-9 rounded-lg border border-input bg-background px-3 text-sm">
                    <option value="">الأجنحة</option>
                    {subUnits.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                )}
              </div>
            )}
          </header>

          <div className="p-8">
            {activeTab === "distribute" && (
              <div className="space-y-6">
                {/* Summary Bar */}
                <div className="grid grid-cols-4 gap-4">
                  <div className="bg-card border border-border rounded-2xl p-5 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                      <Users className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <p className="text-[11px] text-muted-foreground font-medium">إجمالي الجنود</p>
                      <p className="text-2xl font-bold text-foreground leading-tight">{stats.totalSoldiers}</p>
                    </div>
                  </div>
                  <div className="bg-card border border-primary/20 rounded-2xl p-5 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/15 flex items-center justify-center">
                      <CheckCheck className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <p className="text-[11px] text-muted-foreground font-medium">مكتمل التسليم</p>
                      <p className="text-2xl font-bold text-primary leading-tight">{stats.fullyEquipped}</p>
                      <p className="text-[10px] text-muted-foreground">
                        {stats.totalSoldiers > 0 ? Math.round((stats.fullyEquipped / stats.totalSoldiers) * 100) : 0}% من الإجمالي
                      </p>
                    </div>
                  </div>
                  <div className="bg-card border border-border rounded-2xl p-5 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-accent flex items-center justify-center">
                      <Clock className="w-6 h-6 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-[11px] text-muted-foreground font-medium">ناقص تسليم</p>
                      <p className="text-2xl font-bold text-foreground leading-tight">{stats.totalSoldiers - stats.fullyEquipped - stats.noneEquipped}</p>
                    </div>
                  </div>
                  <div className="bg-card border border-destructive/20 rounded-2xl p-5 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-destructive/10 flex items-center justify-center">
                      <AlertCircle className="w-6 h-6 text-destructive" />
                    </div>
                    <div>
                      <p className="text-[11px] text-muted-foreground font-medium">لم يستلم شيء</p>
                      <p className="text-2xl font-bold text-destructive leading-tight">{stats.noneEquipped}</p>
                    </div>
                  </div>
                </div>

                {/* Per-item progress */}
                {stats.itemStats.length > 0 && (
                  <div className="bg-card border border-border rounded-2xl p-5">
                    <h3 className="text-sm font-bold text-foreground mb-4 flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-primary" />نسب التسليم لكل صنف
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                      {stats.itemStats.map(item => (
                        <div key={item.id} className="flex flex-col items-center gap-2 p-3 rounded-xl bg-muted/30 border border-border/50">
                          <CircularProgress percent={item.percent} />
                          <p className="text-xs font-medium text-foreground text-center leading-tight">{item.name}</p>
                          <p className="text-[10px] text-muted-foreground">{item.received}/{item.total}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Search & Filters */}
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative flex-1 min-w-[220px]">
                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="بحث بالاسم أو الرقم العسكري..." className="pr-10" />
                  </div>
                  <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
                    {[
                      { key: "all" as const, label: "الكل" },
                      { key: "complete" as const, label: "مكتمل" },
                      { key: "incomplete" as const, label: "ناقص" },
                      { key: "none" as const, label: "لم يستلم" },
                    ].map(f => (
                      <button key={f.key} onClick={() => setFilterMode(f.key)}
                        className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                          filterMode === f.key ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                        }`}>{f.label}</button>
                    ))}
                  </div>
                  {filterMode === "incomplete" && (
                    <select value={filterItemId} onChange={e => setFilterItemId(e.target.value)} className="h-10 rounded-lg border border-input bg-background px-3 text-sm">
                      <option value="">أي صنف</option>
                      {supplyItems.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
                    </select>
                  )}
                  <div className="flex items-center gap-1.5 mr-auto">
                    <input type="file" ref={fileInputRef} accept=".xlsx,.xls" className="hidden" onChange={handleSuppliesImport} />
                    <Tooltip><TooltipTrigger asChild>
                      <Button variant="outline" size="icon" className="h-9 w-9" onClick={downloadSuppliesTemplate}>
                        <FileSpreadsheet className="w-4 h-4" />
                      </Button>
                    </TooltipTrigger><TooltipContent>تحميل نموذج</TooltipContent></Tooltip>
                    <Tooltip><TooltipTrigger asChild>
                      <Button variant="outline" size="icon" className="h-9 w-9" onClick={() => fileInputRef.current?.click()}>
                        <Upload className="w-4 h-4" />
                      </Button>
                    </TooltipTrigger><TooltipContent>استيراد Excel</TooltipContent></Tooltip>
                    <Tooltip><TooltipTrigger asChild>
                      <Button variant="outline" size="icon" className="h-9 w-9" onClick={exportSuppliesToExcel}>
                        <Download className="w-4 h-4" />
                      </Button>
                    </TooltipTrigger><TooltipContent>تصدير Excel</TooltipContent></Tooltip>
                    <Button variant="default" size="sm" className="gap-1.5" onClick={() => { setShowBulkDialog(true); selectAll(); }}>
                      <Package className="w-4 h-4" />تسليم جماعي
                    </Button>
                  </div>
                </div>

                {/* Soldiers Table */}
                {supplyItems.length === 0 ? (
                  <div className="bg-card border border-border rounded-2xl p-16 text-center">
                    <div className="w-20 h-20 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-4">
                      <Boxes className="w-10 h-10 text-muted-foreground/40" />
                    </div>
                    <p className="text-foreground font-medium mb-1">لا توجد أصناف</p>
                    <p className="text-sm text-muted-foreground">أضف أصناف من تبويب "إعدادات المهمات"</p>
                  </div>
                ) : (
                  <div className="bg-card border border-border rounded-2xl overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-border bg-muted/40">
                            <th className="text-right p-3 font-medium text-muted-foreground w-8">
                              <input type="checkbox" checked={selectedSoldierIds.length === filteredSoldiers.length && filteredSoldiers.length > 0} onChange={e => e.target.checked ? selectAll() : deselectAll()} className="rounded" />
                            </th>
                            <th className="text-right p-3 font-medium text-muted-foreground">الاسم</th>
                            <th className="text-right p-3 font-medium text-muted-foreground">الرقم العسكري</th>
                            {supplyItems.map(item => (
                              <th key={item.id} className="text-center p-3 font-medium text-muted-foreground min-w-[80px]">
                                <span className="text-xs">{item.name}</span>
                              </th>
                            ))}
                            <th className="text-center p-3 font-medium text-muted-foreground min-w-[100px]">الحالة</th>
                            <th className="text-center p-3 font-medium text-muted-foreground w-[60px]">إجراء</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(() => {
                            const totalPages = Math.ceil(filteredSoldiers.length / supPageSize) || 1;
                            const safePage = Math.min(supPage, totalPages);
                            const pagedSoldiers = filteredSoldiers.slice((safePage - 1) * supPageSize, safePage * supPageSize);
                            return pagedSoldiers.map(soldier => {
                              const receivedCount = supplyItems.filter(item => getSoldierDist(soldier.id, item.id)?.distributed).length;
                              const isComplete = receivedCount === supplyItems.length;
                              const percent = supplyItems.length > 0 ? Math.round((receivedCount / supplyItems.length) * 100) : 0;
                              const missing = getMissingItems(soldier.id);
                              return (
                                <tr key={soldier.id} className={`border-b border-border/50 hover:bg-muted/20 transition-colors ${isComplete ? "bg-primary/[0.03]" : ""}`}>
                                  <td className="p-3">
                                    <input type="checkbox" checked={selectedSoldierIds.includes(soldier.id)} onChange={() => toggleSelect(soldier.id)} className="rounded" />
                                  </td>
                                  <td className="p-3 font-medium text-foreground">{soldier.name}</td>
                                  <td className="p-3 text-muted-foreground font-mono text-xs">{soldier.militaryNumber}</td>
                                  {supplyItems.map(item => {
                                    const dist = getSoldierDist(soldier.id, item.id);
                                    const received = dist?.distributed;
                                    return (
                                      <td key={item.id} className="text-center p-3">
                                        <Tooltip>
                                          <TooltipTrigger asChild>
                                            <button onClick={() => toggleDistribution(soldier.id, item.id)}
                                              className={`w-8 h-8 rounded-lg flex items-center justify-center mx-auto transition-all duration-200 ${
                                                received
                                                  ? "bg-primary/15 text-primary hover:bg-primary/25 ring-1 ring-primary/20"
                                                  : "bg-muted text-muted-foreground/50 hover:bg-muted/80 hover:text-muted-foreground"
                                              }`}>
                                              {received ? <Check className="w-4 h-4" /> : <X className="w-3.5 h-3.5" />}
                                            </button>
                                          </TooltipTrigger>
                                          <TooltipContent>
                                            {received
                                              ? `تم التسليم ${dist?.distributedAt ? new Date(dist.distributedAt).toLocaleDateString("ar-EG") : ""}`
                                              : "لم يتم التسليم"
                                            }
                                          </TooltipContent>
                                        </Tooltip>
                                      </td>
                                    );
                                  })}
                                  <td className="text-center p-3">
                                    <Tooltip>
                                      <TooltipTrigger>
                                        {isComplete ? (
                                          <Badge variant="default" className="text-[10px] gap-1">
                                            <CheckCircle2 className="w-3 h-3" />مكتمل
                                          </Badge>
                                        ) : receivedCount > 0 ? (
                                          <Badge variant="secondary" className="text-[10px] gap-1 border border-border">
                                            {receivedCount}/{supplyItems.length}
                                          </Badge>
                                        ) : (
                                          <Badge variant="destructive" className="text-[10px] gap-1">
                                            <XCircle className="w-3 h-3" />لم يستلم
                                          </Badge>
                                        )}
                                      </TooltipTrigger>
                                      {missing.length > 0 && (
                                        <TooltipContent>
                                          <p className="font-bold mb-1">الأصناف الناقصة:</p>
                                          {missing.map(m => <p key={m.id}>• {m.name}</p>)}
                                        </TooltipContent>
                                      )}
                                    </Tooltip>
                                  </td>
                                  <td className="text-center p-3">
                                    {!isComplete && (
                                      <Tooltip>
                                        <TooltipTrigger asChild>
                                          <button onClick={() => distributeAllForSoldier(soldier.id)}
                                            className="w-8 h-8 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 flex items-center justify-center mx-auto transition-all">
                                            <CheckCheck className="w-4 h-4" />
                                          </button>
                                        </TooltipTrigger>
                                        <TooltipContent>تسليم كل الأصناف</TooltipContent>
                                      </Tooltip>
                                    )}
                                  </td>
                                </tr>
                              );
                            });
                          })()}
                          {filteredSoldiers.length === 0 && (
                            <tr><td colSpan={supplyItems.length + 5} className="p-12 text-center text-muted-foreground">
                              <Search className="w-8 h-8 mx-auto mb-2 opacity-30" />
                              لا يوجد جنود مطابقين
                            </td></tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                    <TablePagination
                      currentPage={supPage}
                      totalItems={filteredSoldiers.length}
                      pageSize={supPageSize}
                      onPageChange={setSupPage}
                      onPageSizeChange={setSupPageSize}
                    />
                  </div>
                )}
              </div>
            )}

            {activeTab === "items" && (
              <div className="max-w-xl space-y-6">
                <div className="bg-card border border-border rounded-2xl p-6 space-y-5">
                  <div>
                    <h3 className="font-heading text-lg font-bold text-foreground flex items-center gap-2">
                      <Boxes className="w-5 h-5 text-primary" />أصناف المهمات
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">أضف أو عدل أصناف المهمات اللي بيتم تسليمها للجنود</p>
                  </div>

                  <div className="flex gap-2">
                    <Input value={newItemName} onChange={e => setNewItemName(e.target.value)} placeholder="اسم الصنف الجديد..." onKeyDown={e => e.key === "Enter" && addItem()} className="flex-1" />
                    <Button onClick={addItem} disabled={!newItemName.trim()} className="gap-1.5">
                      <Plus className="w-4 h-4" />إضافة
                    </Button>
                  </div>

                  <div className="space-y-2">
                    {supplyItems.map((item, idx) => (
                      <div key={item.id} className="flex items-center gap-3 p-3 rounded-xl border border-border bg-background hover:border-primary/20 transition-colors group">
                        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                          <span className="text-xs font-bold text-primary">{idx + 1}</span>
                        </div>
                        {editingItem?.id === item.id ? (
                          <div className="flex-1 flex items-center gap-2">
                            <Input value={editName} onChange={e => setEditName(e.target.value)} className="h-8" autoFocus onKeyDown={e => e.key === "Enter" && saveEditItem()} />
                            <Button size="sm" variant="ghost" onClick={saveEditItem}><Check className="w-4 h-4 text-primary" /></Button>
                            <Button size="sm" variant="ghost" onClick={() => setEditingItem(null)}><X className="w-4 h-4" /></Button>
                          </div>
                        ) : (
                          <>
                            <span className="flex-1 font-medium text-foreground">{item.name}</span>
                            <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                              <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => { setEditingItem(item); setEditName(item.name); }}>
                                <Edit2 className="w-3.5 h-3.5" />
                              </Button>
                              <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => confirm({ description: `هل أنت متأكد من حذف "${item.name}"؟`, onConfirm: () => deleteItem(item.id) })}>
                                <Trash2 className="w-3.5 h-3.5 text-destructive" />
                              </Button>
                            </div>
                          </>
                        )}
                      </div>
                    ))}
                    {supplyItems.length === 0 && (
                      <div className="text-center py-12">
                        <Boxes className="w-12 h-12 mx-auto mb-3 text-muted-foreground/30" />
                        <p className="text-muted-foreground">لا توجد أصناف. أضف صنف جديد.</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "password" && (
              <SettingsPanel />
            )}
          </div>
        </main>

        {/* Bulk Distribute Dialog */}
        <Dialog open={showBulkDialog} onOpenChange={setShowBulkDialog}>
          <DialogContent dir="rtl" className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Package className="w-5 h-5 text-primary" />تسليم جماعي
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground mb-1.5 block">اختر الصنف</label>
                <select value={bulkItemId} onChange={e => setBulkItemId(e.target.value)} className="w-full h-10 rounded-xl border border-input bg-background px-3 py-2 text-sm">
                  <option value="">اختر الصنف</option>
                  {supplyItems.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
                </select>
              </div>
              <div className="bg-muted/50 rounded-xl p-3 flex items-center gap-3">
                <Users className="w-5 h-5 text-primary shrink-0" />
                <p className="text-sm text-muted-foreground">سيتم تسليم <strong className="text-foreground">{selectedSoldierIds.length}</strong> جندي</p>
              </div>
              <Button onClick={handleBulkDistribute} disabled={!bulkItemId || selectedSoldierIds.length === 0} className="w-full gap-2">
                <CheckCircle2 className="w-4 h-4" />تأكيد التسليم
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  );
};

export default Supplies;
