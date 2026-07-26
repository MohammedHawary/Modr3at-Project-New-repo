import { ClipboardList } from "lucide-react";
import { CLINICS, clinicColors } from "./medical.shared";

const MedicalStatsTab = ({ statsData, statsLoading, clinicIcons }: any) => {
  return (
    <div className="space-y-6">
      {statsLoading && <p className="text-xs text-muted-foreground">جاري تحميل الإحصائيات...</p>}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-card border border-border rounded-2xl p-5 text-center">
          <p className="text-3xl font-bold text-primary">{statsData.todayVisits}</p>
          <p className="text-sm text-muted-foreground">كشوفات اليوم</p>
        </div>
        <div className="bg-card border border-border rounded-2xl p-5 text-center">
          <p className="text-3xl font-bold text-foreground">{statsData.totalVisits}</p>
          <p className="text-sm text-muted-foreground">إجمالي الكشوفات</p>
        </div>
        <div className="bg-card border border-border rounded-2xl p-5 text-center">
          <p className="text-3xl font-bold text-amber-500">{statsData.pendingDismissals}</p>
          <p className="text-sm text-muted-foreground">لجان رفت معلقة</p>
        </div>
        <div className="bg-card border border-border rounded-2xl p-5 text-center">
          <p className="text-3xl font-bold text-destructive">{statsData.todayDismissals}</p>
          <p className="text-sm text-muted-foreground">لجان رفت اليوم</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {CLINICS.filter((clinic) => clinic !== "لجنة عليا").map((clinic) => {
          const Icon = clinicIcons[clinic];
          return (
            <div key={clinic} className="bg-card border border-border rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-2">
                <Icon className={`w-5 h-5 ${clinicColors[clinic]}`} />
                <h4 className="font-bold">{clinic}</h4>
              </div>
              <p className="text-2xl font-bold">{statsData.byClinic[clinic] || 0}</p>
              <p className="text-xs text-muted-foreground">كشف</p>
            </div>
          );
        })}
        <div className="bg-card border border-border rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-2">
            <ClipboardList className="w-5 h-5 text-amber-500" />
            <h4 className="font-bold">اللجنة العليا</h4>
          </div>
          <div className="space-y-1 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">معلقة</span><span className="font-bold text-amber-500">{statsData.pendingDismissals}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">غير لائق (رفت)</span><span className="font-bold text-destructive">{statsData.approvedDismissals}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">لائق</span><span className="font-bold text-emerald-500">{statsData.rejectedDismissals}</span></div>
            {statsData.otherResults > 0 && <div className="flex justify-between"><span className="text-muted-foreground">أخرى</span><span className="font-bold text-foreground">{statsData.otherResults}</span></div>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MedicalStatsTab;
