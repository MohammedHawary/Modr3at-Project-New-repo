import { AlertTriangle, Crosshair, Download, Dumbbell, Heart, Shield, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getGrade } from "@/contexts/ShootingContext";

interface LeaderReportsTabProps {
  filtered: any[];
  visits: any[];
  fitnessTests: any[];
  shootingTests: any[];
  shootingTypes: any[];
  securityRecords: any[];
  punishmentRecords: any[];
  getUnitName: (id: any) => string;
  getSubUnitName: (unitId: any, subUnitId: any) => string;
  getBarracksName: (id: any) => string;
  getAttName: (id: any) => string;
  getPhaseName: (id: any) => string;
  exportExcel: (rows: any[], filename: string) => void;
  exportWord: (rows: any[], filename: string, title: string) => void;
}

const LeaderReportsTab = ({
  filtered,
  visits,
  fitnessTests,
  shootingTests,
  shootingTypes,
  securityRecords,
  punishmentRecords,
  getUnitName,
  getSubUnitName,
  getBarracksName,
  getAttName,
  getPhaseName,
  exportExcel,
  exportWord,
}: LeaderReportsTabProps) => {
  const reports = [
    {
      title: "تقرير الجنود الشامل",
      desc: "كل بيانات الجنود المفلترة في ملف واحد",
      icon: Users,
      color: "text-primary bg-primary/10",
      build: () =>
        filtered.map((s, i) => ({
          م: String(i + 1),
          الاسم: s.name,
          "الرقم العسكري": s.militaryNumber,
          "رقم السجل": s.registryNumber,
          الوحدة: getUnitName(s.unitId),
          الجناح: getSubUnitName(s.unitId, s.subUnitId),
          العنبر: getBarracksName(s.barracksId),
          السلاح: s.weapon,
          التخصص: s.specialization,
          الديانة: s.religion,
          المحافظة: s.governorate,
          "الحالة الاجتماعية": s.maritalStatus,
          "الحالة الاقتصادية": s.economicStatus || "",
          "التمام الرئيسي": getAttName(s.attendanceTypeId) || "",
          "التمام الفرعي": s.secondaryAttendance || "",
          الدفعة: getPhaseName(s.phaseId),
        })),
      filename: "تقرير_الجنود_الشامل",
    },
    {
      title: "تقرير الزيارات الطبية",
      desc: "جميع الزيارات الطبية المسجلة",
      icon: Heart,
      color: "text-red-500 bg-red-500/10",
      build: () => {
        const ids = new Set(filtered.map((s) => s.id));
        return visits
          .filter((v) => ids.has(v.soldierId))
          .map((v, i) => {
            const s = filtered.find((soldier) => soldier.id === v.soldierId);
            return {
              م: String(i + 1),
              الاسم: s?.name || "",
              "الرقم العسكري": s?.militaryNumber || "",
              العيادة: v.clinic,
              التاريخ: v.date,
              التشخيص: v.diagnosis,
              العلاج: v.treatment,
              ملاحظات: v.notes || "",
            };
          });
      },
      filename: "تقرير_الزيارات_الطبية",
    },
    {
      title: "تقرير اللياقة",
      desc: "نتائج اختبارات اللياقة البدنية",
      icon: Dumbbell,
      color: "text-emerald-600 bg-emerald-500/10",
      build: () => {
        const ids = new Set(filtered.map((s) => s.id));
        return fitnessTests
          .filter((t) => ids.has(t.soldierId))
          .map((t, i) => {
            const s = filtered.find((soldier) => soldier.id === t.soldierId);
            return {
              م: String(i + 1),
              الاسم: s?.name || "",
              "الرقم العسكري": s?.militaryNumber || "",
              التاريخ: t.date,
              الضغط: String(t.pushUps),
              البطن: String(t.sitUps),
              العقلة: String(t.pullUps),
              "الجري (ثانية)": String(t.runTimeSeconds),
              "النسبة %": String(t.overallPercent ?? ""),
            };
          });
      },
      filename: "تقرير_اللياقة",
    },
    {
      title: "تقرير الرماية",
      desc: "نتائج اختبارات الرماية والتقديرات",
      icon: Crosshair,
      color: "text-sky-600 bg-sky-500/10",
      build: () => {
        const ids = new Set(filtered.map((s) => s.id));
        return shootingTests
          .filter((t) => ids.has(t.soldierId))
          .map((t, i) => {
            const s = filtered.find((soldier) => soldier.id === t.soldierId);
            const type = shootingTypes.find((st) => st.id === t.shootingTypeId);
            return {
              م: String(i + 1),
              الاسم: s?.name || "",
              "الرقم العسكري": s?.militaryNumber || "",
              النوع: type?.name || "",
              التاريخ: t.date,
              الدرجة: String(t.score),
              التقييم: type ? getGrade(t.score, type) : "",
            };
          });
      },
      filename: "تقرير_الرماية",
    },
    {
      title: "تقرير الأمن",
      desc: "حالة المتابعة الأمنية لكل جندي",
      icon: Shield,
      color: "text-amber-600 bg-amber-500/10",
      build: () =>
        filtered.map((s, i) => {
          const rec = securityRecords.find((r) => r.soldierId === s.id);
          return {
            م: String(i + 1),
            الاسم: s.name,
            "الرقم العسكري": s.militaryNumber,
            الوحدة: getUnitName(s.unitId),
            "الحالة الأمنية": rec?.status || "غير متابع",
            ملاحظات: rec?.notes || "",
          };
        }),
      filename: "تقرير_الأمن",
    },
    {
      title: "تقرير الجزاءات",
      desc: "سجل الجزاءات التأديبية",
      icon: AlertTriangle,
      color: "text-destructive bg-destructive/10",
      build: () => {
        const ids = new Set(filtered.map((s) => s.id));
        return punishmentRecords
          .filter((p) => ids.has(p.soldierId))
          .map((p, i) => {
            const s = filtered.find((soldier) => soldier.id === p.soldierId);
            return {
              م: String(i + 1),
              الاسم: s?.name || "",
              "الرقم العسكري": s?.militaryNumber || "",
              النوع: p.punishmentType,
              السبب: p.reason,
              التاريخ: p.date,
              ملاحظات: p.notes || "",
            };
          });
      },
      filename: "تقرير_الجزاءات",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {reports.map((r, i) => (
        <div
          key={i}
          className="bg-card border border-border rounded-2xl p-6 hover:border-primary/40 hover:shadow-lg transition-all group"
        >
          <div className={`w-12 h-12 rounded-xl ${r.color} flex items-center justify-center mb-4`}>
            <r.icon className="w-6 h-6" />
          </div>
          <h3 className="font-heading font-bold text-foreground mb-1">{r.title}</h3>
          <p className="text-xs text-muted-foreground mb-4">{r.desc}</p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 flex-1"
              onClick={() => exportExcel(r.build(), r.filename)}
            >
              <Download className="w-3.5 h-3.5" />
              Excel
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 flex-1"
              onClick={() => exportWord(r.build(), r.filename, r.title)}
            >
              <Download className="w-3.5 h-3.5" />
              Word
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default LeaderReportsTab;
