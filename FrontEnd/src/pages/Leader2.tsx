import { useState, useMemo, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  LogOut, Users, Shield, Activity, Crosshair, AlertTriangle,
  BarChart3, Heart, Hash, Eye, Building2, MapPin, UserCheck,
  Stethoscope, ShieldAlert, ShieldCheck, ShieldQuestion, Clock,
  ChevronLeft, ChevronRight, Maximize, Minimize, RefreshCw
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useSoldiers, type Soldier } from "@/contexts/SoldiersContext";
import { useUnits } from "@/contexts/UnitsContext";
import { usePhases } from "@/contexts/PhasesContext";
import { useMedical } from "@/contexts/MedicalContext";
import { useFitness } from "@/contexts/FitnessContext";
import { useShooting, getGrade } from "@/contexts/ShootingContext";
import { useSecurity, type SecurityStatus } from "@/contexts/SecurityContext";
import { usePunishments } from "@/contexts/PunishmentsContext";
import { useAttendance } from "@/contexts/AttendanceContext";
import { Badge } from "@/components/ui/badge";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart as RPieChart, Pie, Cell, Legend
} from "recharts";

// ══════════════════════════════════════════════
// TV-OPTIMIZED LEADER DASHBOARD
// High contrast, large fonts, clear borders
// Designed for 1080p/4K TV displays
// ══════════════════════════════════════════════

type TVTab = "dashboard" | "soldiers" | "security" | "medical" | "fitness" | "shooting" | "punishments" | "charts";

const TV_TABS: { id: TVTab; label: string; icon: any }[] = [
  { id: "dashboard", label: "لوحة القيادة", icon: BarChart3 },
  { id: "soldiers", label: "الجنود", icon: Users },
  { id: "security", label: "الأمن", icon: Shield },
  { id: "medical", label: "الطبية", icon: Stethoscope },
  { id: "fitness", label: "اللياقة", icon: Activity },
  { id: "shooting", label: "الرماية", icon: Crosshair },
  { id: "punishments", label: "الجزاءات", icon: AlertTriangle },
  { id: "charts", label: "الرسوم البيانية", icon: BarChart3 },
];

const TV_COLORS = [
  "#22c55e", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6",
  "#06b6d4", "#ec4899", "#14b8a6", "#f97316", "#6366f1",
  "#84cc16", "#e11d48", "#0ea5e9", "#a855f7", "#10b981"
];

const securityLabels: Record<SecurityStatus, { label: string; bg: string; text: string; icon: any }> = {
  "متابع": { label: "متابع", bg: "#dc2626", text: "#ffffff", icon: ShieldAlert },
  "فحص": { label: "فحص", bg: "#f59e0b", text: "#000000", icon: ShieldQuestion },
  "غير متابع": { label: "غير متابع", bg: "#22c55e", text: "#ffffff", icon: ShieldCheck },
};

const Leader2 = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { soldiers } = useSoldiers();
  const { units } = useUnits();
  const { phases, selectedPhaseId, setSelectedPhaseId } = usePhases();
  const { visits, phaseVisits, dismissals, phaseDismissals } = useMedical();
  const { tests: fitnessTests } = useFitness();
  const { tests: shootingTests, types: shootingTypes } = useShooting();
  const { records: securityRecords, getSecurityRecord } = useSecurity();
  const { punishmentRecords } = usePunishments();
  const { attendanceTypes } = useAttendance();

  const [tab, setTab] = useState<TVTab>("dashboard");
  const [autoRotate, setAutoRotate] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 20;

  // Auto-rotate tabs for TV display
  useEffect(() => {
    if (!autoRotate) return;
    const interval = setInterval(() => {
      setTab(prev => {
        const idx = TV_TABS.findIndex(t => t.id === prev);
        return TV_TABS[(idx + 1) % TV_TABS.length].id;
      });
      setPage(1);
    }, 15000);
    return () => clearInterval(interval);
  }, [autoRotate]);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  }, []);

  // Phase filtering
  const selectedPhase = phases.find(p => p.id === selectedPhaseId);
  const activeSoldiers = useMemo(() => {
    if (!selectedPhaseId) return soldiers;
    return soldiers.filter(s => s.phaseId === selectedPhaseId);
  }, [soldiers, selectedPhaseId]);

  const getUnitName = (id?: string) => units.find(u => u.id === id)?.name || "—";
  const getAttName = (id: number | null | undefined) => attendanceTypes.find(t => t.id === String(id))?.name || "";

  // Stats
  const totalSoldiers = activeSoldiers.length;
  const presentCount = activeSoldiers.filter(s => !s.attendanceTypeId || getAttName(s.attendanceTypeId) === "حاضر").length;
  const attendanceRate = totalSoldiers > 0 ? Math.round((presentCount / totalSoldiers) * 100) : 0;

  const secFollowed = activeSoldiers.filter(s => { const r = getSecurityRecord(s.id); return r && r.status === "متابع"; }).length;
  const secCheck = activeSoldiers.filter(s => { const r = getSecurityRecord(s.id); return r && r.status === "فحص"; }).length;
  const secClear = totalSoldiers - secFollowed - secCheck;

  const medicalVisitsCount = visits.filter(v => activeSoldiers.some(s => s.id === v.soldierId)).length;
  const fitnessCount = fitnessTests.filter(t => activeSoldiers.some(s => s.id === t.soldierId)).length;
  const shootingCount = shootingTests.filter(t => activeSoldiers.some(s => s.id === t.soldierId)).length;
  const punishCount = punishmentRecords.filter(p => activeSoldiers.some(s => s.id === p.soldierId)).length;

  // Unit distribution
  const unitDistribution = useMemo(() => {
    const map = new Map<string, number>();
    activeSoldiers.forEach(s => {
      const name = getUnitName(s.unitId);
      map.set(name, (map.get(name) || 0) + 1);
    });
    return Array.from(map.entries()).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
  }, [activeSoldiers, units]);

  // Governorate distribution
  const govDistribution = useMemo(() => {
    const map = new Map<string, number>();
    activeSoldiers.forEach(s => {
      const g = s.governorate || "غير محدد";
      map.set(g, (map.get(g) || 0) + 1);
    });
    return Array.from(map.entries()).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
  }, [activeSoldiers]);

  // Attendance distribution
  const attendanceDistribution = useMemo(() => {
    const map = new Map<string, number>();
    activeSoldiers.forEach(s => {
      const att = getAttName(s.attendanceTypeId) || "موجود";
      map.set(att, (map.get(att) || 0) + 1);
    });
    return Array.from(map.entries()).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
  }, [activeSoldiers]);

  const paginate = <T,>(arr: T[]) => arr.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // ═══ RENDER ═══
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#f0f0f0]" dir="rtl" style={{ fontFamily: "'Cairo', sans-serif" }}>
      {/* ══ TOP BAR ══ */}
      <header className="sticky top-0 z-50 bg-[#111111] border-b-[3px] border-[#333333] px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#d4a520] flex items-center justify-center">
            <BarChart3 className="w-7 h-7 text-[#0a0a0a]" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-wide text-[#d4a520]">شاشة القائد</h1>
            <p className="text-sm text-[#888888]">
              {selectedPhase ? `${selectedPhase.name}` : "كل المراحل"} • {totalSoldiers} جندي
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {(() => {
            const years = [...new Set(phases.map(p => p.year))].sort().reverse();
            const selectedPhase = phases.find(p => p.id === selectedPhaseId);
            const filterYear = selectedPhase?.year || years[0] || "";
            const yearPhases = phases.filter(p => p.year === filterYear);
            return (<>
              <select value={filterYear} onChange={e => { const first = phases.find(p => p.year === e.target.value); if (first) setSelectedPhaseId(first.id); setPage(1); }}
                className="h-11 rounded-xl bg-[#1a1a1a] border-2 border-[#444444] text-[#f0f0f0] px-4 text-base font-bold focus:border-[#d4a520] outline-none">
                {years.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
              <select value={selectedPhaseId || ""} onChange={e => { setSelectedPhaseId(e.target.value || null); setPage(1); }}
                className="h-11 rounded-xl bg-[#1a1a1a] border-2 border-[#444444] text-[#f0f0f0] px-4 text-base font-bold focus:border-[#d4a520] outline-none">
                {yearPhases.map(p => <option key={p.id} value={p.id}>{p.name.replace(` - ${p.year}`, "")} {p.status === "ended" ? "(منتهية)" : ""}</option>)}
              </select>
            </>);
          })()}

          <button
            onClick={() => setAutoRotate(!autoRotate)}
            className={`h-11 px-4 rounded-xl border-2 font-bold text-base flex items-center gap-2 transition-all ${
              autoRotate ? "bg-[#d4a520] text-[#0a0a0a] border-[#d4a520]" : "bg-[#1a1a1a] text-[#888888] border-[#444444] hover:border-[#d4a520]"
            }`}
          >
            <RefreshCw className={`w-5 h-5 ${autoRotate ? "animate-spin" : ""}`} />
            تدوير تلقائي
          </button>

          <button
            onClick={toggleFullscreen}
            className="h-11 px-4 rounded-xl bg-[#1a1a1a] border-2 border-[#444444] text-[#888888] hover:border-[#d4a520] hover:text-[#d4a520] transition-all"
          >
            {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
          </button>

          <button
            onClick={() => { logout(); navigate("/"); }}
            className="h-11 px-5 rounded-xl bg-[#dc2626] text-white font-bold text-base flex items-center gap-2 hover:bg-[#b91c1c] transition-all"
          >
            <LogOut className="w-5 h-5" />
            خروج
          </button>
        </div>
      </header>

      {/* ══ TAB BAR ══ */}
      <nav className="bg-[#111111] border-b-[3px] border-[#333333] px-6 py-2 flex gap-2 overflow-x-auto">
        {TV_TABS.map(t => {
          const Icon = t.icon;
          const isActive = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => { setTab(t.id); setPage(1); }}
              className={`flex items-center gap-3 px-6 py-3 rounded-xl font-bold text-lg whitespace-nowrap transition-all border-2 ${
                isActive
                  ? "bg-[#d4a520] text-[#0a0a0a] border-[#d4a520] shadow-[0_0_20px_rgba(212,165,32,0.3)]"
                  : "bg-[#1a1a1a] text-[#999999] border-[#333333] hover:border-[#d4a520] hover:text-[#d4a520]"
              }`}
            >
              <Icon className="w-6 h-6" />
              {t.label}
            </button>
          );
        })}
      </nav>

      {/* ══ CONTENT ══ */}
      <main className="p-6">
        {/* ═══ DASHBOARD ═══ */}
        {tab === "dashboard" && (
          <div className="space-y-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              <TVCard icon={Users} label="إجمالي الجنود" value={totalSoldiers} color="#3b82f6" />
              <TVCard icon={UserCheck} label="القوة الحاضرة" value={presentCount} sub={`${attendanceRate}%`} color="#22c55e" />
              <TVCard icon={ShieldAlert} label="متابع أمنياً" value={secFollowed} color="#dc2626" />
              <TVCard icon={ShieldQuestion} label="فحص أمني" value={secCheck} color="#f59e0b" />
              <TVCard icon={ShieldCheck} label="غير متابع" value={secClear} color="#22c55e" />
              <TVCard icon={Stethoscope} label="زيارات طبية" value={medicalVisitsCount} color="#06b6d4" />
              <TVCard icon={Activity} label="اختبارات لياقة" value={fitnessCount} color="#8b5cf6" />
              <TVCard icon={Crosshair} label="اختبارات رماية" value={shootingCount} color="#ec4899" />
              <TVCard icon={AlertTriangle} label="جزاءات" value={punishCount} color="#f97316" />
              <TVCard icon={Building2} label="الوحدات" value={units.length} color="#14b8a6" />
            </div>

            {/* Unit distribution + Attendance */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <TVPanel title="توزيع الجنود على الوحدات" icon={Building2}>
                <div className="space-y-3">
                  {unitDistribution.map((u, i) => (
                    <div key={u.name} className="flex items-center gap-4">
                      <span className="text-lg font-bold text-[#cccccc] w-32 truncate">{u.name}</span>
                      <div className="flex-1 bg-[#222222] rounded-full h-8 overflow-hidden border border-[#333333]">
                        <div
                          className="h-full rounded-full flex items-center justify-end px-3"
                          style={{
                            width: `${Math.max((u.count / totalSoldiers) * 100, 8)}%`,
                            backgroundColor: TV_COLORS[i % TV_COLORS.length],
                          }}
                        >
                          <span className="text-sm font-black text-black">{u.count}</span>
                        </div>
                      </div>
                      <span className="text-base font-bold text-[#888888] w-14 text-left">
                        {totalSoldiers > 0 ? Math.round((u.count / totalSoldiers) * 100) : 0}%
                      </span>
                    </div>
                  ))}
                </div>
              </TVPanel>

              <TVPanel title="حالة التمام" icon={UserCheck}>
                <div className="space-y-3">
                  {attendanceDistribution.map((a, i) => {
                    const type = attendanceTypes.find(t => t.name === a.name);
                    const color = type?.color || TV_COLORS[i % TV_COLORS.length];
                    return (
                      <div key={a.name} className="flex items-center gap-4">
                        <span className="text-lg font-bold text-[#cccccc] w-32 truncate">{a.name}</span>
                        <div className="flex-1 bg-[#222222] rounded-full h-8 overflow-hidden border border-[#333333]">
                          <div
                            className="h-full rounded-full flex items-center justify-end px-3"
                            style={{
                              width: `${Math.max((a.count / totalSoldiers) * 100, 8)}%`,
                              backgroundColor: color,
                            }}
                          >
                            <span className="text-sm font-black text-black">{a.count}</span>
                          </div>
                        </div>
                        <span className="text-base font-bold text-[#888888] w-14 text-left">
                          {totalSoldiers > 0 ? Math.round((a.count / totalSoldiers) * 100) : 0}%
                        </span>
                      </div>
                    );
                  })}
                </div>
              </TVPanel>
            </div>
          </div>
        )}

        {/* ═══ SOLDIERS ═══ */}
        {tab === "soldiers" && (
          <div className="space-y-4">
            <TVPanel title={`قائمة الجنود (${activeSoldiers.length})`} icon={Users}>
              <TVTable
                headers={["#", "الاسم", "الرقم العسكري", "الوحدة", "المحافظة", "السلاح", "التمام"]}
                rows={paginate(activeSoldiers).map((s, i) => [
                  String((page - 1) * PAGE_SIZE + i + 1),
                  s.name,
                  s.militaryNumber,
                  getUnitName(s.unitId),
                  s.governorate || "—",
                  s.weapon || "—",
                   getAttName(s.attendanceTypeId) || "موجود",
                ])}
              />
              <TVPagination page={page} total={activeSoldiers.length} pageSize={PAGE_SIZE} onPageChange={setPage} />
            </TVPanel>
          </div>
        )}

        {/* ═══ SECURITY ═══ */}
        {tab === "security" && (
          <div className="space-y-4">
            {/* Security summary cards */}
            <div className="grid grid-cols-3 gap-4">
              {(["متابع", "فحص", "غير متابع"] as SecurityStatus[]).map(status => {
                const cfg = securityLabels[status];
                const count = status === "متابع" ? secFollowed : status === "فحص" ? secCheck : secClear;
                const Icon = cfg.icon;
                return (
                  <div key={status} className="rounded-2xl p-6 border-[3px] flex items-center gap-5" style={{ backgroundColor: `${cfg.bg}15`, borderColor: cfg.bg }}>
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ backgroundColor: cfg.bg }}>
                      <Icon className="w-8 h-8" style={{ color: cfg.text }} />
                    </div>
                    <div>
                      <p className="text-4xl font-black" style={{ color: cfg.bg }}>{count}</p>
                      <p className="text-lg font-bold text-[#999999]">{cfg.label}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Followed soldiers list */}
            <TVPanel title="الجنود المتابعين أمنياً" icon={ShieldAlert}>
              {(() => {
                const followed = activeSoldiers.filter(s => {
                  const r = getSecurityRecord(s.id);
                  return r && r.status === "متابع";
                });
                return (
                  <>
                    <TVTable
                      headers={["#", "الاسم", "الرقم العسكري", "الوحدة", "المحافظة", "الملاحظات"]}
                      rows={paginate(followed).map((s, i) => {
                        const rec = getSecurityRecord(s.id);
                        return [
                          String((page - 1) * PAGE_SIZE + i + 1),
                          s.name,
                          s.militaryNumber,
                          getUnitName(s.unitId),
                          s.governorate || "—",
                          rec?.notes || "—",
                        ];
                      })}
                      highlightColor="#dc262620"
                    />
                    <TVPagination page={page} total={followed.length} pageSize={PAGE_SIZE} onPageChange={setPage} />
                  </>
                );
              })()}
            </TVPanel>
          </div>
        )}

        {/* ═══ MEDICAL ═══ */}
        {tab === "medical" && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <TVCard icon={Stethoscope} label="إجمالي الزيارات" value={medicalVisitsCount} color="#06b6d4" />
              <TVCard icon={AlertTriangle} label="حالات الرفت" value={phaseDismissals.length} color="#dc2626" />
              <TVCard icon={Heart} label="حالات معلقة" value={phaseDismissals.filter(d => !d.result).length} color="#f59e0b" />
            </div>
            <TVPanel title="آخر الزيارات الطبية" icon={Stethoscope}>
              {(() => {
                const sortedVisits = [...visits].filter(v => activeSoldiers.some(s => s.id === v.soldierId)).sort((a, b) => b.date.localeCompare(a.date));
                return (
                  <>
                    <TVTable
                      headers={["#", "الجندي", "العيادة", "التشخيص", "العلاج", "التاريخ"]}
                      rows={paginate(sortedVisits).map((v, i) => {
                        const s = soldiers.find(so => so.id === v.soldierId);
                        return [
                          String((page - 1) * PAGE_SIZE + i + 1),
                          s?.name || "—",
                          v.clinic,
                          v.diagnosis || "—",
                          v.treatment || "—",
                          v.date,
                        ];
                      })}
                    />
                    <TVPagination page={page} total={sortedVisits.length} pageSize={PAGE_SIZE} onPageChange={setPage} />
                  </>
                );
              })()}
            </TVPanel>
          </div>
        )}

        {/* ═══ FITNESS ═══ */}
        {tab === "fitness" && (
          <div className="space-y-4">
            <TVPanel title="نتائج اللياقة البدنية" icon={Activity}>
              {(() => {
                const sorted = [...fitnessTests].filter(t => activeSoldiers.some(s => s.id === t.soldierId)).sort((a, b) => b.date.localeCompare(a.date));
                return (
                  <>
                    <TVTable
                      headers={["#", "الجندي", "الوحدة", "ضغط", "بطن", "عقلة", "جري (ث)", "النسبة", "التاريخ"]}
                      rows={paginate(sorted).map((t, i) => {
                        const s = soldiers.find(so => so.id === t.soldierId);
                        return [
                          String((page - 1) * PAGE_SIZE + i + 1),
                          s?.name || "—",
                          getUnitName(s?.unitId),
                          String(t.pushUps),
                          String(t.sitUps),
                          String(t.pullUps),
                          String(t.runTimeSeconds),
                          t.overallPercent != null ? `${t.overallPercent}%` : "—",
                          t.date,
                        ];
                      })}
                    />
                    <TVPagination page={page} total={sorted.length} pageSize={PAGE_SIZE} onPageChange={setPage} />
                  </>
                );
              })()}
            </TVPanel>
          </div>
        )}

        {/* ═══ SHOOTING ═══ */}
        {tab === "shooting" && (
          <div className="space-y-4">
            <TVPanel title="نتائج الرماية" icon={Crosshair}>
              {(() => {
                const sorted = [...shootingTests].filter(t => activeSoldiers.some(s => s.id === t.soldierId)).sort((a, b) => b.date.localeCompare(a.date));
                return (
                  <>
                    <TVTable
                      headers={["#", "الجندي", "الوحدة", "نوع الرماية", "الدرجة", "التقدير", "التاريخ"]}
                      rows={paginate(sorted).map((t, i) => {
                        const s = soldiers.find(so => so.id === t.soldierId);
                        const type = shootingTypes.find(st => st.id === t.shootingTypeId);
                        const grade = type ? getGrade(t.score, type) : "—";
                        return [
                          String((page - 1) * PAGE_SIZE + i + 1),
                          s?.name || "—",
                          getUnitName(s?.unitId),
                          type?.name || "—",
                          String(t.score),
                          grade,
                          t.date,
                        ];
                      })}
                    />
                    <TVPagination page={page} total={sorted.length} pageSize={PAGE_SIZE} onPageChange={setPage} />
                  </>
                );
              })()}
            </TVPanel>
          </div>
        )}

        {/* ═══ PUNISHMENTS ═══ */}
        {tab === "punishments" && (
          <div className="space-y-4">
            <TVPanel title="سجل الجزاءات" icon={AlertTriangle}>
              {(() => {
                const sorted = [...punishmentRecords].filter(p => activeSoldiers.some(s => s.id === p.soldierId)).sort((a, b) => b.date.localeCompare(a.date));
                return (
                  <>
                    <TVTable
                      headers={["#", "الجندي", "الوحدة", "نوع الجزاء", "السبب", "التاريخ"]}
                      rows={paginate(sorted).map((p, i) => {
                        const s = soldiers.find(so => so.id === p.soldierId);
                        return [
                          String((page - 1) * PAGE_SIZE + i + 1),
                          s?.name || "—",
                          getUnitName(s?.unitId),
                          p.punishmentType || "—",
                          p.reason || "—",
                          p.date,
                        ];
                      })}
                    />
                    <TVPagination page={page} total={sorted.length} pageSize={PAGE_SIZE} onPageChange={setPage} />
                  </>
                );
              })()}
            </TVPanel>
          </div>
        )}

        {/* ═══ CHARTS ═══ */}
        {tab === "charts" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Units bar chart */}
            <TVPanel title="توزيع الوحدات" icon={Building2}>
              <div className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={unitDistribution} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#333333" />
                    <XAxis type="number" stroke="#888888" tick={{ fontSize: 16, fill: "#cccccc" }} />
                    <YAxis dataKey="name" type="category" stroke="#888888" tick={{ fontSize: 14, fill: "#cccccc" }} width={100} />
                    <Tooltip
                      contentStyle={{ backgroundColor: "#1a1a1a", border: "2px solid #444444", borderRadius: "12px", fontSize: 16, color: "#f0f0f0" }}
                    />
                    <Bar dataKey="count" radius={[0, 8, 8, 0]}>
                      {unitDistribution.map((_, i) => <Cell key={i} fill={TV_COLORS[i % TV_COLORS.length]} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </TVPanel>

            {/* Security pie chart */}
            <TVPanel title="الحالة الأمنية" icon={Shield}>
              <div className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <RPieChart>
                    <Pie
                      dataKey="value"
                      data={[
                        { name: "غير متابع", value: secClear },
                        { name: "فحص", value: secCheck },
                        { name: "متابع", value: secFollowed },
                      ]}
                      cx="50%" cy="50%"
                      outerRadius={140}
                      innerRadius={70}
                      strokeWidth={3}
                      stroke="#0a0a0a"
                      label={({ name, value }) => `${name}: ${value}`}
                      labelLine={{ stroke: "#666666" }}
                    >
                      <Cell fill="#22c55e" />
                      <Cell fill="#f59e0b" />
                      <Cell fill="#dc2626" />
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: "#1a1a1a", border: "2px solid #444444", borderRadius: "12px", fontSize: 16, color: "#f0f0f0" }} />
                    <Legend wrapperStyle={{ fontSize: 18, color: "#cccccc" }} />
                  </RPieChart>
                </ResponsiveContainer>
              </div>
            </TVPanel>

            {/* Attendance pie chart */}
            <TVPanel title="حالة التمام" icon={UserCheck}>
              <div className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <RPieChart>
                    <Pie
                      dataKey="count"
                      data={attendanceDistribution}
                      cx="50%" cy="50%"
                      outerRadius={140}
                      innerRadius={70}
                      strokeWidth={3}
                      stroke="#0a0a0a"
                      label={({ name, value }) => `${name}: ${value}`}
                      labelLine={{ stroke: "#666666" }}
                    >
                      {attendanceDistribution.map((_, i) => <Cell key={i} fill={TV_COLORS[i % TV_COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: "#1a1a1a", border: "2px solid #444444", borderRadius: "12px", fontSize: 16, color: "#f0f0f0" }} />
                    <Legend wrapperStyle={{ fontSize: 18, color: "#cccccc" }} />
                  </RPieChart>
                </ResponsiveContainer>
              </div>
            </TVPanel>

            {/* Governorates bar */}
            <TVPanel title="توزيع المحافظات" icon={MapPin}>
              <div className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={govDistribution.slice(0, 15)} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#333333" />
                    <XAxis type="number" stroke="#888888" tick={{ fontSize: 16, fill: "#cccccc" }} />
                    <YAxis dataKey="name" type="category" stroke="#888888" tick={{ fontSize: 14, fill: "#cccccc" }} width={120} />
                    <Tooltip contentStyle={{ backgroundColor: "#1a1a1a", border: "2px solid #444444", borderRadius: "12px", fontSize: 16, color: "#f0f0f0" }} />
                    <Bar dataKey="count" radius={[0, 8, 8, 0]}>
                      {govDistribution.slice(0, 15).map((_, i) => <Cell key={i} fill={TV_COLORS[i % TV_COLORS.length]} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </TVPanel>
          </div>
        )}
      </main>
    </div>
  );
};

// ══════════════════════════════════════════════
// TV-OPTIMIZED COMPONENTS
// ══════════════════════════════════════════════

const TVCard = ({ icon: Icon, label, value, sub, color }: { icon: any; label: string; value: number | string; sub?: string; color: string }) => (
  <div className="rounded-2xl p-5 border-[3px] bg-[#111111] flex items-center gap-4" style={{ borderColor: color }}>
    <div className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0" style={{ backgroundColor: color }}>
      <Icon className="w-7 h-7 text-white" />
    </div>
    <div className="min-w-0">
      <p className="text-3xl font-black leading-none" style={{ color }}>{value}</p>
      <p className="text-base font-bold text-[#999999] mt-1 truncate">{label}</p>
      {sub && <p className="text-sm font-bold text-[#666666]">{sub}</p>}
    </div>
  </div>
);

const TVPanel = ({ title, icon: Icon, children }: { title: string; icon: any; children: React.ReactNode }) => (
  <div className="bg-[#111111] rounded-2xl border-[3px] border-[#333333] overflow-hidden">
    <div className="px-6 py-4 bg-[#1a1a1a] border-b-[3px] border-[#333333] flex items-center gap-3">
      <Icon className="w-6 h-6 text-[#d4a520]" />
      <h3 className="text-xl font-black text-[#f0f0f0]">{title}</h3>
    </div>
    <div className="p-5">{children}</div>
  </div>
);

const TVTable = ({ headers, rows, highlightColor }: { headers: string[]; rows: string[][]; highlightColor?: string }) => (
  <div className="overflow-x-auto">
    <table className="w-full">
      <thead>
        <tr className="bg-[#1a1a1a]">
          {headers.map((h, i) => (
            <th key={i} className="px-5 py-4 text-right text-base font-black text-[#d4a520] border-b-[3px] border-[#333333] whitespace-nowrap">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.length === 0 ? (
          <tr><td colSpan={headers.length} className="px-5 py-12 text-center text-lg text-[#666666] font-bold">لا توجد بيانات</td></tr>
        ) : (
          rows.map((row, ri) => (
            <tr
              key={ri}
              className="hover:bg-[#1a1a1a] transition-colors"
              style={highlightColor ? { backgroundColor: highlightColor } : ri % 2 === 0 ? { backgroundColor: "#0f0f0f" } : {}}
            >
              {row.map((cell, ci) => (
                <td key={ci} className="px-5 py-4 text-base font-bold text-[#dddddd] border-b-2 border-[#222222] whitespace-nowrap">
                  {cell}
                </td>
              ))}
            </tr>
          ))
        )}
      </tbody>
    </table>
  </div>
);

const TVPagination = ({ page, total, pageSize, onPageChange }: { page: number; total: number; pageSize: number; onPageChange: (p: number) => void }) => {
  const totalPages = Math.ceil(total / pageSize);
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-center gap-4 mt-5 pt-5 border-t-2 border-[#222222]">
      <button
        onClick={() => onPageChange(Math.max(1, page - 1))}
        disabled={page === 1}
        className="w-12 h-12 rounded-xl bg-[#1a1a1a] border-2 border-[#444444] flex items-center justify-center text-[#cccccc] disabled:opacity-30 hover:border-[#d4a520] transition-all"
      >
        <ChevronRight className="w-6 h-6" />
      </button>
      <span className="text-lg font-black text-[#cccccc]">
        {page} / {totalPages}
      </span>
      <button
        onClick={() => onPageChange(Math.min(totalPages, page + 1))}
        disabled={page === totalPages}
        className="w-12 h-12 rounded-xl bg-[#1a1a1a] border-2 border-[#444444] flex items-center justify-center text-[#cccccc] disabled:opacity-30 hover:border-[#d4a520] transition-all"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
      <span className="text-base text-[#666666] font-bold">
        ({total} سجل)
      </span>
    </div>
  );
};

export default Leader2;
