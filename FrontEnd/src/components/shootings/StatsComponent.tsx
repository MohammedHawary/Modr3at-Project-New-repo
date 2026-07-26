import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { usePhases } from "@/contexts/PhasesContext";
import { shootingService, type GradeDistributionEntry, type ShootingStatistics, type ShootingType, type ShootingTypeStats } from "@/services/Shooting/ShootingService";
import { BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";

const gradeColors: Record<string, string> = {
  "ممتاز": "bg-emerald-500/15 text-emerald-500",
  "جيد جداً": "bg-blue-500/15 text-blue-500",
  "جيد جدًا": "bg-blue-500/15 text-blue-500",
  "جيد": "bg-yellow-500/15 text-yellow-600",
  "مقبول": "bg-orange-500/15 text-orange-500",
  "ضعيف": "bg-destructive/15 text-destructive",
};

const getGradeColor = (grade?: string | null): string => {
  if (!grade) return "bg-muted text-muted-foreground";
  return gradeColors[grade] || "bg-muted text-muted-foreground";
};
const GRADE_OPTIONS = ["ممتاز", "جيد جدًا", "جيد جداً", "جيد", "مقبول", "ضعيف"];
const TABLE_GRADE_COLUMNS = ["ممتاز", "جيد جدًا", "جيد", "مقبول", "ضعيف"];

const getGradeCount = (grades: GradeDistributionEntry[], grade: string) => {
  if (grade === "جيد جدًا") {
    return grades
      .filter((entry) => entry.grade === "جيد جدًا" || entry.grade === "جيد جداً")
      .reduce((sum, entry) => sum + entry.count, 0);
  }

  return grades.find((entry) => entry.grade === grade)?.count ?? 0;
};

const renderAverage = (averageScore: number | null) => averageScore ?? "—";

const renderShootingTypeSummary = (types: ShootingTypeStats[]) => {
  if (types.length === 0) return <span className="text-muted-foreground">—</span>;

  return (
    <div className="flex flex-wrap gap-1.5">
      {types.map((type) => (
        <span key={type.shootingTypeId} className="rounded-lg bg-muted/60 px-2 py-1 text-[11px] text-foreground">
          {type.shootingTypeName}: {type.totalTests} / {renderAverage(type.averageScore)}
        </span>
      ))}
    </div>
  );
};

const StatsComponent = () => {
  const { currentUnitId } = useAuth();
  const { selectedPhaseId } = usePhases();

  const [stats, setStats] = useState<ShootingStatistics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [types, setTypes] = useState<ShootingType[]>([]);
  const [filterType, setFilterType] = useState("");
  const [filterGrade, setFilterGrade] = useState("");

  const fetchStats = useCallback(async () => {
    if (!selectedPhaseId) {
      setStats(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await shootingService.getShootingStatistics({
        phaseId: selectedPhaseId,
        unitId: currentUnitId || undefined,
        shootingTypeId: filterType || undefined,
        grade: filterGrade || undefined,
      });
      setStats(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ في تحميل الإحصائيات");
    } finally {
      setLoading(false);
    }
  }, [selectedPhaseId, currentUnitId, filterType, filterGrade]);

  const fetchTypes = useCallback(async () => {
    try {
      setTypes(await shootingService.getShootingTypes());
    } catch {
      setTypes([]);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    fetchTypes();
  }, [fetchTypes]);

  return (
    <div className="space-y-6">
      <h2 className="font-heading text-2xl font-bold text-foreground flex items-center gap-2">
        <BarChart3 className="w-6 h-6 text-primary" />
        إحصائيات الرماية
      </h2>

      <div className="flex flex-wrap gap-3">
        <select value={filterType} onChange={(event) => setFilterType(event.target.value)} className="h-10 rounded-xl border border-input bg-background px-3 text-sm">
          <option value="">كل أنواع الرماية</option>
          {types.map((type) => <option key={type.id} value={type.id}>{type.name}</option>)}
        </select>
        <select value={filterGrade} onChange={(event) => setFilterGrade(event.target.value)} className="h-10 rounded-xl border border-input bg-background px-3 text-sm">
          <option value="">كل الدرجات</option>
          {GRADE_OPTIONS.map((grade) => <option key={grade} value={grade}>{grade}</option>)}
        </select>
      </div>

      {loading && (
        <div className="bg-card border border-border rounded-2xl p-12 text-center text-muted-foreground">
          جاري تحميل الإحصائيات...
        </div>
      )}

      {error && !loading && (
        <div className="bg-card border border-destructive/30 rounded-2xl p-12 text-center">
          <p className="text-destructive font-bold mb-2">حدث خطأ</p>
          <p className="text-sm text-muted-foreground mb-4">{error}</p>
          <Button size="sm" variant="outline" onClick={fetchStats}>إعادة المحاولة</Button>
        </div>
      )}

      {!loading && !error && stats && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <div className="bg-card border border-border rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-primary">{stats.totalSoldiers}</p>
              <p className="text-xs text-muted-foreground">إجمالي الجنود</p>
            </div>
            <div className="bg-card border border-border rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-emerald-500">{stats.testedSoldiers}</p>
              <p className="text-xs text-muted-foreground">تم اختبارهم</p>
            </div>
            <div className="bg-card border border-border rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-foreground">{stats.totalTests}</p>
              <p className="text-xs text-muted-foreground">إجمالي الاختبارات</p>
            </div>
            <div className="bg-card border border-border rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-foreground">{stats.shootingTypes}</p>
              <p className="text-xs text-muted-foreground">أنواع الرماية</p>
            </div>
            <div className="bg-card border border-border rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-foreground">{renderAverage(stats.averageScore)}</p>
              <p className="text-xs text-muted-foreground">متوسط الدرجة</p>
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl p-6">
            <h3 className="font-heading text-lg font-bold text-foreground mb-4">
              نسبة التغطية
            </h3>
            <div className="flex items-center gap-4">
              <div className="flex-1 bg-muted rounded-full h-4 overflow-hidden">
                <div
                  className="bg-primary h-full rounded-full transition-all"
                  style={{
                    width: `${stats.totalSoldiers ? (stats.testedSoldiers / stats.totalSoldiers) * 100 : 0}%`,
                  }}
                />
              </div>
              <span className="text-sm font-bold text-foreground">
                {stats.totalSoldiers ? Math.round((stats.testedSoldiers / stats.totalSoldiers) * 100) : 0}%
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {stats.testedSoldiers} من {stats.totalSoldiers} جندي تم اختبارهم
            </p>
          </div>

          {stats.byType.length > 0 ? (
            <div className="space-y-4">
              {stats.byType.map((type) => (
                <div key={type.shootingTypeId} className="bg-card border border-border rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-foreground text-lg">{type.shootingTypeName}</h3>
                    <span className="text-sm text-muted-foreground">
                      {type.totalTests} اختبار • متوسط: {renderAverage(type.averageScore)}
                    </span>
                  </div>
                  {type.gradeDistribution.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {type.gradeDistribution.map((g, i) => (
                        <div key={i} className={`px-3 py-1.5 rounded-lg text-xs font-medium ${getGradeColor(g.grade)}`}>
                          {g.grade} — {g.count} — {g.percent}%
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">لا توجد توزيعات تقديرات</p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-card border border-border rounded-2xl p-8 text-center text-muted-foreground">
              لا توجد اختبارات مسجلة بعد
            </div>
          )}

          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <div className="p-4 border-b border-border">
              <h3 className="font-heading text-lg font-bold text-foreground">
                ترتيب الوحدات من الأفضل إلى الأقل في الرماية
              </h3>
            </div>
            {stats.byUnit.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1180px] text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/30">
                      <th className="text-right p-3 font-medium text-muted-foreground">الوحدة</th>
                      <th className="text-center p-3 font-medium text-muted-foreground">الترتيب</th>
                      <th className="text-center p-3 font-medium text-muted-foreground">إجمالي الجنود</th>
                      <th className="text-center p-3 font-medium text-muted-foreground">تم اختبارهم</th>
                      <th className="text-center p-3 font-medium text-muted-foreground">عدد الاختبارات</th>
                      <th className="text-center p-3 font-medium text-muted-foreground">متوسط الدرجة</th>
                      <th className="text-right p-3 font-medium text-muted-foreground">أنواع الرماية</th>
                      {TABLE_GRADE_COLUMNS.map((grade) => (
                        <th key={grade} className="text-center p-3 font-medium text-muted-foreground">{grade}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {stats.byUnit.map((unit, index) => (
                      <tr key={unit.unitId ?? unit.unitName} className="border-b border-border/50 hover:bg-muted/20">
                        <td className="p-3 font-medium text-foreground">{unit.unitName}</td>
                        <td className="p-3 text-center font-bold text-primary">{index + 1}</td>
                        <td className="p-3 text-center text-foreground">{unit.totalSoldiers}</td>
                        <td className="p-3 text-center text-foreground">{unit.testedSoldiers}</td>
                        <td className="p-3 text-center text-foreground">{unit.totalTests}</td>
                        <td className="p-3 text-center font-bold text-primary">{renderAverage(unit.averageScore)}</td>
                        <td className="p-3 text-right">{renderShootingTypeSummary(unit.byType ?? [])}</td>
                        {TABLE_GRADE_COLUMNS.map((grade) => (
                          <td key={grade} className="p-3 text-center font-bold text-foreground">
                            {getGradeCount(unit.gradeDistribution, grade)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-8 text-center text-sm text-muted-foreground">لا توجد متوسطات حسب الوحدة</div>
            )}
          </div>

          {stats.byUnit.length > 0 && (
            <div className="bg-card border border-border rounded-2xl overflow-hidden">
              <div className="p-4 border-b border-border">
                <h3 className="font-heading text-lg font-bold text-foreground">
                  إحصائيات الوحدات الفرعية لكل وحدة
                </h3>
              </div>
              <div className="space-y-4 p-4">
                {stats.byUnit.map((unit) => (
                  <div key={unit.unitId ?? unit.unitName} className="rounded-xl border border-border overflow-hidden">
                    <div className="px-4 py-3 border-b border-border bg-muted/20 text-sm font-bold text-foreground">
                      {unit.unitName}
                    </div>
                    {(unit.subUnits ?? []).length > 0 ? (
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[1120px] text-xs">
                          <thead>
                            <tr className="border-b border-border bg-muted/20">
                              <th className="text-right p-2 font-medium text-muted-foreground">الوحدة الفرعية</th>
                              <th className="text-center p-2 font-medium text-muted-foreground">الترتيب</th>
                              <th className="text-center p-2 font-medium text-muted-foreground">إجمالي الجنود</th>
                              <th className="text-center p-2 font-medium text-muted-foreground">تم اختبارهم</th>
                              <th className="text-center p-2 font-medium text-muted-foreground">عدد الاختبارات</th>
                              <th className="text-center p-2 font-medium text-muted-foreground">متوسط الدرجة</th>
                              <th className="text-right p-2 font-medium text-muted-foreground">أنواع الرماية</th>
                              {TABLE_GRADE_COLUMNS.map((grade) => (
                                <th key={grade} className="text-center p-2 font-medium text-muted-foreground">{grade}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {(unit.subUnits ?? []).map((subUnit, subIndex) => (
                              <tr key={subUnit.subUnitId ?? subUnit.subUnitName} className="border-b border-border/40 last:border-0 hover:bg-muted/20">
                                <td className="p-2 font-medium text-foreground">{subUnit.subUnitName}</td>
                                <td className="p-2 text-center font-bold text-primary">{subIndex + 1}</td>
                                <td className="p-2 text-center text-foreground">{subUnit.totalSoldiers}</td>
                                <td className="p-2 text-center text-foreground">{subUnit.testedSoldiers}</td>
                                <td className="p-2 text-center text-foreground">{subUnit.totalTests}</td>
                                <td className="p-2 text-center font-bold text-primary">{renderAverage(subUnit.averageScore)}</td>
                                <td className="p-2 text-right">{renderShootingTypeSummary(subUnit.byType ?? [])}</td>
                                {TABLE_GRADE_COLUMNS.map((grade) => (
                                  <td key={grade} className="p-2 text-center font-bold text-foreground">
                                    {getGradeCount(subUnit.gradeDistribution, grade)}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="px-4 py-3 text-xs text-muted-foreground">
                        لا توجد وحدات فرعية مرتبطة بجنود هذه الوحدة في الدفعة الحالية.
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {!loading && !error && !stats && (
        <div className="bg-card border border-border rounded-2xl p-12 text-center text-muted-foreground">
          اختر المرحلة لعرض الإحصائيات
        </div>
      )}
    </div>
  );
};

export default StatsComponent;
