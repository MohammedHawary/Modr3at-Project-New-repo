import { useEffect, useState } from "react";
import { usePhases } from "@/contexts/PhasesContext";
import { EGYPTIAN_GOVERNORATES } from "@/enums";
import {
  securityService,
  type SecuritySummaryMeta,
  type SecuritySummaryStats,
  type SecuritySoldiersSummaryResponse,
} from "@/services/Security/SecurityService";
import { SECURITY_MAIN_UNITS } from "./security.constants";
import { BarChart3, ShieldAlert, ShieldCheck, ShieldQuestion, Users } from "lucide-react";

const emptyStats: SecuritySummaryStats = {
  totalSoldiers: 0,
  tracked: 0,
  underReview: 0,
  notMonitored: 0,
};

const emptyMeta: SecuritySummaryMeta = {
  total: 0,
  page: 1,
  limit: 1,
  totalPages: 1,
  hasPreviousPage: false,
  hasNextPage: false,
};

interface UnitStats {
  unitId: number;
  unitName: string;
  total: number;
  tracked: number;
  underReview: number;
  notMonitored: number;
}

interface GovTracked {
  governorate: string;
  count: number;
}

interface StatsComponentProps {
  refreshKey?: number;
}

const StatsComponent = ({ refreshKey = 0 }: StatsComponentProps) => {
  const { selectedPhaseId } = usePhases();
  const [overviewStats, setOverviewStats] = useState<SecuritySummaryStats>(emptyStats);
  const [unitStats, setUnitStats] = useState<UnitStats[]>([]);
  const [govTracked, setGovTracked] = useState<GovTracked[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const loadStats = async () => {
      if (!selectedPhaseId) {
        if (!cancelled) {
          setOverviewStats(emptyStats);
          setUnitStats([]);
          setGovTracked([]);
          setError(null);
          setLoading(false);
        }
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const baseResponse = await securityService.getSecuritySoldiersSummary({
          phaseId: selectedPhaseId,
          page: 1,
          limit: 1,
        });

        if (cancelled) return;

        const baseStats = baseResponse.stats;
        setOverviewStats(baseStats);

        const unitResponses = await Promise.allSettled(
          SECURITY_MAIN_UNITS.map((unit) =>
            securityService.getSecuritySoldiersSummary({
              phaseId: selectedPhaseId,
              unitId: unit.id,
              page: 1,
              limit: 1,
            }),
          ),
        );

        if (cancelled) return;

        const computedUnitStats: UnitStats[] = [];
        unitResponses.forEach((result, index) => {
          if (result.status === "fulfilled") {
            const unit = SECURITY_MAIN_UNITS[index];
            const data = result.value;
            computedUnitStats.push({
              unitId: unit.id,
              unitName: unit.name,
              total: data.meta.total,
              tracked: data.stats.tracked,
              underReview: data.stats.underReview,
              notMonitored: data.stats.notMonitored,
            });
          }
        });
        setUnitStats(computedUnitStats);

        const govResponses = await Promise.allSettled(
          EGYPTIAN_GOVERNORATES.map((gov) =>
            securityService.getSecuritySoldiersSummary({
              phaseId: selectedPhaseId,
              status: "متابع",
              governorate: gov,
              page: 1,
              limit: 1,
            }),
          ),
        );

        if (cancelled) return;

        const computedGov: GovTracked[] = [];
        govResponses.forEach((result, index) => {
          if (result.status === "fulfilled") {
            const count = result.value.meta.total;
            if (count > 0) {
              computedGov.push({
                governorate: EGYPTIAN_GOVERNORATES[index],
                count,
              });
            }
          }
        });
        computedGov.sort((a, b) => b.count - a.count);
        setGovTracked(computedGov);
      } catch (err: any) {
        if (!cancelled) {
          setOverviewStats(emptyStats);
          setUnitStats([]);
          setGovTracked([]);
          setError(err?.message || "تعذر تحميل الإحصائيات الأمنية");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadStats();

    return () => {
      cancelled = true;
    };
  }, [selectedPhaseId, refreshKey]);

  const overviewCards = [
    { label: "إجمالي الجنود", value: overviewStats.totalSoldiers, icon: Users, cls: "text-foreground" },
    { label: "متابع", value: overviewStats.tracked, icon: ShieldAlert, cls: "text-destructive" },
    { label: "فحص", value: overviewStats.underReview, icon: ShieldQuestion, cls: "text-primary" },
    { label: "غير متابع", value: overviewStats.notMonitored, icon: ShieldCheck, cls: "text-foreground" },
  ];

  return (
    <div className="space-y-6">
      <h2 className="font-heading text-2xl font-bold text-foreground flex items-center gap-2">
        <BarChart3 className="w-6 h-6 text-primary" />
        الإحصائيات الأمنية
      </h2>

      {error && (
        <div className="bg-destructive/10 border border-destructive/20 rounded-2xl p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {overviewCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div key={index} className="bg-card border border-border rounded-2xl p-5 hover:border-primary/30 transition-all">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <p className={`text-3xl font-bold font-heading ${card.cls}`}>
                    {loading ? "..." : card.value}
                  </p>
                  <p className="text-sm font-medium text-muted-foreground">{card.label}</p>
                </div>
                <div className={`p-3 rounded-xl ${card.cls} bg-opacity-15 bg-card`}>
                  <Icon className="w-6 h-6" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {!loading && unitStats.length > 0 && (
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-border">
            <h3 className="font-heading text-lg font-bold text-foreground">
              التوزيع حسب الوحدة
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="text-right p-3 font-medium text-muted-foreground">الوحدة</th>
                  <th className="text-center p-3 font-medium text-muted-foreground">الإجمالي</th>
                  <th className="text-center p-3 font-medium text-muted-foreground">متابع</th>
                  <th className="text-center p-3 font-medium text-muted-foreground">فحص</th>
                  <th className="text-center p-3 font-medium text-muted-foreground">غير متابع</th>
                </tr>
              </thead>
              <tbody>
                {unitStats.map((u) => (
                  <tr key={u.unitId} className="border-b border-border/50 hover:bg-muted/20">
                    <td className="p-3 font-medium text-foreground">{u.unitName}</td>
                    <td className="p-3 text-center text-foreground">{u.total}</td>
                    <td className="p-3 text-center text-destructive font-medium">{u.tracked}</td>
                    <td className="p-3 text-center text-primary font-medium">{u.underReview}</td>
                    <td className="p-3 text-center text-foreground">{u.notMonitored}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {!loading && govTracked.length > 0 && (
        <div className="bg-card border border-border rounded-2xl p-6">
          <h3 className="font-heading text-lg font-bold text-foreground mb-4">
            المتابعين حسب المحافظة
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {govTracked.map((g) => (
              <div key={g.governorate} className="bg-muted/50 rounded-xl p-3 text-center">
                <p className="text-lg font-bold text-destructive">{g.count}</p>
                <p className="text-xs text-muted-foreground">{g.governorate}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {!loading && unitStats.length === 0 && govTracked.length === 0 && (
        <div className="bg-card border border-border rounded-2xl p-6 text-sm text-muted-foreground text-center">
          لا توجد إحصائيات متاحة للمرحلة الحالية
        </div>
      )}
    </div>
  );
};

export default StatsComponent;
