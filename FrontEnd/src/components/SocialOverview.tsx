import { useEffect, useState } from "react";
import { AlertCircle, BarChart3, HandHeart, Repeat2, Users } from "lucide-react";
import { usePhases } from "@/contexts/PhasesContext";
import { useSocial, type SocialStats } from "@/contexts/SocialContext";

type Props = {
  unitFilterId?: string | null;
};

const formatDate = (value?: string | null) => value || "—";

export default function SocialOverview({ unitFilterId }: Props) {
  const { selectedPhaseId } = usePhases();
  const { stats, loadStats } = useSocial();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      setLoading(true);
      setError(null);
      try {
        await loadStats({
          phaseId: selectedPhaseId || undefined,
          unitId: unitFilterId || undefined,
        });
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "فشل تحميل إحصائيات الحالة الاجتماعية");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void run();

    return () => {
      cancelled = true;
    };
  }, [loadStats, selectedPhaseId, unitFilterId]);

  const data: SocialStats = stats || {
    totalRecords: 0,
    uniqueSoldiers: 0,
    topStatusTypes: [],
    repeatedSoldiersCount: 0,
    repeatedSoldiers: [],
  };
  const topStatus = data.topStatusTypes[0];
  const maxStatusCount = Math.max(...data.topStatusTypes.map((item) => item.count), 1);

  return (
    <div className="space-y-4">
      {error && (
        <div className="flex items-center gap-2 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <AlertCircle className="h-4 w-4" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        <StatCard
          icon={HandHeart}
          label="إجمالي السجلات الاجتماعية"
          value={data.totalRecords}
          hint="كل السجلات في المرحلة والوحدة الحالية"
          color="text-primary bg-primary/10"
          loading={loading}
        />
        <StatCard
          icon={Users}
          label="جنود لديهم سجلات"
          value={data.uniqueSoldiers}
          hint="عدد الجنود غير المكرر"
          color="text-emerald-500 bg-emerald-500/10"
          loading={loading}
        />
        <StatCard
          icon={BarChart3}
          label="أكثر حالة تكرارا"
          value={topStatus ? topStatus.name : "—"}
          hint={topStatus ? `${topStatus.count} سجل` : "لا توجد سجلات"}
          color="text-amber-500 bg-amber-500/10"
          loading={loading}
        />
        <StatCard
          icon={Repeat2}
          label="جنود بأكثر من سجل"
          value={data.repeatedSoldiersCount}
          hint="يحتاجون متابعة متكررة"
          color="text-rose-500 bg-rose-500/10"
          loading={loading}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <section className="rounded-2xl border border-border bg-card p-4">
          <div className="mb-4">
            <h3 className="font-heading text-base font-bold text-foreground">
              أكثر أنواع الحالات تكرارا
            </h3>
            <p className="text-xs text-muted-foreground">
              يساعد في معرفة نوع الدعم الاجتماعي الأكثر طلبا.
            </p>
          </div>
          <div className="space-y-3">
            {data.topStatusTypes.map((item, index) => (
              <div key={item.id} className="space-y-1.5">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary">
                      {index + 1}
                    </span>
                    <span className="truncate font-medium text-foreground">{item.name}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">{item.count} سجل</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${Math.max((item.count / maxStatusCount) * 100, 6)}%` }}
                  />
                </div>
              </div>
            ))}
            {!loading && data.topStatusTypes.length === 0 && (
              <div className="py-10 text-center text-sm text-muted-foreground">
                لا توجد سجلات اجتماعية لعرضها
              </div>
            )}
            {loading && data.topStatusTypes.length === 0 && (
              <div className="py-10 text-center text-sm text-muted-foreground">
                جاري تحميل الإحصائيات...
              </div>
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-card p-4">
          <div className="mb-4">
            <h3 className="font-heading text-base font-bold text-foreground">
              جنود لديهم أكثر من سجل
            </h3>
            <p className="text-xs text-muted-foreground">
              قائمة مختصرة للجنود أصحاب الحالات المتكررة للمتابعة.
            </p>
          </div>
          <div className="space-y-2">
            {data.repeatedSoldiers.map((soldier) => (
              <div
                key={soldier.soldierId}
                className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-muted/20 p-3"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-foreground">{soldier.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {soldier.militaryNumber} • {soldier.unit?.name || "—"}
                  </p>
                </div>
                <div className="shrink-0 text-left">
                  <p className="font-heading text-lg font-bold text-primary">{soldier.count}</p>
                  <p className="text-[11px] text-muted-foreground">
                    آخر سجل: {formatDate(soldier.latestDate)}
                  </p>
                </div>
              </div>
            ))}
            {!loading && data.repeatedSoldiers.length === 0 && (
              <div className="py-10 text-center text-sm text-muted-foreground">
                لا يوجد جنود لديهم أكثر من سجل
              </div>
            )}
            {loading && data.repeatedSoldiers.length === 0 && (
              <div className="py-10 text-center text-sm text-muted-foreground">
                جاري تحميل الإحصائيات...
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

type StatCardProps = {
  icon: typeof HandHeart;
  label: string;
  value: string | number;
  hint: string;
  color: string;
  loading: boolean;
};

const StatCard = ({ icon: Icon, label, value, hint, color, loading }: StatCardProps) => (
  <div className="rounded-2xl border border-border bg-card p-4">
    <div className="flex items-start justify-between gap-4">
      <div className={`rounded-xl p-3 ${color}`}>
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0 text-left">
        <p className="truncate font-heading text-2xl font-bold text-foreground">
          {loading ? "..." : value}
        </p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </div>
    </div>
    <p className="mt-3 text-xs text-muted-foreground">{hint}</p>
  </div>
);
