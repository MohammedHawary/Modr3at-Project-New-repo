import React, { useMemo, useEffect, useState, useRef } from "react";
import {
  Users, Shield, Activity, Heart, Crosshair, AlertTriangle,
  UserCheck, Layers, TrendingUp, Building2,
  ShieldAlert, Award, Stethoscope, Bed, DoorOpen,
  BookOpen, Swords, Target, Zap, ArrowUpRight, CheckCircle, XCircle, Clock
} from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart as RPieChart, Pie, Cell, Legend
} from "recharts";

// ─── Animated Counter ───
function AnimatedNumber({ value, duration = 1200 }: { value: number; duration?: number }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef<number>(0);
  useEffect(() => {
    const start = ref.current;
    const diff = value - start;
    if (diff === 0) return;
    const startTime = performance.now();
    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(start + diff * eased);
      setDisplay(current);
      if (progress < 1) requestAnimationFrame(animate);
      else ref.current = value;
    };
    requestAnimationFrame(animate);
  }, [value, duration]);
  return <>{display}</>;
}

// ─── Colors ───
const CHART_COLORS = [
  "hsl(var(--primary))", "#22c55e", "#3b82f6", "#f59e0b", "#8b5cf6",
  "#06b6d4", "#ec4899", "#14b8a6", "#f97316", "#6366f1",
  "#84cc16", "#e11d48"
];

// ─── Animate-in wrapper ───
function AnimateIn({ delay = 0, children, className = "" }: { delay?: number; children: React.ReactNode; className?: string }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(t);
  }, [delay]);
  return (
    <div className={`transition-all duration-700 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"} ${className}`}>
      {children}
    </div>
  );
}

// ─── Custom Tooltip ───
function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-popover border border-border rounded-xl p-3 shadow-xl text-sm" dir="rtl">
      <p className="font-bold text-foreground mb-1">{label || payload[0]?.name}</p>
      {payload.map((p: any, i: number) => (
        <p key={i} className="text-muted-foreground">
          <span className="inline-block w-2 h-2 rounded-full ml-1" style={{ backgroundColor: p.color || p.fill }} />
          {p.name}: <span className="font-bold text-foreground">{p.value}</span>
        </p>
      ))}
    </div>
  );
}

// ─── KPI Card ───
function KPICard({ label, value, icon: Icon, color, delay = 0, sub }: {
  label: string; value: number | string; icon: any; color: string; delay?: number; sub?: string;
}) {
  return (
    <AnimateIn delay={delay} className="bg-card border border-border rounded-xl p-3.5 flex items-center gap-3 hover:border-primary/30 transition-colors group">
      <div className={`p-2 rounded-lg ${color} transition-transform duration-300 group-hover:scale-110`}>
        <Icon className="w-4.5 h-4.5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xl font-bold font-heading text-foreground leading-none">
          {typeof value === "number" ? <AnimatedNumber value={value} /> : value}
        </p>
        <p className="text-[11px] text-muted-foreground mt-0.5 truncate">{label}</p>
        {sub && <p className="text-[10px] text-muted-foreground/60 truncate">{sub}</p>}
      </div>
    </AnimateIn>
  );
}

// ─── Section Header ───
function SectionHeader({ title, icon: Icon, delay = 0 }: { title: string; icon: any; delay?: number }) {
  return (
    <AnimateIn delay={delay} className="flex items-center gap-2 pt-2">
      <div className="p-1.5 rounded-lg bg-primary/10"><Icon className="w-4 h-4 text-primary" /></div>
      <h3 className="font-heading text-sm font-bold text-foreground">{title}</h3>
      <div className="flex-1 h-px bg-border" />
    </AnimateIn>
  );
}

interface LeaderDashboardProps {
  filtered: any[];
  soldiers: any[];
  units: any[];
  phases: any[];
  visits: any[];
  dismissals: any[];
  fitnessTests: any[];
  shootingTests: any[];
  shootingTypes: any[];
  securityRecords: any[];
  punishmentRecords: any[];
  litEnrollments: any[];
  litCourses: any[];
  attendanceTypes: any[];
  barracks: any[];
  selectedPhaseId: string;
  filterPhase: string;
  getUnitName: (id: string) => string;
}

export default function LeaderDashboard({
  filtered, soldiers, units, phases, visits, dismissals,
  fitnessTests, shootingTests, shootingTypes, securityRecords,
  punishmentRecords, litEnrollments, litCourses, attendanceTypes,
  barracks, selectedPhaseId, filterPhase, getUnitName
}: LeaderDashboardProps) {

  const getAttName = (id: number | null | undefined) => attendanceTypes.find(t => t.id === String(id))?.name || "";

  const stats = useMemo(() => {
    const filteredIds = new Set(filtered.map(s => s.id));
    const total = filtered.length;
    const present = filtered.filter(s => getAttName(s.attendanceTypeId) === "حاضر").length;
    const transferred = filtered.filter((soldier) => {
      const transferUnitName = typeof soldier.transferUnit === "string"
        ? soldier.transferUnit
        : soldier.transferUnit?.name;
      return Boolean(transferUnitName?.trim());
    }).length;

    // Medical committee (اللجنة العليا = clinic contains "لجنة عليا" or similar)
    const medCommitteeVisits = visits.filter(v => filteredIds.has(v.soldierId) && v.clinic?.includes("لجنة"));
    const medCommitteeCount = medCommitteeVisits.length;
    // Pending committee (no result yet - those with diagnosis that doesn't include لائق/غير لائق)
    const medCommitteePending = medCommitteeVisits.filter(v => !v.diagnosis || (!v.diagnosis.includes("لائق") && !v.diagnosis.includes("غير لائق"))).length;

    // Emergency visits
    const emergencyCount = visits.filter(v => filteredIds.has(v.soldierId) && v.clinic?.includes("طوارئ")).length;

    // Dismissals
    const disCount = dismissals.filter(d => filteredIds.has(d.soldierId)).length;

    // Security
    const secMonitored = securityRecords.filter(r => r.status === "متابع" && filteredIds.has(r.soldierId)).length;

    // Fitness - soldiers who have at least one test
    const fitSoldierIds = new Set(fitnessTests.filter(t => filteredIds.has(t.soldierId)).map(t => t.soldierId));
    const fitTestedCount = fitSoldierIds.size;

    // Shooting - soldiers who have at least one test
    const shootSoldierIds = new Set(shootingTests.filter(t => filteredIds.has(t.soldierId)).map(t => t.soldierId));
    const shootTestedCount = shootSoldierIds.size;

    // Literacy enrollments
    const litCount = litEnrollments.filter(e => filteredIds.has(e.soldierId)).length;

    // Punishments
    const punCount = punishmentRecords.filter(p => filteredIds.has(p.soldierId)).length;

    // Barracks (beds/lockers)
    const totalBeds = barracks.reduce((s, b) => s + (b.capacity || 0), 0);
    const brokenBeds = barracks.reduce((s, b) => s + (b.brokenBeds || 0), 0);
    const workingBeds = totalBeds - brokenBeds;
    const totalLockers = barracks.reduce((s, b) => s + (b.capacity || 0), 0);
    const brokenLockers = barracks.reduce((s, b) => s + (b.brokenLockers || 0), 0);
    const workingLockers = totalLockers - brokenLockers;

    return {
      total, present, transferred, medCommitteeCount, medCommitteePending, emergencyCount,
      disCount, secMonitored, fitTestedCount, shootTestedCount, litCount, punCount,
      totalBeds, brokenBeds, workingBeds, brokenLockers, workingLockers
    };
  }, [filtered, visits, dismissals, securityRecords, fitnessTests, shootingTests, litEnrollments, punishmentRecords, barracks]);

  // Arrival data
  const arrivalData = useMemo(() => {
    const phase = phases.find(p => p.id === (filterPhase || selectedPhaseId));
    if (!phase) return null;
    const arrived = filtered.length;
    const expected = phase.expectedCount || 0;
    const remaining = Math.max(0, expected - arrived);
    const pct = expected ? ((arrived / expected) * 100) : 0;
    return { phase, arrived, expected, remaining, pct };
  }, [phases, filterPhase, selectedPhaseId, filtered]);

  // Attendance breakdown (main + secondary)
  const attendanceBreakdown = useMemo(() => {
    const main: Record<string, number> = {};
    const secondary: Record<string, number> = {};
    filtered.forEach(s => {
      const att = getAttName(s.attendanceTypeId) || "بدون تمام";
      main[att] = (main[att] || 0) + 1;
      if (s.secondaryAttendance?.trim()) {
        secondary[s.secondaryAttendance] = (secondary[s.secondaryAttendance] || 0) + 1;
      }
    });
    return {
      main: Object.entries(main).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value),
      secondary: Object.entries(secondary).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value),
    };
  }, [filtered]);

  // Units distribution bar chart
  const unitsBar = useMemo(() => {
    return units.map(u => ({
      name: u.name,
      count: filtered.filter(s => s.unitId === u.id).length
    })).filter(d => d.count > 0).sort((a, b) => b.count - a.count);
  }, [filtered, units]);

  const CHART_H = "h-[200px]";

  return (
    <div className="space-y-4 pb-8" dir="rtl">

      {/* ═══ Section 1: Arrival & Strength ═══ */}
      <SectionHeader title="الوصول والقوة" icon={TrendingUp} delay={0} />
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {arrivalData && (
          <>
            <KPICard label="مقرر الوصول" value={arrivalData.expected} icon={Users} color="bg-muted text-muted-foreground" delay={50} />
            <KPICard label="وصل فعلاً" value={arrivalData.arrived} icon={UserCheck} color="bg-primary/15 text-primary" delay={100}
              sub={arrivalData.expected ? `${arrivalData.pct.toFixed(0)}% من المقرر` : undefined} />
          </>
        )}
        <KPICard label="القوة الحاضرة" value={stats.present} icon={CheckCircle} color="bg-emerald-500/15 text-emerald-600" delay={150}
          sub={stats.total ? `${((stats.present / stats.total) * 100).toFixed(0)}% من الإجمالي` : undefined} />
        <KPICard label="المرحلين" value={stats.transferred} icon={TrendingUp} color="bg-orange-500/15 text-orange-600" delay={200} />
      </div>

      {/* Arrival progress bar */}
      {arrivalData && arrivalData.expected > 0 && (
        <AnimateIn delay={220} className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-muted-foreground">نسبة الوصول — {arrivalData.phase.name} {arrivalData.phase.year}</span>
            <Badge variant="outline" className="text-xs">{arrivalData.pct.toFixed(0)}%</Badge>
          </div>
          <Progress value={Math.min(arrivalData.pct, 100)} className="h-2.5" />
          <div className="flex justify-between mt-1.5 text-[10px] text-muted-foreground">
            <span>متبقي: {arrivalData.remaining}</span>
            <span>المقرر: {arrivalData.expected}</span>
          </div>
        </AnimateIn>
      )}

      {/* ═══ Section 2: Attendance (Main + Secondary side-by-side) ═══ */}
      <SectionHeader title="التمامات" icon={UserCheck} delay={250} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:divide-x lg:divide-x-reverse lg:divide-border">
        {/* Main Attendance */}
        <div className="lg:pl-4 space-y-2.5">
          <AnimateIn delay={260} className="flex items-center gap-2">
            <span className="text-xs font-bold text-foreground">التمامات الرئيسية</span>
            <Badge variant="outline" className="text-[10px] h-4 px-1.5">{attendanceBreakdown.main.length}</Badge>
            <div className="flex-1 h-px bg-border" />
          </AnimateIn>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {attendanceBreakdown.main.map((att, i) => (
              <AnimateIn key={att.name} delay={280 + i * 40} className="bg-card border border-border rounded-xl p-3 flex items-center gap-2.5 hover:border-primary/30 transition-colors">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: `${CHART_COLORS[i % CHART_COLORS.length]}15` }}>
                  <span className="text-xs font-bold font-heading" style={{ color: CHART_COLORS[i % CHART_COLORS.length] }}>
                    {filtered.length ? ((att.value / filtered.length) * 100).toFixed(0) : 0}%
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="text-base font-bold text-foreground leading-none"><AnimatedNumber value={att.value} /></p>
                  <p className="text-[10px] text-muted-foreground mt-0.5 truncate">{att.name}</p>
                </div>
              </AnimateIn>
            ))}
          </div>
        </div>

        {/* Secondary Attendance */}
        <div className="lg:pr-4 space-y-2.5">
          <AnimateIn delay={300} className="flex items-center gap-2">
            <span className="text-xs font-bold text-foreground">التمامات الفرعية</span>
            <Badge variant="outline" className="text-[10px] h-4 px-1.5 border-dashed">{attendanceBreakdown.secondary.length}</Badge>
            <div className="flex-1 h-px bg-border border-dashed" />
          </AnimateIn>
          {attendanceBreakdown.secondary.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {attendanceBreakdown.secondary.map((att, i) => (
                <AnimateIn key={att.name} delay={320 + i * 40} className="bg-card border border-dashed border-border rounded-xl p-3 flex items-center gap-2.5 hover:border-primary/30 transition-colors">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: `${CHART_COLORS[(i + 3) % CHART_COLORS.length]}15` }}>
                    <span className="text-xs font-bold font-heading" style={{ color: CHART_COLORS[(i + 3) % CHART_COLORS.length] }}>
                      {filtered.length ? ((att.value / filtered.length) * 100).toFixed(0) : 0}%
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-base font-bold text-foreground leading-none"><AnimatedNumber value={att.value} /></p>
                    <p className="text-[10px] text-muted-foreground mt-0.5 truncate">{att.name}</p>
                  </div>
                </AnimateIn>
              ))}
            </div>
          ) : (
            <div className="bg-muted/20 border border-dashed border-border rounded-xl p-6 text-center">
              <p className="text-xs text-muted-foreground">لا توجد تمامات فرعية مسجلة</p>
            </div>
          )}
        </div>
      </div>

      {/* ═══ Section 3: Medical & Dismissals ═══ */}
      <SectionHeader title="الطبية والرفت" icon={Stethoscope} delay={450} />
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        <KPICard label="اللجنة العليا" value={stats.medCommitteeCount} icon={Stethoscope} color="bg-red-500/15 text-red-600" delay={480} />
        <KPICard label="الطوارئ" value={stats.emergencyCount} icon={Zap} color="bg-amber-500/15 text-amber-600" delay={510} />
        <KPICard label="الرفت" value={stats.disCount} icon={XCircle} color="bg-destructive/15 text-destructive" delay={540} />
        <KPICard label="لجنة عليا بدون نتيجة" value={stats.medCommitteePending} icon={Clock} color="bg-yellow-500/15 text-yellow-600" delay={570}
          sub="في انتظار القرار" />
        <KPICard label="المواقف الأمنية" value={stats.secMonitored} icon={ShieldAlert} color="bg-destructive/15 text-destructive" delay={600} />
      </div>

      {/* ═══ Section 4: Housing (Beds & Lockers) ═══ */}
      <SectionHeader title="السراير والدواليب" icon={Bed} delay={630} />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <KPICard label="سراير صالحة" value={stats.workingBeds} icon={Bed} color="bg-emerald-500/15 text-emerald-600" delay={650} />
        <KPICard label="سراير معطلة" value={stats.brokenBeds} icon={XCircle} color="bg-destructive/15 text-destructive" delay={670} />
        <KPICard label="دواليب صالحة" value={stats.workingLockers} icon={DoorOpen} color="bg-emerald-500/15 text-emerald-600" delay={690} />
        <KPICard label="دواليب معطلة" value={stats.brokenLockers} icon={XCircle} color="bg-destructive/15 text-destructive" delay={710} />
      </div>

      {/* ═══ Section 5: Unit Distribution ═══ */}
      <SectionHeader title="توزيع الوحدات" icon={Building2} delay={730} />
      {unitsBar.length > 0 && (
        <AnimateIn delay={750} className="bg-card border border-border rounded-xl overflow-hidden">
          <div className={CHART_H}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={unitsBar} layout="vertical" margin={{ right: 60, left: 5, top: 10, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
                <XAxis type="number" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
                <YAxis type="category" dataKey="name" tick={{ fill: "hsl(var(--foreground))", fontSize: 11 }} width={80} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" name="العدد" radius={[0, 6, 6, 0]} animationDuration={1200}>
                  {unitsBar.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </AnimateIn>
      )}

      {/* ═══ Section 6: Activity Counts ═══ */}
      <SectionHeader title="النشاطات والسجلات" icon={Activity} delay={780} />
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        <KPICard label="اختبر لياقة" value={stats.fitTestedCount} icon={Activity} color="bg-green-500/15 text-green-600" delay={800}
          sub={`${stats.total ? ((stats.fitTestedCount / stats.total) * 100).toFixed(0) : 0}% من الإجمالي`} />
        <KPICard label="اختبر رماية" value={stats.shootTestedCount} icon={Target} color="bg-sky-500/15 text-sky-600" delay={830}
          sub={`${stats.total ? ((stats.shootTestedCount / stats.total) * 100).toFixed(0) : 0}% من الإجمالي`} />
        <KPICard label="مسجل محو أمية" value={stats.litCount} icon={BookOpen} color="bg-purple-500/15 text-purple-600" delay={860} />
        <KPICard label="حصل على جزاء" value={stats.punCount} icon={AlertTriangle} color="bg-amber-500/15 text-amber-600" delay={890} />
        <KPICard label="المواقف الأمنية" value={stats.secMonitored} icon={Shield} color="bg-red-500/15 text-red-600" delay={920} />
      </div>

      {/* ═══ Section 7: Attendance Pie Chart ═══ */}
      {attendanceBreakdown.main.length > 0 && (
        <>
          <SectionHeader title="رسم بياني — التمامات" icon={Layers} delay={950} />
          <AnimateIn delay={970} className="bg-card border border-border rounded-xl overflow-hidden p-4">
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <RPieChart>
                  <Pie data={attendanceBreakdown.main} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={95} innerRadius={50} paddingAngle={3} strokeWidth={0}>
                    {attendanceBreakdown.main.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ direction: "rtl", fontSize: 11 }} formatter={(v: string) => <span className="text-xs text-foreground">{v}</span>} />
                </RPieChart>
              </ResponsiveContainer>
            </div>
          </AnimateIn>
        </>
      )}
    </div>
  );
}
