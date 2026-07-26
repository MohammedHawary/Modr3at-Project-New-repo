import {
  AlertTriangle,
  Briefcase,
  ClipboardCheck,
  Crosshair,
  Dumbbell,
  GraduationCap,
  HandHeart,
  Heart,
  MapPin,
  Shield,
  User,
  UserCheck,
  Users,
  Warehouse,
} from "lucide-react";
import type { Unit } from "@/services/Admin/AdminUnitsService";
import type { Soldier } from "@/contexts/SoldiersContext";
import type { Phase } from "@/contexts/PhasesContext";
import type { AttendanceType } from "@/contexts/AttendanceContext";
import type { FitnessTest } from "@/contexts/FitnessContext";
import type { MedicalVisit, DismissalRecord } from "@/contexts/MedicalContext";
import type { ShootingTest, ShootingType } from "@/contexts/ShootingContext";
import { getGrade } from "@/contexts/ShootingContext";
import type { SecurityRecord } from "@/contexts/SecurityContext";
import type { PunishmentRecord } from "@/contexts/PunishmentsContext";
import type { LiteracyEnrollment } from "@/contexts/LiteracyContext";
import type { SocialRecord, SocialStatusType } from "@/contexts/SocialContext";
import type { Barracks } from "@/contexts/BarracksContext";
import type { Bathroom, CustomBrokenItem } from "@/contexts/ResourcesContext";
import StatsNumbersCustomizable, {
  type StatSectionData,
} from "@/components/leader/StatsNumbersCustomizable";

interface LeaderStatsNumbersTabProps {
  phases: Phase[];
  filterPhase: string;
  selectedPhaseId: string | null;
  filtered: Soldier[];
  attendanceTypes: AttendanceType[];
  getAttName: (id: number | null | undefined) => string;
  fitnessTests: FitnessTest[];
  securityRecords: SecurityRecord[];
  units: Unit[];
  shootingTests: ShootingTest[];
  shootingTypes: ShootingType[];
  visits: MedicalVisit[];
  dismissals: DismissalRecord[];
  barracks: Barracks[];
  bathrooms: Bathroom[];
  customItems: CustomBrokenItem[];
  litEnrollments: LiteracyEnrollment[];
  punishmentRecords: PunishmentRecord[];
  socialTypes: SocialStatusType[];
  socialRecords: SocialRecord[];
  statsEditMode: boolean;
}

const LeaderStatsNumbersTab = ({
  phases,
  filterPhase,
  selectedPhaseId,
  filtered,
  attendanceTypes,
  getAttName,
  fitnessTests,
  securityRecords,
  units,
  shootingTests,
  shootingTypes,
  visits,
  dismissals,
  barracks,
  bathrooms,
  customItems,
  litEnrollments,
  punishmentRecords,
  socialTypes,
  socialRecords,
  statsEditMode,
}: LeaderStatsNumbersTabProps) => {
  const selectedPhase = phases.find(
    (p) => p.id === (filterPhase || selectedPhaseId),
  );
  const expectedCount = selectedPhase?.expectedCount || 0;
  const arrivedCount = filtered.length;
  const remainingCount = Math.max(0, expectedCount - arrivedCount);
  const selectionTested = selectedPhase?.selectionTestedCount || 0;
  const selectionNotTested = Math.max(0, arrivedCount - selectionTested);

  const attendanceCounts = attendanceTypes.map((at) => ({
    name: at.name,
    color: at.color,
    affectsStrength: at.affectsStrength,
    count: filtered.filter((s) =>
      !at.parentId
        ? String(s.attendanceTypeId) === String(at.id) ||
          s.attendanceType?.id === String(at.id) ||
          getAttName(s.attendanceTypeId) === at.name ||
          s.attendanceType?.name === at.name
        : String(s.subAttendanceTypeId) === String(at.id) ||
          s.subAttendanceType?.id === String(at.id) ||
          s.subAttendanceType?.name === at.name ||
          s.secondaryAttendance === at.name,
    ).length,
  }));
  const presentCount = filtered.filter(
    (s) =>
      s.subAttendanceType?.name === "موجود بالطابور" ||
      s.secondaryAttendance === "موجود بالطابور",
  ).length;
  const effectiveStrength = presentCount;
  const absentCount = arrivedCount - effectiveStrength;

  const soldierFit = filtered
    .map((s) => {
      const tests = fitnessTests.filter((t) => t.soldierId === s.id);
      if (!tests.length) return null;
      const latest = tests.sort((a, b) => b.date.localeCompare(a.date))[0];
      return latest.overallPercent;
    })
    .filter(Boolean) as number[];
  const levelA = soldierFit.filter((p) => p >= 70).length;
  const levelB = soldierFit.filter((p) => p >= 50 && p < 70).length;
  const levelC = soldierFit.filter((p) => p < 50).length;

  const eco = { مرتفع: 0, متوسط: 0, منخفض: 0 } as Record<string, number>;
  filtered.forEach((s) => {
    if (s.economicStatus && eco[s.economicStatus] !== undefined)
      eco[s.economicStatus]++;
  });

  const mar = { أعزب: 0, متزوج: 0, أخرى: 0 } as Record<string, number>;
  filtered.forEach((s) => {
    mar[s.maritalStatus] = (mar[s.maritalStatus] || 0) + 1;
  });
  const marEntries = Object.entries(mar);

  const filteredIds = new Set(filtered.map((s) => s.id));
  const secMonitored = securityRecords.filter(
    (r) => r.status === "متابع" && filteredIds.has(r.soldierId),
  ).length;
  const secInspected = securityRecords.filter(
    (r) => r.status === "فحص" && filteredIds.has(r.soldierId),
  ).length;
  const secNotMonitored = filtered.length - secMonitored - secInspected;

  const shootingGradeLabels = [
    "ممتاز",
    "جيد جداً",
    "جيد",
    "مقبول",
    "ضعيف",
    "راسب",
  ];
  const shootingMatrix = shootingTypes.map((type) => {
    const perUnit = units.map((unit) => {
      const unitSoldierIds = filtered
        .filter((s) => String(s.unitId) === String(unit.id))
        .map((s) => String(s.id));
      const buckets: Record<string, number> = {};
      shootingGradeLabels.forEach((grade) => {
        buckets[grade] = 0;
      });

      unitSoldierIds.forEach((soldierId) => {
        const soldierTypeTests = shootingTests
          .filter(
            (test) =>
              String(test.soldierId) === soldierId &&
              String(test.shootingTypeId) === String(type.id),
          )
          .sort((a, b) => b.date.localeCompare(a.date));
        if (!soldierTypeTests.length) return;
        const latest = soldierTypeTests[0];
        const grade = getGrade(latest.score, type);
        buckets[shootingGradeLabels.includes(grade) ? grade : "راسب"]++;
      });

      return { unit, buckets };
    });
    return { type, perUnit };
  });

  const rel = { مسلم: 0, مسيحى: 0 } as Record<string, number>;
  filtered.forEach((s) => {
    rel[s.religion] = (rel[s.religion] || 0) + 1;
  });
  const relEntries = Object.entries(rel);

  const govs = {} as Record<string, number>;
  filtered.forEach((s) => {
    if (s.governorate) govs[s.governorate] = (govs[s.governorate] || 0) + 1;
  });
  const govsSorted = Object.entries(govs).sort((a, b) => b[1] - a[1]);

  const filteredSoldierIds = new Set(filtered.map((s) => s.id));
  const relevantVisits = visits.filter((v) =>
    filteredSoldierIds.has(v.soldierId),
  );
  const relevantDismissals = dismissals.filter((d) =>
    filteredSoldierIds.has(d.soldierId),
  );
  const uniqueDates = new Set(relevantVisits.map((v) => v.date));
  const dayCount = uniqueDates.size || 1;
  const avgVisits = (relevantVisits.length / dayCount).toFixed(1);
  const extClinic = relevantVisits.filter((v) => v.clinic === "خارجية").length;
  const emergency = relevantVisits.filter((v) => v.clinic === "طوارئ").length;
  const totalCommittee = relevantDismissals.length;
  const pendingCommittee = relevantDismissals.filter(
    (d) => !d.result || d.result === "pending",
  ).length;
  const dismissed = relevantDismissals.filter(
    (d) => d.result === "غير لائق",
  ).length;

  const allSubUnits = units.flatMap((u) => u.subUnits || []);
  const relevantBarracks = barracks.filter((b) => {
    const sub = allSubUnits.find((s) => s.id === b.subUnitId);
    if (!sub) return false;
    return filtered.some((soldier) => soldier.subUnitId === sub.id);
  });
  const totalBeds = relevantBarracks.reduce((s, b) => s + b.capacity, 0);
  const brokenBeds = relevantBarracks.reduce((s, b) => s + b.brokenBeds, 0);
  const workingBeds = totalBeds - brokenBeds;
  const totalLockers = relevantBarracks.reduce((s, b) => s + b.capacity, 0);
  const brokenLockers = relevantBarracks.reduce(
    (s, b) => s + b.brokenLockers,
    0,
  );
  const workingLockers = totalLockers - brokenLockers;

  const relevantBathrooms = bathrooms.filter((b) => {
    const sub = allSubUnits.find((s) => s.id === b.subUnitId);
    if (!sub) return false;
    return filtered.some((soldier) => soldier.subUnitId === sub.id);
  });
  const totalToilets = relevantBathrooms.reduce(
    (s, b) => s + b.toilets.total,
    0,
  );
  const brokenToilets = relevantBathrooms.reduce(
    (s, b) => s + b.toilets.broken,
    0,
  );
  const totalUrinals = relevantBathrooms.reduce(
    (s, b) => s + b.urinals.total,
    0,
  );
  const brokenUrinals = relevantBathrooms.reduce(
    (s, b) => s + b.urinals.broken,
    0,
  );
  const totalSinks = relevantBathrooms.reduce((s, b) => s + b.sinks.total, 0);
  const brokenSinks = relevantBathrooms.reduce((s, b) => s + b.sinks.broken, 0);

  const relevantCustomItems = customItems.filter((c) => {
    const sub = allSubUnits.find((s) => s.id === c.subUnitId);
    if (!sub) return false;
    return filtered.some((soldier) => soldier.subUnitId === sub.id);
  });
  const totalCustomWorking = relevantCustomItems.reduce(
    (s, c) => s + (c.total - c.broken),
    0,
  );
  const totalCustomBroken = relevantCustomItems.reduce(
    (s, c) => s + c.broken,
    0,
  );

  const enrolledLiteracyIds = new Set(litEnrollments.map((e) => e.soldierId));
  const totalEnrolled = filtered.filter((s) =>
    enrolledLiteracyIds.has(s.id),
  ).length;
  const litStatusActive = litEnrollments.filter(
    (e) => filteredSoldierIds.has(e.soldierId) && e.status === "ملتحق",
  ).length;
  const litStatusGraduated = litEnrollments.filter(
    (e) => filteredSoldierIds.has(e.soldierId) && e.status === "متخرج",
  ).length;
  const litStatusDropped = litEnrollments.filter(
    (e) => filteredSoldierIds.has(e.soldierId) && e.status === "منسحب",
  ).length;

  const totalPunishments = punishmentRecords.filter((p) =>
    filteredSoldierIds.has(p.soldierId),
  ).length;
  const soldiersWithPunishments = new Set(
    punishmentRecords
      .filter((p) => filteredSoldierIds.has(p.soldierId))
      .map((p) => p.soldierId),
  ).size;
  const punishmentTypes = {} as Record<string, number>;
  punishmentRecords
    .filter((p) => filteredSoldierIds.has(p.soldierId))
    .forEach((p) => {
      punishmentTypes[p.punishmentType] =
        (punishmentTypes[p.punishmentType] || 0) + 1;
    });
  const punishmentTypeEntries = Object.entries(punishmentTypes).sort(
    (a, b) => b[1] - a[1],
  );

  const socialByType: Record<string, number> = {};
  socialTypes.forEach((t) => {
    socialByType[t.name] = 0;
  });
  const filteredSocialIds = new Set<string>();
  socialRecords.forEach((r) => {
    if (!filteredSoldierIds.has(r.soldierId)) return;
    const t = socialTypes.find((st) => st.id === r.statusTypeId);
    if (!t) return;
    socialByType[t.name] = (socialByType[t.name] || 0) + 1;
    filteredSocialIds.add(r.soldierId);
  });

  const statsSections: StatSectionData[] = [
    {
      id: "attendance",
      title: "التمامات",
      icon: UserCheck,
      cards: [
        { label: "مقرر الوصول", value: expectedCount, color: "text-primary" },
        { label: "تم الوصول", value: arrivedCount },
        { label: "متبقي", value: remainingCount, color: "text-destructive" },
        {
          label: "القوة الفعلية",
          value: effectiveStrength,
          color: "text-primary",
        },
        { label: "حاضر", value: presentCount },
        ...attendanceCounts.map((at) => ({ label: at.name, value: at.count })),
      ],
    },
    {
      id: "fitness",
      title: "مستويات اختبار اللياقة",
      icon: Dumbbell,
      cards: [
        { label: "مستوى أ", value: levelA },
        { label: "مستوى ب", value: levelB },
        { label: "مستوى ج", value: levelC },
      ],
    },
    {
      id: "economic",
      title: "الحالة الاقتصادية",
      icon: Briefcase,
      cards: Object.entries(eco).map(([k, v]) => ({ label: k, value: v })),
    },
    {
      id: "marital",
      title: "الحالة الاجتماعية",
      icon: Users,
      cards: marEntries.map(([k, v]) => ({ label: k, value: v })),
    },
    {
      id: "selection-tests",
      title: "اختبارات الانتقاء",
      icon: ClipboardCheck,
      cards: [
        {
          label: "اختبر الانتقاء",
          value: selectionTested,
          color: "text-primary",
        },
        {
          label: "لم يختبر الانتقاء",
          value: selectionNotTested,
          color: "text-destructive",
        },
      ],
    },
    {
      id: "security",
      title: "المواقف الأمنية",
      icon: Shield,
      cards: [
        { label: "غير متابع", value: secNotMonitored },
        { label: "متابع", value: secMonitored, color: "text-destructive" },
        { label: "فحص", value: secInspected, color: "text-primary" },
      ],
    },
    {
      id: "medical",
      title: "الموقف الطبي للمستجدين",
      icon: Heart,
      cards: [
        { label: "متوسط الزيارات", value: avgVisits },
        { label: "العيادات الخارجية", value: extClinic },
        { label: "الطوارئ", value: emergency },
        { label: "إجمالي اللجنة العليا", value: totalCommittee },
        { label: "منتظر لجنة عليا", value: pendingCommittee },
        { label: "الرفت", value: dismissed },
      ],
    },
    {
      id: "shooting",
      title: "نتائج الرماية",
      icon: Crosshair,
      cards: [],
      customContent: (
        <div className="overflow-x-auto rounded-xl border border-border">
          <table dir="rtl" className="w-full text-center text-xs border-collapse">
            <thead>
              <tr className="bg-muted/50">
                <th
                  rowSpan={2}
                  className="border border-border p-2 font-bold text-foreground sticky right-0 bg-muted/50 min-w-[110px]"
                >
                  نوع الرماية
                </th>
                {units.map((unit) => (
                  <th
                    key={unit.id}
                    colSpan={shootingGradeLabels.length}
                    className="border border-border p-2 font-bold text-primary"
                  >
                    {unit.name}
                  </th>
                ))}
              </tr>
              <tr className="bg-muted/30">
                {units.map((unit) =>
                  shootingGradeLabels.map((grade) => (
                    <th
                      key={`${unit.id}-${grade}`}
                      className="border border-border p-1.5 font-semibold text-muted-foreground text-[11px]"
                    >
                      {grade}
                    </th>
                  )),
                )}
              </tr>
            </thead>
            <tbody>
              {shootingMatrix.length === 0 ? (
                <tr>
                  <td
                    colSpan={1 + units.length * shootingGradeLabels.length}
                    className="p-4 text-muted-foreground"
                  >
                    لا توجد أنواع رماية
                  </td>
                </tr>
              ) : (
                shootingMatrix.map(({ type, perUnit }) => (
                  <tr key={type.id} className="hover:bg-primary/5">
                    <td className="border border-border p-2 font-bold text-foreground sticky right-0 bg-card">
                      {type.name}
                    </td>
                    {perUnit.map(({ unit, buckets }) =>
                      shootingGradeLabels.map((grade) => (
                        <td
                          key={`${type.id}-${unit.id}-${grade}`}
                          className={`border border-border p-1.5 ${
                            buckets[grade] > 0
                              ? "font-bold text-foreground"
                              : "text-muted-foreground/60"
                          }`}
                        >
                          {buckets[grade] || ""}
                        </td>
                      )),
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ),
    },
    {
      id: "resources",
      title: "الموارد والمرافق",
      icon: Warehouse,
      cards: [
        { label: "سراير صالحة", value: workingBeds, color: "text-emerald-600" },
        { label: "سراير معطلة", value: brokenBeds, color: "text-destructive" },
        {
          label: "دواليب صالحة",
          value: workingLockers,
          color: "text-emerald-600",
        },
        {
          label: "دواليب معطلة",
          value: brokenLockers,
          color: "text-destructive",
        },
        {
          label: "مراحيض صالحة",
          value: totalToilets - brokenToilets,
          color: "text-emerald-600",
        },
        {
          label: "مراحيض معطلة",
          value: brokenToilets,
          color: "text-destructive",
        },
        {
          label: "مباول صالحة",
          value: totalUrinals - brokenUrinals,
          color: "text-emerald-600",
        },
        {
          label: "مباول معطلة",
          value: brokenUrinals,
          color: "text-destructive",
        },
        {
          label: "أحواض صالحة",
          value: totalSinks - brokenSinks,
          color: "text-emerald-600",
        },
        { label: "أحواض معطلة", value: brokenSinks, color: "text-destructive" },
        {
          label: "أعطال أخرى (صالح)",
          value: totalCustomWorking,
          color: "text-emerald-600",
        },
        {
          label: "أعطال أخرى (تالف)",
          value: totalCustomBroken,
          color: "text-destructive",
        },
      ],
    },
    {
      id: "literacy",
      title: "محو الأمية",
      icon: GraduationCap,
      cards: [
        {
          label: "إجمالي المسجلين",
          value: totalEnrolled,
          color: "text-primary",
        },
        {
          label: "ملتحق حالياً",
          value: litStatusActive,
          color: "text-emerald-600",
        },
        { label: "متخرج", value: litStatusGraduated, color: "text-sky-600" },
        { label: "منسحب", value: litStatusDropped, color: "text-amber-600" },
      ],
    },
    {
      id: "punishments",
      title: "الجزاءات",
      icon: AlertTriangle,
      cards: [
        {
          label: "إجمالي الجزاءات",
          value: totalPunishments,
          color: "text-destructive",
        },
        {
          label: "جنود حصلوا على جزاء",
          value: soldiersWithPunishments,
          color: "text-amber-600",
        },
        ...punishmentTypeEntries.map(([k, v]) => ({ label: k, value: v })),
      ],
    },
    {
      id: "socialCases",
      title: "المواقف الاجتماعية والاقتصادية",
      icon: HandHeart,
      cards: [
        {
          label: "إجمالي السجلات",
          value: Object.values(socialByType).reduce((a, b) => a + b, 0),
          color: "text-rose-500",
        },
        {
          label: "جنود لهم سجل",
          value: filteredSocialIds.size,
          color: "text-amber-600",
        },
        ...Object.entries(socialByType).map(([k, v]) => ({
          label: k,
          value: v,
        })),
      ],
    },
    {
      id: "religion",
      title: "الديانة",
      icon: User,
      cards: relEntries.map(([k, v]) => ({ label: k, value: v })),
    },
    {
      id: "govs",
      title: "توزيع المحافظات",
      icon: MapPin,
      cards: govsSorted.map(([k, v]) => ({ label: k, value: v })),
    },
  ];

  return (
    <StatsNumbersCustomizable
      sections={statsSections}
      editMode={statsEditMode}
    />
  );
};

export default LeaderStatsNumbersTab;
