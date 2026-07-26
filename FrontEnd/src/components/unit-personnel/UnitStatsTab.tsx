// @ts-nocheck
import { useEffect, useMemo, useState } from "react";
import { Progress } from "@/components/ui/progress";
import { personnelStatsService } from "@/services/Personnel/PersonnelStatsService";

const EMPTY_STATS = {
  totalSoldiers: 0,
  effectiveStrength: 0,
  absentCount: 0,
  housed: 0,
  unhoused: 0,
  totalBeds: 0,
  totalBrokenBeds: 0,
  totalBrokenLockers: 0,
  bathroomCount: 0,
  totalToilets: 0,
  brokenToilets: 0,
  totalUrinals: 0,
  brokenUrinals: 0,
  totalSinks: 0,
  brokenSinks: 0,
  byAttendance: [],
  byEconomic: [],
  bySubUnit: [],
  barracks: [],
};

const UnitStatsTab = ({ attendanceTypes, currentUnitId, selectedPhaseId }) => {
  const [statsData, setStatsData] = useState(EMPTY_STATS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!selectedPhaseId) {
      setStatsData(EMPTY_STATS);
      setError("");
      return;
    }

    let cancelled = false;

    const loadStats = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await personnelStatsService.getUnitPhaseStats(
          selectedPhaseId,
          currentUnitId || undefined,
        );
        if (!cancelled) {
          setStatsData(response);
        }
      } catch (fetchError) {
        if (!cancelled) {
          setStatsData(EMPTY_STATS);
          setError(fetchError instanceof Error ? fetchError.message : "فشل تحميل الإحصائيات");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadStats();

    return () => {
      cancelled = true;
    };
  }, [currentUnitId, selectedPhaseId]);

  const attendanceByName = useMemo(
    () => Object.fromEntries(statsData.byAttendance.map((item) => [item.name, item.count])),
    [statsData.byAttendance],
  );

  return <div className="space-y-6">
    {loading && (
      <div className="bg-card border border-border rounded-2xl p-4 text-center text-sm text-muted-foreground">
        جاري تحميل الإحصائيات...
      </div>
    )}
    {error && (
      <div className="bg-destructive/10 border border-destructive/20 rounded-2xl p-4 text-center text-sm text-destructive">
        {error}
      </div>
    )}
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      <div className="bg-card border border-border rounded-2xl p-5 text-center">
        <p className="text-3xl font-bold text-primary">
          {statsData.totalSoldiers}
        </p>
        <p className="text-sm text-muted-foreground">إجمالي القوة</p>
      </div>
      <div className="bg-card border border-primary/30 rounded-2xl p-5 text-center">
        <p className="text-3xl font-bold text-primary">
          {statsData.effectiveStrength}
        </p>
        <p className="text-sm text-muted-foreground">القوة الفعلية</p>
      </div>
      <div className="bg-card border border-destructive/30 rounded-2xl p-5 text-center">
        <p className="text-3xl font-bold text-destructive">
          {statsData.absentCount}
        </p>
        <p className="text-sm text-muted-foreground">خارج القوة</p>
      </div>
      <div className="bg-card border border-border rounded-2xl p-5 text-center">
        <p className="text-3xl font-bold text-primary">{statsData.housed}</p>
        <p className="text-sm text-muted-foreground">مسكنين</p>
      </div>
      <div className="bg-card border border-border rounded-2xl p-5 text-center">
        <p className="text-3xl font-bold text-destructive">
          {statsData.unhoused}
        </p>
        <p className="text-sm text-muted-foreground">بدون تسكين</p>
      </div>
      <div className="bg-card border border-border rounded-2xl p-5 text-center">
        <p className="text-3xl font-bold text-foreground">
          {statsData.totalSoldiers > 0
            ? Math.round(
                (statsData.effectiveStrength / statsData.totalSoldiers) * 100,
              )
            : 0}
          %
        </p>
        <p className="text-sm text-muted-foreground">نسبة التواجد</p>
      </div>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="bg-card border border-border rounded-2xl p-5 space-y-3">
        <h3 className="font-heading font-bold">
          العنابر ({statsData.barracks.length})
        </h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span>إجمالي السراير</span>
            <span className="font-bold">{statsData.totalBeds}</span>
          </div>
          <div className="flex justify-between">
            <span>أسِرّة خارج الخدمة</span>
            <span className="font-bold text-destructive">
              {statsData.totalBrokenBeds}
            </span>
          </div>
          <div className="flex justify-between">
            <span>دواليب خارج الخدمة</span>
            <span className="font-bold text-destructive">
              {statsData.totalBrokenLockers}
            </span>
          </div>
          <div className="flex justify-between">
            <span>سراير صالحة</span>
            <span className="font-bold text-green-500">
              {statsData.totalBeds - statsData.totalBrokenBeds}
            </span>
          </div>
        </div>
      </div>
      <div className="bg-card border border-border rounded-2xl p-5 space-y-3">
        <h3 className="font-heading font-bold">
          الحمامات ({statsData.bathroomCount})
        </h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span>قواعد</span>
            <span className="font-bold">
              {statsData.totalToilets - statsData.brokenToilets}{" "}
              <span className="text-destructive text-xs">
                ({statsData.brokenToilets} تالف)
              </span>
            </span>
          </div>
          <div className="flex justify-between">
            <span>مبولات</span>
            <span className="font-bold">
              {statsData.totalUrinals - statsData.brokenUrinals}{" "}
              <span className="text-destructive text-xs">
                ({statsData.brokenUrinals} تالف)
              </span>
            </span>
          </div>
          <div className="flex justify-between">
            <span>أحواض</span>
            <span className="font-bold">
              {statsData.totalSinks - statsData.brokenSinks}{" "}
              <span className="text-destructive text-xs">
                ({statsData.brokenSinks} تالف)
              </span>
            </span>
          </div>
        </div>
      </div>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="bg-card border border-border rounded-2xl p-5 space-y-3">
        <h3 className="font-heading font-bold">التمام</h3>
        {statsData.byAttendance.map((item) => {
            const attType = attendanceTypes.find((t) => t.name === item.name);
            const count = item.count;
            return (
              <div key={item.name} className="space-y-1">
                <div className="flex justify-between text-sm items-center">
                  <span className="flex items-center gap-2">
                    {attType && (
                      <div
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: attType.color }}
                      />
                    )}
                    {item.name}
                    {attType?.affectsStrength && (
                      <span className="text-xs text-destructive">⚡</span>
                    )}
                  </span>
                  <span className="font-bold">{count}</span>
                </div>
                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${statsData.totalSoldiers > 0 ? (count / statsData.totalSoldiers) * 100 : 0}%`,
                      backgroundColor: attType?.color || "hsl(var(--primary))",
                    }}
                  />
                </div>
              </div>
            );
          })}
      </div>
      <div className="bg-card border border-border rounded-2xl p-5 space-y-3">
        <h3 className="font-heading font-bold">الحالة الاقتصادية</h3>
        {statsData.byEconomic.map((item) => (
            <div key={item.name} className="space-y-1">
              <div className="flex justify-between text-sm">
                <span>{item.name}</span>
                <span>{item.count}</span>
              </div>
              <Progress
                value={
                  statsData.totalSoldiers > 0
                    ? (item.count / statsData.totalSoldiers) * 100
                    : 0
                }
                className="h-1.5"
              />
            </div>
          ))}
      </div>
      <div className="bg-card border border-border rounded-2xl p-5 space-y-3">
        <h3 className="font-heading font-bold">الأجنحة/الكتائب</h3>
        {statsData.bySubUnit.map((item) => (
            <div key={item.name} className="space-y-1">
              <div className="flex justify-between text-sm">
                <span>{item.name}</span>
                <span>{item.count}</span>
              </div>
              <Progress
                value={
                  statsData.totalSoldiers > 0
                    ? (item.count / statsData.totalSoldiers) * 100
                    : 0
                }
                className="h-1.5"
              />
            </div>
          ))}
      </div>
    </div>
    <div className="bg-card border border-border rounded-2xl p-5 space-y-3">
      <h3 className="font-heading font-bold">
        تفاصيل العنابر ({statsData.barracks.length})
      </h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="text-right p-2">العنبر</th>
              <th className="text-right p-2">الجناح</th>
              <th className="text-right p-2">السعة</th>
              <th className="text-right p-2">صالح</th>
              <th className="text-right p-2">مشغول</th>
              <th className="text-right p-2">متاح</th>
              <th className="text-right p-2">نسبة الإشغال</th>
            </tr>
          </thead>
          <tbody>
            {statsData.barracks.map((b) => {
              const pct = b.usableCapacity > 0 ? Math.round((b.occupied / b.usableCapacity) * 100) : 0;
              return (
                <tr key={b.id} className="border-b border-border/50">
                  <td className="p-2 font-medium">{b.name}</td>
                  <td className="p-2 text-muted-foreground">{b.subUnitName}</td>
                  <td className="p-2">{b.capacity}</td>
                  <td className="p-2">{b.usableCapacity}</td>
                  <td className="p-2">{b.occupied}</td>
                  <td className="p-2">{b.available}</td>
                  <td className="p-2">
                    <Progress value={pct} className="h-1.5 w-20 inline-block" />{" "}
                    <span className="text-xs">{pct}%</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  </div>;
};

export default UnitStatsTab;
