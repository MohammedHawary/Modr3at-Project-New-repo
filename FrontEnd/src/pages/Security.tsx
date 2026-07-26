import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useMedical } from "@/contexts/MedicalContext";
import { useSecurity, type SecurityStatus } from "@/contexts/SecurityContext";
import {
  securityService,
  type SecuritySummaryRow,
} from "@/services/Security/SecurityService";
import MedicalComponent from "@/components/security/MedicalComponent";
import SoldiersComponent from "@/components/security/SoldiersComponent";
import StatsComponent from "@/components/security/StatsComponent";
import PhaseSelector from "@/components/PhaseSelector";
import SettingsPanel from "@/components/SettingsPanel";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import {
  BarChart3,
  FileText,
  Home,
  LogOut,
  Settings,
  Shield,
  ShieldAlert,
  ShieldCheck,
  ShieldQuestion,
  Stethoscope,
  Users,
} from "lucide-react";

const statusConfig: Record<
  SecurityStatus,
  { color: string; icon: typeof ShieldAlert }
> = {
  متابع: {
    color: "bg-destructive/15 text-destructive border-destructive/30",
    icon: ShieldAlert,
  },
  فحص: {
    color: "bg-primary/15 text-primary border-primary/30",
    icon: ShieldQuestion,
  },
  "غير متابع": {
    color: "bg-accent text-accent-foreground border-border",
    icon: ShieldCheck,
  },
};

const Security = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { visits, dismissals } = useMedical();
  const { setSecurityStatus } = useSecurity();
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState<
    "soldiers" | "stats" | "medical" | "settings"
  >("soldiers");
  const [soldiersRefreshKey, setSoldiersRefreshKey] = useState(0);
  const [statusSoldierId, setStatusSoldierId] = useState<string | null>(null);
  const [statusValue, setStatusValue] = useState<SecurityStatus>("غير متابع");
  const [statusNotes, setStatusNotes] = useState("");
  const [statusSoldierSummary, setStatusSoldierSummary] =
    useState<SecuritySummaryRow | null>(null);
  const [medicalSoldierId, setMedicalSoldierId] = useState<string | null>(null);
  const [medicalSoldierSummary, setMedicalSoldierSummary] =
    useState<SecuritySummaryRow | null>(null);

  const openStatusDialog = (soldier: SecuritySummaryRow) => {
    setStatusSoldierId(String(soldier.id));
    setStatusSoldierSummary(soldier);
    setStatusValue(soldier.securityStatus || "غير متابع");
    setStatusNotes("");
    if (soldier.hasSecurityRecord) {
      securityService.getSecurityRecord(soldier.id).then((record) => {
        setStatusNotes(record.notes || "");
      }).catch(() => {
        /* keep notes empty */
      });
    }
  };

  const openMedicalDialog = (soldier: SecuritySummaryRow) => {
    setMedicalSoldierId(String(soldier.id));
    setMedicalSoldierSummary(soldier);
  };

  const handleSaveStatus = async () => {
    if (!statusSoldierId) return;

    try {
      await setSecurityStatus(statusSoldierId, statusValue, statusNotes);
      toast({ title: "تم تحديث الحالة الأمنية" });
      setStatusSoldierId(null);
      setStatusSoldierSummary(null);
      setSoldiersRefreshKey((current) => current + 1);
    } catch (err: any) {
      toast({
        title: "خطأ",
        description: err?.message || "تعذر تحديث الحالة الأمنية",
        variant: "destructive",
      });
    }
  };

  const getSoldierMedical = (soldierId: string) => ({
    visits: visits.filter(
      (visit) => String(visit.soldierId) === String(soldierId),
    ),
    dismissals: dismissals.filter(
      (dismissal) => String(dismissal.soldierId) === String(soldierId),
    ),
  });

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const medicalData = medicalSoldierId
    ? getSoldierMedical(medicalSoldierId)
    : null;

  return (
    <div className="min-h-screen bg-background flex" dir="rtl">
      <aside className="w-64 bg-card border-l border-border flex flex-col shrink-0 sticky top-0 h-screen">
        <div className="p-6 border-b border-border">
          <div className="flex items-center gap-3">
            <Shield className="w-8 h-8 text-primary" />
            <div>
              <h1 className="font-heading text-lg font-bold text-foreground">
                الأمن
              </h1>
              <p className="text-xs text-muted-foreground">
                المتابعة الأمنية للأفراد
              </p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {[
            { id: "soldiers" as const, label: "الجنود", icon: Users },
            { id: "medical" as const, label: "البيانات الطبية", icon: Stethoscope },
            { id: "stats" as const, label: "الإحصائيات", icon: BarChart3 },
            { id: "settings" as const, label: "الإعدادات", icon: Settings },
          ].map((item) => (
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
          <button
            onClick={() => navigate("/")}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-muted-foreground hover:bg-accent hover:text-foreground transition-all"
          >
            <Home className="w-5 h-5" />
            <span>الصفحة الرئيسية</span>
          </button>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-destructive hover:bg-destructive/10 transition-all"
          >
            <LogOut className="w-5 h-5" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 min-h-screen">
        <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-xl px-8 py-4 flex items-center justify-between">
          <h2 className="font-heading text-xl font-bold text-foreground flex items-center gap-2">
            {activeTab === "soldiers" ? (
              <>
                <Users className="w-5 h-5 text-primary" /> الجنود والحالة الأمنية
              </>
            ) : activeTab === "medical" ? (
              <>
                <Stethoscope className="w-5 h-5 text-primary" /> البيانات الطبية
                (عرض فقط)
              </>
            ) : activeTab === "settings" ? (
              <>
                <Settings className="w-5 h-5 text-primary" /> الإعدادات
              </>
            ) : (
              <>
                <BarChart3 className="w-5 h-5 text-primary" /> الإحصائيات الأمنية
              </>
            )}
          </h2>
          <PhaseSelector />
        </header>

        <div className="p-8">
          {activeTab === "soldiers" && (
            <SoldiersComponent
              refreshKey={soldiersRefreshKey}
              onDataChanged={() =>
                setSoldiersRefreshKey((current) => current + 1)
              }
              onOpenStatusDialog={openStatusDialog}
              onOpenMedicalDialog={openMedicalDialog}
            />
          )}

          {activeTab === "medical" && <MedicalComponent />}

          {activeTab === "stats" && <StatsComponent refreshKey={soldiersRefreshKey} />}

          {activeTab === "settings" && <SettingsPanel />}
        </div>
      </main>

      <Dialog
        open={!!statusSoldierId}
        onOpenChange={() => {
          setStatusSoldierId(null);
          setStatusSoldierSummary(null);
        }}
      >
        <DialogContent dir="rtl" className="max-w-md">
          <DialogHeader>
            <DialogTitle>تحديد الحالة الأمنية</DialogTitle>
          </DialogHeader>
          {statusSoldierSummary && (
            <div className="space-y-4">
              <div className="bg-muted/50 rounded-xl p-3 space-y-1">
                <p className="font-medium text-foreground">{statusSoldierSummary.name}</p>
                <p className="text-xs text-muted-foreground">
                  رقم عسكري: {statusSoldierSummary.militaryNumber} • {statusSoldierSummary.unit?.name || "—"}
                  • {statusSoldierSummary.governorate || "—"}
                </p>
              </div>
              <div>
                <label className="text-sm text-muted-foreground mb-2 block">
                  الحالة الأمنية
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(["متابع", "فحص", "غير متابع"] as SecurityStatus[]).map(
                    (status) => {
                      const config = statusConfig[status];
                      const Icon = config.icon;
                      return (
                        <button
                          key={status}
                          onClick={() => setStatusValue(status)}
                          className={`p-3 rounded-xl border-2 text-center text-sm font-medium transition-all ${
                            statusValue === status
                              ? `${config.color} border-current`
                              : "border-border text-muted-foreground hover:border-primary/30"
                          }`}
                        >
                          <Icon className="w-5 h-5 mx-auto mb-1" />
                          {status}
                        </button>
                      );
                    },
                  )}
                </div>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">ملاحظات</label>
                <textarea
                  value={statusNotes}
                  onChange={(e) => setStatusNotes(e.target.value)}
                  className="w-full mt-1 rounded-xl border border-input bg-background px-3 py-2 text-sm min-h-[80px] resize-none"
                  placeholder="أضف ملاحظات أمنية..."
                />
              </div>
              <Button onClick={handleSaveStatus} className="w-full">
                حفظ الحالة
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!medicalSoldierId}
        onOpenChange={() => {
          setMedicalSoldierId(null);
          setMedicalSoldierSummary(null);
        }}
      >
        <DialogContent dir="rtl" className="max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Stethoscope className="w-5 h-5 text-primary" /> البيانات الطبية
            </DialogTitle>
          </DialogHeader>
          {medicalSoldierSummary && medicalData && (
            <div className="space-y-4">
              <div className="bg-muted/50 rounded-xl p-3">
                <p className="font-medium text-foreground">{medicalSoldierSummary.name}</p>
                <p className="text-xs text-muted-foreground">
                  {medicalSoldierSummary.militaryNumber} • {medicalSoldierSummary.unit?.name || "—"}
                </p>
              </div>

              <div>
                <h4 className="text-sm font-medium text-foreground mb-2 flex items-center gap-1">
                  <FileText className="w-4 h-4 text-primary" /> الزيارات الطبية (
                  {medicalData.visits.length})
                </h4>
                {medicalData.visits.length > 0 ? (
                  <div className="space-y-2">
                    {medicalData.visits.map((visit) => (
                      <div
                        key={visit.id}
                        className="bg-card border border-border rounded-lg p-3 text-xs space-y-1"
                      >
                        <div className="flex justify-between">
                          <span className="font-medium text-foreground">{visit.clinic}</span>
                          <span className="text-muted-foreground">
                            {new Date(visit.date).toLocaleDateString("ar-EG")}
                          </span>
                        </div>
                        <p className="text-muted-foreground">التشخيص: {visit.diagnosis}</p>
                        <p className="text-muted-foreground">العلاج: {visit.treatment}</p>
                        {visit.notes && (
                          <p className="text-muted-foreground">ملاحظات: {visit.notes}</p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground bg-muted/30 rounded-lg p-3 text-center">
                    لا توجد زيارات طبية
                  </p>
                )}
              </div>

              <div>
                <h4 className="text-sm font-medium text-foreground mb-2 flex items-center gap-1">
                  <ShieldAlert className="w-4 h-4 text-primary" /> اللجنة العليا (
                  {medicalData.dismissals.length})
                </h4>
                {medicalData.dismissals.length > 0 ? (
                  <div className="space-y-2">
                    {medicalData.dismissals.map((dismissal) => (
                      <div
                        key={dismissal.id}
                        className="bg-card border border-border rounded-lg p-3 text-xs space-y-1"
                      >
                        <div className="flex justify-between">
                          <span className="font-medium text-foreground">
                            {dismissal.reason}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded ${dismissal.result === "غير لائق" ? "bg-destructive/15 text-destructive" : dismissal.result === "لائق" ? "bg-accent text-accent-foreground" : dismissal.result && dismissal.result !== "pending" ? "bg-muted text-foreground" : "bg-primary/15 text-primary"}`}
                          >
                            {!dismissal.result || dismissal.result === "pending"
                              ? "مُجدول"
                              : dismissal.result}
                          </span>
                        </div>
                        {dismissal.notes && (
                          <p className="text-muted-foreground">ملاحظات: {dismissal.notes}</p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground bg-muted/30 rounded-lg p-3 text-center">
                    لا توجد سجلات لجنة عليا
                  </p>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Security;
