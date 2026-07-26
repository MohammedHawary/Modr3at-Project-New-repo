import { BarChart3 } from "lucide-react";
import type {
  FitnessLevelDistribution,
  FitnessSoldierSummaryStats,
} from "@/services/Fitness/FitnessSoldersService";

const formatTime = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
};

const emptyLevels: FitnessLevelDistribution = {
  levelA: 0,
  levelB: 0,
  levelC: 0,
  untested: 0,
};

const levelCards = (levels: FitnessLevelDistribution) => [
  { label: "مستوى أ", value: levels.levelA, className: "text-emerald-500" },
  { label: "مستوى ب", value: levels.levelB, className: "text-yellow-500" },
  { label: "مستوى ج", value: levels.levelC, className: "text-destructive" },
  {
    label: "لم يختبر",
    value: levels.untested,
    className: "text-muted-foreground",
  },
];

interface StatsComponentProps {
  stats: FitnessSoldierSummaryStats | null;
  loading: boolean;
  error: string | null;
}

const StatsComponent = ({ stats, loading, error }: StatsComponentProps) => {
  const renderedStats = stats ?? {
    totalSoldiers: 0,
    testedSoldiers: 0,
    untestedSoldiers: 0,
    totalTests: 0,
    avgPushUps: 0,
    avgSitUps: 0,
    avgPullUps: 0,
    avgModifiedPushUps: 0,
    avgRunTimeSeconds: 0,
    avgOverallPercent: 0,
    levels: emptyLevels,
    byUnit: [],
  };

  return (
    <div className="space-y-6">
      <h2 className="font-heading text-2xl font-bold text-foreground flex items-center gap-2">
        <BarChart3 className="w-6 h-6 text-primary" />
        إحصائيات اللياقة البدنية
      </h2>

      {loading && (
        <div className="rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm text-primary">
          جاري تحميل إحصائيات اللياقة...
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        {[
          {
            label: "متوسط النسبة",
            value: `${renderedStats.avgOverallPercent}%`,
          },
          { label: "متوسط الضغط", value: renderedStats.avgPushUps },
          { label: "متوسط البطن", value: renderedStats.avgSitUps },
          { label: "متوسط العقلة", value: renderedStats.avgPullUps },
          { label: "متوسط جري معدل", value: renderedStats.avgModifiedPushUps },
          {
            label: "متوسط الضاحية",
            value: formatTime(renderedStats.avgRunTimeSeconds),
          },
        ].map((item) => (
          <div
            key={item.label}
            className="bg-card border border-border rounded-xl p-4 text-center"
          >
            <p className="text-2xl font-bold text-primary">{item.value}</p>
            <p className="text-xs text-muted-foreground">{item.label}</p>
          </div>
        ))}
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
                width: `${renderedStats.totalSoldiers ? (renderedStats.testedSoldiers / renderedStats.totalSoldiers) * 100 : 0}%`,
              }}
            />
          </div>
          <span className="text-sm font-bold text-foreground">
            {renderedStats.totalSoldiers
              ? Math.round(
                  (renderedStats.testedSoldiers / renderedStats.totalSoldiers) *
                    100,
                )
              : 0}
            %
          </span>
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          {renderedStats.testedSoldiers} من {renderedStats.totalSoldiers} جندي
          تم اختبارهم
        </p>
      </div>

      <div className="bg-card border border-border rounded-xl p-5">
        <h3 className="font-heading text-lg font-bold text-foreground mb-4">
          المستويات على مستوى كل الوحدات
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {levelCards(renderedStats.levels).map((level) => (
            <div
              key={level.label}
              className="rounded-xl border border-border bg-muted/20 p-4 text-center"
            >
              <p className={`text-2xl font-bold ${level.className}`}>
                {level.value}
              </p>
              <p className="text-xs text-muted-foreground">{level.label}</p>
            </div>
          ))}
        </div>
      </div>

      {renderedStats.byUnit.length > 0 && (
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-border">
            <h3 className="font-heading text-lg font-bold text-foreground">
              ترتيب الوحدات من الأفضل إلى الأقل في اللياقة
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="text-right p-3 font-medium text-muted-foreground">
                    الوحدة
                  </th>
                  <th className="text-center p-3 font-medium text-muted-foreground">
                    الترتيب
                  </th>
                  <th className="text-center p-3 font-medium text-muted-foreground">
                    عدد الاختبارات
                  </th>
                  <th className="text-center p-3 font-medium text-muted-foreground">
                    متوسط النسبة
                  </th>
                  <th className="text-center p-3 font-medium text-muted-foreground">
                    م. ضغط
                  </th>
                  <th className="text-center p-3 font-medium text-muted-foreground">
                    م. بطن
                  </th>
                  <th className="text-center p-3 font-medium text-muted-foreground">
                    م. عقلة
                  </th>
                  <th className="text-center p-3 font-medium text-muted-foreground">
                    م. ضاحية
                  </th>
                  <th className="text-center p-3 font-medium text-muted-foreground">
                    مستوى أ
                  </th>
                  <th className="text-center p-3 font-medium text-muted-foreground">
                    مستوى ب
                  </th>
                  <th className="text-center p-3 font-medium text-muted-foreground">
                    مستوى ج
                  </th>
                  <th className="text-center p-3 font-medium text-muted-foreground">
                    لم يختبر
                  </th>
                </tr>
              </thead>
              <tbody>
                {renderedStats.byUnit.map((unit, index) => (
                  <tr
                    key={unit.unitId}
                    className="border-b border-border/50 hover:bg-muted/20"
                  >
                    <td className="p-3 font-medium text-foreground">
                      {unit.unitName}
                    </td>
                    <td className="p-3 text-center font-bold text-primary">
                      {index + 1}
                    </td>
                    <td className="p-3 text-center text-foreground">
                      {unit.testsCount}
                    </td>
                    <td className="p-3 text-center font-bold text-primary">
                      {unit.avgOverallPercent}%
                    </td>
                    <td className="p-3 text-center text-foreground">
                      {unit.avgPushUps}
                    </td>
                    <td className="p-3 text-center text-foreground">
                      {unit.avgSitUps}
                    </td>
                    <td className="p-3 text-center text-foreground">
                      {unit.avgPullUps}
                    </td>
                    <td className="p-3 text-center text-foreground">
                      {formatTime(unit.avgRunTimeSeconds)}
                    </td>
                    <td className="p-3 text-center font-bold text-emerald-500">
                      {unit.levels.levelA}
                    </td>
                    <td className="p-3 text-center font-bold text-yellow-500">
                      {unit.levels.levelB}
                    </td>
                    <td className="p-3 text-center font-bold text-destructive">
                      {unit.levels.levelC}
                    </td>
                    <td className="p-3 text-center font-bold text-muted-foreground">
                      {unit.levels.untested}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {renderedStats.byUnit.length > 0 && (
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-border">
            <h3 className="font-heading text-lg font-bold text-foreground">
              إحصائيات الوحدات الفرعية لكل وحدة
            </h3>
          </div>
          <div className="space-y-4 p-4">
            {renderedStats.byUnit.map((unit) => (
              <div
                key={unit.unitId}
                className="rounded-xl border border-border overflow-hidden"
              >
                <div className="px-4 py-3 border-b border-border bg-muted/20 text-sm font-bold text-foreground">
                  {unit.unitName}
                </div>
                {(unit.subUnits ?? []).length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[920px] text-xs">
                      <thead>
                        <tr className="border-b border-border bg-muted/20">
                          <th className="text-right p-2 font-medium text-muted-foreground">
                            الوحدة الفرعية
                          </th>
                          <th className="text-center p-2 font-medium text-muted-foreground">
                            الترتيب
                          </th>
                          <th className="text-center p-2 font-medium text-muted-foreground">
                            عدد الاختبارات
                          </th>
                          <th className="text-center p-2 font-medium text-muted-foreground">
                            متوسط النسبة
                          </th>
                          <th className="text-center p-2 font-medium text-muted-foreground">
                            م. ضغط
                          </th>
                          <th className="text-center p-2 font-medium text-muted-foreground">
                            م. بطن
                          </th>
                          <th className="text-center p-2 font-medium text-muted-foreground">
                            م. عقلة
                          </th>
                          <th className="text-center p-2 font-medium text-muted-foreground">
                            م. ضاحية
                          </th>
                          <th className="text-center p-2 font-medium text-muted-foreground">
                            أ
                          </th>
                          <th className="text-center p-2 font-medium text-muted-foreground">
                            ب
                          </th>
                          <th className="text-center p-2 font-medium text-muted-foreground">
                            ج
                          </th>
                          <th className="text-center p-2 font-medium text-muted-foreground">
                            لم يختبر
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {(unit.subUnits ?? []).map((subUnit, subIndex) => (
                          <tr
                            key={subUnit.subUnitId}
                            className="border-b border-border/40 last:border-0 hover:bg-muted/20"
                          >
                            <td className="p-2 font-medium text-foreground">
                              {subUnit.subUnitName}
                            </td>
                            <td className="p-2 text-center font-bold text-primary">
                              {subIndex + 1}
                            </td>
                            <td className="p-2 text-center text-foreground">
                              {subUnit.testsCount}
                            </td>
                            <td className="p-2 text-center font-bold text-primary">
                              {subUnit.avgOverallPercent}%
                            </td>
                            <td className="p-2 text-center text-foreground">
                              {subUnit.avgPushUps}
                            </td>
                            <td className="p-2 text-center text-foreground">
                              {subUnit.avgSitUps}
                            </td>
                            <td className="p-2 text-center text-foreground">
                              {subUnit.avgPullUps}
                            </td>
                            <td className="p-2 text-center text-foreground">
                              {formatTime(subUnit.avgRunTimeSeconds)}
                            </td>
                            <td className="p-2 text-center font-bold text-emerald-500">
                              {subUnit.levels.levelA}
                            </td>
                            <td className="p-2 text-center font-bold text-yellow-500">
                              {subUnit.levels.levelB}
                            </td>
                            <td className="p-2 text-center font-bold text-destructive">
                              {subUnit.levels.levelC}
                            </td>
                            <td className="p-2 text-center font-bold text-muted-foreground">
                              {subUnit.levels.untested}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="px-4 py-3 text-xs text-muted-foreground">
                    لا توجد وحدات فرعية مرتبطة بجنود هذه الوحدة في الدفعة
                    الحالية.
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default StatsComponent;
