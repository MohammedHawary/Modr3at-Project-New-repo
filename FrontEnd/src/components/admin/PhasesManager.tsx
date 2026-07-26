import { useEffect, useMemo, useState } from "react";
import { Archive, Play, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useSoldiers } from "@/contexts/SoldiersContext";
import { adminPhasesService, Phase } from "@/services/Admin/AdminServicePhases";

const normalizePhaseStatus = (status?: string) => status?.toUpperCase?.() || "";

const PhasesManager = () => {
  const { soldiers } = useSoldiers();
  const { toast } = useToast();

  const [phases, setPhases] = useState<Phase[]>([]);
  const [loading, setLoading] = useState(true);
  const [reopeningId, setReopeningId] = useState<string | null>(null);

  const fetchPhases = async () => {
    setLoading(true);

    try {
      const res = await adminPhasesService.getPhases();
      setPhases(res.data ?? []);
    } catch (err: any) {
      toast({
        title: "فشل تحميل المراحل",
        description: err.message || "حدث خطأ أثناء تحميل المراحل",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPhases();
  }, []);

  const activePhases = useMemo(
    () => phases.filter((p) => normalizePhaseStatus(p.status) === "ACTIVE"),
    [phases]
  );

  const endedPhases = useMemo(
    () => phases.filter((p) => normalizePhaseStatus(p.status) === "ENDED"),
    [phases]
  );

  const handleTogglePhase = async (phase: Phase) => {
  setReopeningId(phase.id);



  const isActive = normalizePhaseStatus(phase.status) === "ACTIVE";

  try {
    await adminPhasesService.updatePhase(phase.id, {
      status: isActive ? "ENDED" : "ACTIVE",
    });

    toast({
      title: isActive ? "تم إنهاء المرحلة" : "تم إعادة فتح المرحلة",
      description: `المرحلة "${phase.name}" ${
        isActive ? "تم إنهاؤها" : "أصبحت نشطة مرة أخرى"
      }`,
    });

    await fetchPhases();
  } catch (err: any) {
    toast({
      title: "خطأ",
      description: err.message, // دي هتكون: لا يمكن تفعيل أكثر من مرحلة
      variant: "destructive",
    });
  } finally {
    setReopeningId(null);
  }
};
  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-heading text-xl font-bold">إدارة المراحل</h3>
        <p className="text-sm text-muted-foreground">
          هنا تقدر تعيد فتح مرحلة اتقفلت بالغلط
        </p>
      </div>

      {loading ? (
        <div className="bg-card border border-border rounded-2xl p-8 text-center text-muted-foreground">
          جاري تحميل المراحل...
        </div>
      ) : (
        <>
          {activePhases.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-heading text-lg font-bold text-foreground flex items-center gap-2">
                <Play className="w-4 h-4 text-green-500" /> المراحل النشطة
              </h4>

              {activePhases.map((phase) => {
                const count = soldiers.filter((s) => s.phaseId === phase.id).length;

                return (
                  <div
                    key={phase.id}
                    className="border border-primary/30 bg-primary/5 rounded-xl p-4 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse" />
                      <div>
                        <p className="font-medium text-foreground">
                          {phase.name} ({phase.year})
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {count} جندي{" "}
                          {phase.expectedCount > 0 && `من ${phase.expectedCount} مقرر`}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
<Button
  variant="outline"
  size="sm"
  disabled={reopeningId === phase.id}
  onClick={() => handleTogglePhase(phase)}
>
  <RefreshCw className="w-4 h-4 ml-2" />
  {reopeningId === phase.id
    ? "جارٍ التنفيذ..."
    : normalizePhaseStatus(phase.status) === "ACTIVE"
    ? "إنهاء"
    : "إعادة فتح"}
</Button>
                    <span className="text-xs bg-green-500/10 text-green-500 px-3 py-1.5 rounded-lg">
                      نشطة
                    </span>
                    </div>
 
                  </div>
                );
              })}
            </div>
          )}

          {endedPhases.length > 0 ? (
            <div className="space-y-3">
              <h4 className="font-heading text-lg font-bold text-foreground flex items-center gap-2">
                <Archive className="w-4 h-4 text-muted-foreground" /> المراحل المنتهية
              </h4>

              {endedPhases.map((phase) => {
                const count = soldiers.filter((s) => s.phaseId === phase.id).length;

                return (
                  <div
                    key={phase.id}
                    className="border border-border bg-muted/30 rounded-xl p-4 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-3 h-3 rounded-full bg-muted-foreground/30" />
                      <div>
                        <p className="font-medium text-foreground">
                          {phase.name} ({phase.year})
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {count} جندي • انتهت{" "}
                          {phase.endedAt
                            ? new Date(phase.endedAt).toLocaleDateString("ar-EG")
                            : ""}
                        </p>
                      </div>
                    </div>

                    <Button
  variant="outline"
  size="sm"
  disabled={reopeningId === phase.id}
  onClick={() => handleTogglePhase(phase)}
>
  <RefreshCw className="w-4 h-4 ml-2" />
  {reopeningId === phase.id
    ? "جارٍ التنفيذ..."
    : normalizePhaseStatus(phase.status) === "ACTIVE"
    ? "إنهاء"
    : "إعادة فتح"}
</Button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-card border border-border rounded-2xl p-8 text-center text-muted-foreground">
              لا توجد مراحل منتهية
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default PhasesManager;