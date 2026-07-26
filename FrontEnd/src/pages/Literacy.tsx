import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useSoldiers } from "@/contexts/SoldiersContext";
import { useUnits } from "@/contexts/UnitsContext";
import { usePhases } from "@/contexts/PhasesContext";
import { useLiteracy, READING_LEVELS, WRITING_LEVELS, READING_WRITING_LEVELS, LEARNING_STEPS } from "@/contexts/LiteracyContext";
import { useToast } from "@/hooks/use-toast";
import { useConfirm } from "@/components/ConfirmDialog";
import SettingsPanel from "@/components/SettingsPanel";
import TablePagination from "@/components/TablePagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart as RPieChart, Pie, Cell, Legend
} from "recharts";
import {
  LogOut, Home, Search, Users, Plus, Trash2, Settings, BookOpen, TrendingUp,
  BarChart3, Eye, GraduationCap
} from "lucide-react";

const selectClass = "h-10 rounded-xl border border-input bg-background px-3 py-2 text-sm";
const COLORS = ["hsl(var(--primary))", "#22c55e", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4", "#ec4899"];

const Literacy = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { soldiers } = useSoldiers();
  const { units } = useUnits();
  const { phases, selectedPhaseId, setSelectedPhaseId } = usePhases();
  const {
    courses, enrollments, progress,
    addCourse, deleteCourse,
    enrollSoldier, unenrollSoldier, updateEnrollmentLevels,
    addProgress, deleteProgress,
  } = useLiteracy();
  const { toast } = useToast();
  const confirm = useConfirm();

  const [activeTab, setActiveTab] = useState<"soldiers" | "stats" | "settings">("soldiers");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterUnit, setFilterUnit] = useState("");
  const [filterCourse, setFilterCourse] = useState("");
  const [filterLevel, setFilterLevel] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Enroll dialog
  const [showEnrollDialog, setShowEnrollDialog] = useState(false);
  const [enrollSoldierId, setEnrollSoldierId] = useState("");
  const [enrollCourseId, setEnrollCourseId] = useState("");
  const [enrollSearch, setEnrollSearch] = useState("");
  const [enrollReadingLevel, setEnrollReadingLevel] = useState("");
  const [enrollWritingLevel, setEnrollWritingLevel] = useState("");
  const [enrollReadingWritingLevel, setEnrollReadingWritingLevel] = useState("");

  // Progress dialog
  const [showProgressDialog, setShowProgressDialog] = useState(false);
  const [progressSoldierId, setProgressSoldierId] = useState<string | null>(null);
  const [progressEnrollmentId, setProgressEnrollmentId] = useState("");
  const [progressDate, setProgressDate] = useState(new Date().toISOString().split("T")[0]);
  const [progressStep, setProgressStep] = useState("");
  const [progressNotes, setProgressNotes] = useState("");

  // Detail dialog
  const [detailSoldierId, setDetailSoldierId] = useState<string | null>(null);

  // Settings
  const [newCourseName, setNewCourseName] = useState("");
  const [newCourseDesc, setNewCourseDesc] = useState("");

  const getUnitName = (id: string) => units.find(u => u.id === id)?.name || "—";

  // Only show enrolled soldiers
  const enrolledSoldierIds = useMemo(() => new Set(enrollments.map(e => e.soldierId)), [enrollments]);

  const filteredSoldiers = useMemo(() => {
    return soldiers.filter(s => {
      if (!enrolledSoldierIds.has(s.id)) return false;
      if (selectedPhaseId && s.phaseId !== selectedPhaseId) return false;
      if (searchQuery && !s.name.includes(searchQuery) && !s.militaryNumber.includes(searchQuery)) return false;
      if (filterUnit && s.unitId !== filterUnit) return false;
      if (filterCourse) {
        const hasEnrollment = enrollments.some(e => e.soldierId === s.id && e.courseId === filterCourse);
        if (!hasEnrollment) return false;
      }
      if (filterLevel) {
        const soldierEnrollments = enrollments.filter(e => e.soldierId === s.id);
        const matchLevel = soldierEnrollments.some(e =>
          e.readingLevel === filterLevel || e.writingLevel === filterLevel || e.readingWritingLevel === filterLevel
        );
        if (!matchLevel) return false;
      }
      return true;
    });
  }, [soldiers, searchQuery, filterUnit, filterCourse, filterLevel, selectedPhaseId, enrollments, enrolledSoldierIds]);

  const totalPages = Math.ceil(filteredSoldiers.length / pageSize);
  const pagedSoldiers = filteredSoldiers.slice((page - 1) * pageSize, page * pageSize);

  const getSoldierStepsCount = (soldierId: string) => {
    const soldierEnrollments = enrollments.filter(e => e.soldierId === soldierId);
    const enrollmentIds = new Set(soldierEnrollments.map(e => e.id));
    return progress.filter(p => enrollmentIds.has(p.enrollmentId)).length;
  };

  const getSoldierLevel = (soldierId: string): string => {
    const soldierEnrollments = enrollments.filter(e => e.soldierId === soldierId);
    if (soldierEnrollments.length === 0) return "—";
    const e = soldierEnrollments[0];
    if (e.readingWritingLevel) return e.readingWritingLevel;
    if (e.readingLevel) return e.readingLevel;
    if (e.writingLevel) return e.writingLevel;
    return "—";
  };

  const handleEnroll = async () => {
    if (!enrollSoldierId || !enrollCourseId) return;
    const already = enrollments.some(e => e.soldierId === enrollSoldierId && e.courseId === enrollCourseId);
    if (already) {
      toast({ title: "خطأ", description: "الجندي مسجل بالفعل في هذه الدورة", variant: "destructive" });
      return;
    }
    try {
      await enrollSoldier(enrollSoldierId, enrollCourseId);
      // Set initial levels
      const newEnrollment = enrollments.find(e => e.soldierId === enrollSoldierId && e.courseId === enrollCourseId);
      // We need to reload and then update - do it after enrollSoldier reloads
      const { data } = await supabase.from("literacy_enrollments").select("id").eq("soldier_id", enrollSoldierId).eq("course_id", enrollCourseId).order("enrolled_at", { ascending: false }).limit(1);
      if (data && data[0]) {
        await updateEnrollmentLevels(data[0].id, {
          readingLevel: enrollReadingLevel,
          writingLevel: enrollWritingLevel,
          readingWritingLevel: enrollReadingWritingLevel,
        });
      }
      toast({ title: "تم تسجيل الجندي في الدورة" });
      setShowEnrollDialog(false);
      setEnrollSoldierId("");
      setEnrollCourseId("");
      setEnrollSearch("");
      setEnrollReadingLevel("");
      setEnrollWritingLevel("");
      setEnrollReadingWritingLevel("");
    } catch {
      toast({ title: "خطأ", variant: "destructive" });
    }
  };

  const handleAddProgress = async () => {
    if (!progressEnrollmentId || !progressStep) return;
    await addProgress(progressEnrollmentId, progressDate, progressStep, progressNotes);
    toast({ title: "تم إضافة خطوة التقدم" });
    setShowProgressDialog(false);
    setProgressStep("");
    setProgressNotes("");
  };

  const handleAddCourse = async () => {
    if (!newCourseName.trim()) return;
    await addCourse(newCourseName.trim(), newCourseDesc.trim());
    toast({ title: "تم إضافة الدورة" });
    setNewCourseName("");
    setNewCourseDesc("");
  };

  const handleDeleteCourse = (id: string) => {
    confirm({
      description: "هل أنت متأكد من حذف هذه الدورة وكل بياناتها؟",
      onConfirm: async () => {
        await deleteCourse(id);
        toast({ title: "تم حذف الدورة" });
      },
    });
  };

  const handleLogout = () => { logout(); navigate("/"); };

  // Stats
  const totalEnrolled = enrolledSoldierIds.size;
  const totalSoldiersInPhase = soldiers.filter(s => !selectedPhaseId || s.phaseId === selectedPhaseId).length;
  const literacyRate = totalSoldiersInPhase > 0 ? Math.round((totalEnrolled / totalSoldiersInPhase) * 100) : 0;

  const statsByUnit = useMemo(() => {
    const map: Record<string, { total: number; enrolled: number }> = {};
    soldiers.filter(s => !selectedPhaseId || s.phaseId === selectedPhaseId).forEach(s => {
      const uName = getUnitName(s.unitId);
      if (!map[uName]) map[uName] = { total: 0, enrolled: 0 };
      map[uName].total++;
      if (enrolledSoldierIds.has(s.id)) map[uName].enrolled++;
    });
    return Object.entries(map).map(([name, v]) => ({ name, total: v.total, enrolled: v.enrolled, rate: v.total > 0 ? Math.round((v.enrolled / v.total) * 100) : 0 }));
  }, [soldiers, enrollments, selectedPhaseId, units]);

  const statsByCourse = useMemo(() => {
    return courses.map(c => {
      const courseEnrollments = enrollments.filter(e => e.courseId === c.id);
      return { name: c.name, count: courseEnrollments.length };
    });
  }, [courses, enrollments]);

  const getProgressChartData = (soldierId: string) => {
    const soldierEnrollments = enrollments.filter(e => e.soldierId === soldierId);
    const enrollmentIds = new Set(soldierEnrollments.map(e => e.id));
    const soldierProgress = progress
      .filter(p => enrollmentIds.has(p.enrollmentId))
      .sort((a, b) => a.date.localeCompare(b.date));
    const stepIndexMap: Record<string, number> = {};
    LEARNING_STEPS.forEach((s, i) => { stepIndexMap[s] = i + 1; });
    return soldierProgress.map((p) => {
      const enrollment = soldierEnrollments.find(e => e.id === p.enrollmentId);
      const course = courses.find(c => c.id === enrollment?.courseId);
      return { date: p.date, step: p.step, course: course?.name || "", index: stepIndexMap[p.step] || 0 };
    });
  };

  // Soldiers available for enrollment (search all soldiers)
  const enrollableSoldiers = useMemo(() => {
    return soldiers.filter(s => {
      if (selectedPhaseId && s.phaseId !== selectedPhaseId) return false;
      if (enrollSearch && !s.name.includes(enrollSearch) && !s.militaryNumber.includes(enrollSearch)) return false;
      return true;
    });
  }, [soldiers, selectedPhaseId, enrollSearch]);

  const years = [...new Set(phases.map(p => p.year))].sort().reverse();
  const [selectedYear, setSelectedYear] = useState("");
  const filteredPhases = selectedYear ? phases.filter(p => p.year === selectedYear) : phases;

  const allLevels = [
    ...READING_LEVELS, ...WRITING_LEVELS, ...READING_WRITING_LEVELS
  ];

  return (
    <div className="min-h-screen bg-background flex" dir="rtl">
      {/* Sidebar */}
      <aside className="w-64 bg-card border-l border-border flex flex-col shrink-0 sticky top-0 h-screen">
        <div className="p-6 border-b border-border">
          <div className="flex items-center gap-3">
            <GraduationCap className="w-8 h-8 text-primary" />
            <div>
              <h1 className="font-heading text-lg font-bold text-foreground">محو الأمية</h1>
              <p className="text-xs text-muted-foreground">إدارة دورات محو الأمية</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {[
            { id: "soldiers" as const, label: "الجنود", icon: Users },
            { id: "stats" as const, label: "الإحصائيات", icon: BarChart3 },
            { id: "settings" as const, label: "الإعدادات", icon: Settings },
          ].map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all ${
                activeTab === item.id
                  ? "bg-primary/10 text-primary font-bold border border-primary/20"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              <item.icon className="w-5 h-5 shrink-0" />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-3 border-t border-border space-y-1">
          <button onClick={() => navigate("/")} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-muted-foreground hover:bg-accent hover:text-foreground transition-all">
            <Home className="w-5 h-5" /><span>الصفحة الرئيسية</span>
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
            {activeTab === "soldiers" ? <><Users className="w-5 h-5 text-primary" /> الجنود والدورات</> :
             activeTab === "settings" ? <><Settings className="w-5 h-5 text-primary" /> الإعدادات</> :
             <><BarChart3 className="w-5 h-5 text-primary" /> الإحصائيات</>}
          </h2>
          <div className="flex items-center gap-2">
            <select className={selectClass} value={selectedYear} onChange={e => { setSelectedYear(e.target.value); setSelectedPhaseId(""); }}>
              <option value="">كل السنوات</option>
              {years.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
            <select className={selectClass} value={selectedPhaseId || ""} onChange={e => setSelectedPhaseId(e.target.value || null)}>
              <option value="">كل الدفعات</option>
              {filteredPhases.map(p => <option key={p.id} value={p.id}>{p.name} {p.year}</option>)}
            </select>
          </div>
        </header>

        <div className="p-6 space-y-4 overflow-y-auto">
          {/* ═══ SOLDIERS TAB ═══ */}
          {activeTab === "soldiers" && (
            <>
              <div className="flex flex-wrap gap-3 items-center">
                <div className="relative flex-1 min-w-[200px] max-w-sm">
                  <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input placeholder="بحث بالاسم أو الرقم العسكري..." value={searchQuery} onChange={e => { setSearchQuery(e.target.value); setPage(1); }} className="pr-9" />
                </div>
                <select className={selectClass} value={filterUnit} onChange={e => { setFilterUnit(e.target.value); setPage(1); }}>
                  <option value="">الوحدات</option>
                  {units.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
                <select className={selectClass} value={filterCourse} onChange={e => { setFilterCourse(e.target.value); setPage(1); }}>
                  <option value="">الدورات</option>
                  {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <select className={selectClass} value={filterLevel} onChange={e => { setFilterLevel(e.target.value); setPage(1); }}>
                  <option value="">المستويات</option>
                  {allLevels.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
                <Button onClick={() => setShowEnrollDialog(true)} className="gap-1.5"><Plus className="w-4 h-4" />تسجيل في دورة</Button>
              </div>

              <div className="bg-card border border-border rounded-2xl overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12 text-right">#</TableHead>
                      <TableHead className="text-right">الاسم</TableHead>
                      <TableHead className="text-right">الرقم العسكري</TableHead>
                      <TableHead className="text-right">الوحدة</TableHead>
                      <TableHead className="text-right">الدورات</TableHead>
                      <TableHead className="text-right">المستوى</TableHead>
                      <TableHead className="text-right">خطوات التقدم</TableHead>
                      <TableHead className="w-24 text-right">إجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pagedSoldiers.length === 0 ? (
                      <TableRow><TableCell colSpan={8} className="text-center py-8 text-muted-foreground">لا توجد بيانات</TableCell></TableRow>
                    ) : pagedSoldiers.map((s, idx) => {
                      const soldierEnrollments = enrollments.filter(e => e.soldierId === s.id);
                      const stepsCount = getSoldierStepsCount(s.id);
                      const level = getSoldierLevel(s.id);
                      return (
                        <TableRow key={s.id}>
                          <TableCell className="text-right text-xs text-muted-foreground font-mono">{(page - 1) * pageSize + idx + 1}</TableCell>
                          <TableCell className="text-right font-medium">{s.name}</TableCell>
                          <TableCell className="text-right font-mono text-xs">{s.militaryNumber}</TableCell>
                          <TableCell className="text-right">{getUnitName(s.unitId)}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex flex-wrap gap-1">
                              {soldierEnrollments.map(e => {
                                const course = courses.find(c => c.id === e.courseId);
                                return <Badge key={e.id} variant="secondary" className="text-xs">{course?.name || "—"}</Badge>;
                              })}
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <span className={`text-xs ${level.includes("لا يجيد") ? "text-destructive" : level === "—" ? "text-muted-foreground" : "text-emerald-600"}`}>
                              {level}
                            </span>
                          </TableCell>
                          <TableCell className="text-right">
                            <span className="text-xs font-mono">{stepsCount} خطوة</span>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex gap-1">
                              <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setDetailSoldierId(s.id)} title="عرض التفاصيل"><Eye className="w-3.5 h-3.5" /></Button>
                              {soldierEnrollments.length > 0 && (
                                <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => {
                                  setProgressSoldierId(s.id);
                                  setProgressEnrollmentId(soldierEnrollments[0].id);
                                  setShowProgressDialog(true);
                                }} title="إضافة تقدم"><TrendingUp className="w-3.5 h-3.5" /></Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
              <TablePagination currentPage={page} pageSize={pageSize} onPageChange={setPage} onPageSizeChange={s => { setPageSize(s); setPage(1); }} totalItems={filteredSoldiers.length} />
            </>
          )}

          {/* ═══ STATS TAB ═══ */}
          {activeTab === "stats" && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card><CardContent className="p-4 text-center"><p className="text-3xl font-bold text-primary">{totalEnrolled}</p><p className="text-sm text-muted-foreground">ملتحقين بدورات</p></CardContent></Card>
                <Card><CardContent className="p-4 text-center"><p className="text-3xl font-bold text-foreground">{totalSoldiersInPhase}</p><p className="text-sm text-muted-foreground">إجمالي الجنود</p></CardContent></Card>
                <Card><CardContent className="p-4 text-center"><p className="text-3xl font-bold text-amber-500">{literacyRate}%</p><p className="text-sm text-muted-foreground">نسبة الالتحاق</p></CardContent></Card>
                <Card><CardContent className="p-4 text-center"><p className="text-3xl font-bold text-emerald-500">{courses.length}</p><p className="text-sm text-muted-foreground">عدد الدورات</p></CardContent></Card>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="bg-card border border-border rounded-2xl overflow-hidden">
                  <div className="px-5 py-3 border-b border-border"><h3 className="font-bold text-sm text-foreground">الالتحاق حسب الوحدة</h3></div>
                  <div className="p-4 h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={statsByUnit} layout="vertical" margin={{ right: 10 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                        <XAxis type="number" domain={[0, 100]} />
                        <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 11 }} />
                        <Tooltip formatter={(v: number) => `${v}%`} />
                        <Bar dataKey="rate" fill="hsl(var(--primary))" radius={[0, 6, 6, 0]} name="نسبة الالتحاق %" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-card border border-border rounded-2xl overflow-hidden">
                  <div className="px-5 py-3 border-b border-border"><h3 className="font-bold text-sm text-foreground">الدورات - عدد الملتحقين</h3></div>
                  <div className="p-4 h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={statsByCourse}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                        <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="count" fill="hsl(var(--primary))" name="عدد الملتحقين" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-card border border-border rounded-2xl overflow-hidden">
                  <div className="px-5 py-3 border-b border-border"><h3 className="font-bold text-sm text-foreground">توزيع الالتحاق</h3></div>
                  <div className="p-4 h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <RPieChart>
                        <Pie data={[
                          { name: "ملتحقين", value: totalEnrolled },
                          { name: "غير ملتحقين", value: Math.max(0, totalSoldiersInPhase - totalEnrolled) },
                        ]} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} innerRadius={50}
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                          <Cell fill="hsl(var(--primary))" />
                          <Cell fill="hsl(var(--muted))" />
                        </Pie>
                        <Tooltip /><Legend />
                      </RPieChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-card border border-border rounded-2xl overflow-hidden">
                  <div className="px-5 py-3 border-b border-border"><h3 className="font-bold text-sm text-foreground">أعداد الوحدات</h3></div>
                  <div className="p-4">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="text-right">الوحدة</TableHead>
                          <TableHead className="text-right">الإجمالي</TableHead>
                          <TableHead className="text-right">ملتحقين</TableHead>
                          <TableHead className="text-right">النسبة</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {statsByUnit.map(u => (
                          <TableRow key={u.name}>
                            <TableCell className="font-medium text-right">{u.name}</TableCell>
                            <TableCell className="text-right">{u.total}</TableCell>
                            <TableCell className="text-right">{u.enrolled}</TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center gap-2">
                                <Progress value={u.rate} className="w-16 h-2" />
                                <span className="text-xs">{u.rate}%</span>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ═══ SETTINGS TAB ═══ */}
          {activeTab === "settings" && (
            <div className="space-y-6">
              <Card>
                <CardHeader><CardTitle className="flex items-center gap-2"><BookOpen className="w-5 h-5" />إدارة الدورات</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex gap-3">
                    <Input placeholder="اسم الدورة" value={newCourseName} onChange={e => setNewCourseName(e.target.value)} className="flex-1" />
                    <Input placeholder="وصف (اختياري)" value={newCourseDesc} onChange={e => setNewCourseDesc(e.target.value)} className="flex-1" />
                    <Button onClick={handleAddCourse} className="gap-1"><Plus className="w-4 h-4" />إضافة</Button>
                  </div>
                  <div className="space-y-2">
                    {courses.map(c => (
                      <div key={c.id} className="flex items-center justify-between bg-muted/50 rounded-lg px-4 py-2">
                        <div>
                          <span className="font-medium">{c.name}</span>
                          {c.description && <span className="text-xs text-muted-foreground mr-2">— {c.description}</span>}
                        </div>
                        <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive" onClick={() => handleDeleteCourse(c.id)}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    ))}
                    {courses.length === 0 && <p className="text-center text-muted-foreground text-sm py-4">لا توجد دورات بعد</p>}
                  </div>
                </CardContent>
              </Card>

              <SettingsPanel />
            </div>
          )}
        </div>
      </main>

      {/* ═══ ENROLL DIALOG ═══ */}
      <Dialog open={showEnrollDialog} onOpenChange={setShowEnrollDialog}>
        <DialogContent className="max-w-md" dir="rtl">
          <DialogHeader><DialogTitle>تسجيل جندي في دورة</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">الدورة</label>
              <select className={selectClass + " w-full"} value={enrollCourseId} onChange={e => setEnrollCourseId(e.target.value)}>
                <option value="">اختر دورة</option>
                {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">بحث عن جندي</label>
              <Input placeholder="اكتب اسم أو رقم عسكري..." value={enrollSearch} onChange={e => setEnrollSearch(e.target.value)} className="mb-2" />
              <select className={selectClass + " w-full"} value={enrollSoldierId} onChange={e => setEnrollSoldierId(e.target.value)}>
                <option value="">اختر جندي</option>
                {enrollableSoldiers.map(s => (
                  <option key={s.id} value={s.id}>{s.name} - {s.militaryNumber}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">القراءة</label>
                <select className={selectClass + " w-full text-xs"} value={enrollReadingLevel} onChange={e => setEnrollReadingLevel(e.target.value)}>
                  <option value="">—</option>
                  {READING_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">الكتابة</label>
                <select className={selectClass + " w-full text-xs"} value={enrollWritingLevel} onChange={e => setEnrollWritingLevel(e.target.value)}>
                  <option value="">—</option>
                  {WRITING_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">القراءة والكتابة</label>
                <select className={selectClass + " w-full text-xs"} value={enrollReadingWritingLevel} onChange={e => setEnrollReadingWritingLevel(e.target.value)}>
                  <option value="">—</option>
                  {READING_WRITING_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
            </div>
            <Button onClick={handleEnroll} className="w-full">تسجيل</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ═══ PROGRESS DIALOG ═══ */}
      <Dialog open={showProgressDialog} onOpenChange={setShowProgressDialog}>
        <DialogContent className="max-w-md" dir="rtl">
          <DialogHeader><DialogTitle>إضافة خطوة تقدم</DialogTitle></DialogHeader>
          <div className="space-y-4">
            {progressSoldierId && (
              <div>
                <label className="text-sm font-medium mb-1 block">الدورة</label>
                <select className={selectClass + " w-full"} value={progressEnrollmentId} onChange={e => setProgressEnrollmentId(e.target.value)}>
                  {enrollments.filter(e => e.soldierId === progressSoldierId).map(e => {
                    const course = courses.find(c => c.id === e.courseId);
                    return <option key={e.id} value={e.id}>{course?.name || "—"}</option>;
                  })}
                </select>
              </div>
            )}
            <div>
              <label className="text-sm font-medium mb-1 block">التاريخ</label>
              <Input type="date" value={progressDate} onChange={e => setProgressDate(e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">خطوة التعلم</label>
              <select className={selectClass + " w-full"} value={progressStep} onChange={e => setProgressStep(e.target.value)}>
                <option value="">اختر خطوة</option>
                {LEARNING_STEPS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">ملاحظات</label>
              <Input value={progressNotes} onChange={e => setProgressNotes(e.target.value)} placeholder="ملاحظات..." />
            </div>
            <Button onClick={handleAddProgress} className="w-full">حفظ</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ═══ DETAIL DIALOG ═══ */}
      <Dialog open={!!detailSoldierId} onOpenChange={() => setDetailSoldierId(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto" dir="rtl">
          {detailSoldierId && (() => {
            const s = soldiers.find(s => s.id === detailSoldierId);
            if (!s) return null;
            const soldierEnrollments = enrollments.filter(e => e.soldierId === s.id);
            const chartData = getProgressChartData(s.id);
            return (
              <>
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <GraduationCap className="w-5 h-5 text-primary" />
                    {s.name} — {s.militaryNumber}
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline">{getUnitName(s.unitId)}</Badge>
                    {soldierEnrollments.map(e => {
                      const course = courses.find(c => c.id === e.courseId);
                      return <Badge key={e.id} variant="secondary">{course?.name}</Badge>;
                    })}
                  </div>

                  {/* Progress Chart - full width at top */}
                  {chartData.length > 0 && (
                    <div className="bg-muted/30 rounded-xl p-4 w-full">
                      <h4 className="text-sm font-bold mb-3 text-right">مسار التقدم</h4>
                      <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={chartData} margin={{ left: 10, right: 10, top: 10, bottom: 10 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                            <XAxis dataKey="date" tick={{ fontSize: 10 }} label={{ value: "التاريخ", position: "insideBottom", offset: -5, fontSize: 11 }} />
                            <YAxis dataKey="index" domain={[0, 8]} ticks={[1,2,3,4,5,6,7]} tickFormatter={(v: number) => {
                              const steps = ["","الأحرف","التهجئة","القراءة","الكتابة","قراءة الجمل","كتابة الجمل","الكل"];
                              return steps[v] || "";
                            }} tick={{ fontSize: 9 }} width={70} />
                            <Tooltip content={({ active, payload }) => {
                              if (active && payload?.length) {
                                const d = payload[0].payload;
                                return (
                                  <div className="bg-popover border border-border rounded-lg p-2 text-xs shadow-lg" dir="rtl">
                                    <p className="font-bold">{d.step}</p>
                                    <p className="text-muted-foreground">{d.date} — {d.course}</p>
                                  </div>
                                );
                              }
                              return null;
                            }} />
                            <Line type="monotone" dataKey="index" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ fill: "hsl(var(--primary))", r: 4 }} name="خطوة" />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  )}

                  {/* Levels */}
                  {soldierEnrollments.map(e => (
                    <div key={e.id} className="border border-border rounded-xl p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm">{courses.find(c => c.id === e.courseId)?.name}</span>
                        <Button size="sm" variant="ghost" className="text-destructive h-7 text-xs" onClick={() => {
                          confirm({ description: "هل أنت متأكد من إلغاء التسجيل؟", onConfirm: async () => { await unenrollSoldier(e.id); setDetailSoldierId(null); } });
                        }}><Trash2 className="w-3 h-3 ml-1" />إلغاء</Button>
                      </div>
                      <div className="grid grid-cols-3 gap-3 text-xs">
                        <div className="bg-muted/50 rounded-lg p-2 text-center">
                          <p className="text-muted-foreground">القراءة</p>
                          <p className={`font-medium ${e.readingLevel?.includes("لا يجيد") ? "text-destructive" : e.readingLevel ? "text-emerald-600" : "text-muted-foreground"}`}>
                            {e.readingLevel || "—"}
                          </p>
                        </div>
                        <div className="bg-muted/50 rounded-lg p-2 text-center">
                          <p className="text-muted-foreground">الكتابة</p>
                          <p className={`font-medium ${e.writingLevel?.includes("لا يجيد") ? "text-destructive" : e.writingLevel ? "text-emerald-600" : "text-muted-foreground"}`}>
                            {e.writingLevel || "—"}
                          </p>
                        </div>
                        <div className="bg-muted/50 rounded-lg p-2 text-center">
                          <p className="text-muted-foreground">القراءة والكتابة</p>
                          <p className={`font-medium ${e.readingWritingLevel?.includes("لا يجيد") ? "text-destructive" : e.readingWritingLevel ? "text-emerald-600" : "text-muted-foreground"}`}>
                            {e.readingWritingLevel || "—"}
                          </p>
                        </div>
                      </div>

                      {/* Progress steps - newest first */}
                      {(() => {
                        const eProgress = progress.filter(p => p.enrollmentId === e.id).sort((a, b) => b.date.localeCompare(a.date));
                        return eProgress.length > 0 ? (
                          <Table>
                            <TableHeader><TableRow>
                              <TableHead className="text-right">التاريخ</TableHead>
                              <TableHead className="text-right">خطوة التعلم</TableHead>
                              <TableHead className="text-right">ملاحظات</TableHead>
                              <TableHead className="w-10"></TableHead>
                            </TableRow></TableHeader>
                            <TableBody>
                              {eProgress.map(p => (
                                <TableRow key={p.id}>
                                  <TableCell className="text-xs text-right">{p.date}</TableCell>
                                  <TableCell className="text-xs text-right">{p.step}</TableCell>
                                  <TableCell className="text-xs text-right">{p.notes}</TableCell>
                                  <TableCell>
                                    <Button size="icon" variant="ghost" className="h-6 w-6 text-destructive" onClick={() => {
                                      confirm({ description: "حذف هذا السجل؟", onConfirm: () => deleteProgress(p.id) });
                                    }}><Trash2 className="w-3 h-3" /></Button>
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        ) : <p className="text-xs text-muted-foreground text-right">لا يوجد سجل تقدم بعد</p>;
                      })()}
                    </div>
                  ))}

                  {soldierEnrollments.length === 0 && <p className="text-center text-muted-foreground py-4">هذا الجندي غير مسجل في أي دورة</p>}
                </div>
              </>
            );
          })()}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Literacy;
