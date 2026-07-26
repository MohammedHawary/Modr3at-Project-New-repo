import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart as RPieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const COLORS = [
  "hsl(var(--primary))",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#06b6d4",
  "#ec4899",
  "#84cc16",
];

interface LeaderStatsChartsTabProps {
  filtered: any[];
  phases: any[];
  filterPhase: string;
  selectedPhaseId: string | null;
  attendanceTypes: any[];
  getAttName: (id: any) => string;
  fitnessTests: any[];
  securityRecords: any[];
  visits: any[];
  punishmentRecords: any[];
  litEnrollments: any[];
  units: any[];
  shootingTests: any[];
  barracks: any[];
  statsData: {
    byUnit: { name: string; value: number }[];
    byGov: { name: string; value: number }[];
    byWeapon: { name: string; value: number }[];
    bySpec: { name: string; value: number }[];
    byReligion: { name: string; value: number }[];
    byMarital: { name: string; value: number }[];
    byEconomic: { name: string; value: number }[];
  };
}

const LeaderStatsChartsTab = ({
  filtered,
  phases,
  filterPhase,
  selectedPhaseId,
  attendanceTypes,
  getAttName,
  fitnessTests,
  securityRecords,
  visits,
  punishmentRecords,
  litEnrollments,
  units,
  shootingTests,
  barracks,
  statsData,
}: LeaderStatsChartsTabProps) => {
  const filteredIds = new Set(filtered.map((s) => s.id));
  const selectedPhase = phases.find((p) => p.id === (filterPhase || selectedPhaseId));
  const expectedCount = selectedPhase?.expectedCount || 0;
  const arrivedCount = filtered.length;
  const remainingCount = Math.max(0, expectedCount - arrivedCount);

  const attData = attendanceTypes
    .map((at) => ({
      name: at.name,
      value: filtered.filter((s) =>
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
    }))
    .filter((d) => d.value > 0);
  const effectiveStrength = filtered.filter(
    (s) => s.subAttendanceType?.name === "موجود بالطابور" || s.secondaryAttendance === "موجود بالطابور",
  ).length;
  const absentCount = arrivedCount - effectiveStrength;

  const fitVals = filtered
    .map((s) => {
      const t = fitnessTests
        .filter((x) => x.soldierId === s.id)
        .sort((a, b) => b.date.localeCompare(a.date))[0];
      return t?.overallPercent;
    })
    .filter((x): x is number => typeof x === "number");
  const fitData = [
    { name: "ممتاز (A)", value: fitVals.filter((p) => p >= 70).length },
    { name: "جيد (B)", value: fitVals.filter((p) => p >= 50 && p < 70).length },
    { name: "ضعيف (C)", value: fitVals.filter((p) => p < 50).length },
    { name: "بدون اختبار", value: arrivedCount - fitVals.length },
  ].filter((d) => d.value > 0);

  const secMonitored = securityRecords.filter(
    (r) => r.status === "متابع" && filteredIds.has(r.soldierId),
  ).length;
  const secInspected = securityRecords.filter(
    (r) => r.status === "فحص" && filteredIds.has(r.soldierId),
  ).length;
  const secData = [
    { name: "متابع", value: secMonitored },
    { name: "فحص", value: secInspected },
    { name: "غير متابع", value: Math.max(0, arrivedCount - secMonitored - secInspected) },
  ].filter((d) => d.value > 0);

  const relVisits = visits.filter((v) => filteredIds.has(v.soldierId));
  const clinicMap: Record<string, number> = {};
  relVisits.forEach((v) => {
    clinicMap[v.clinic] = (clinicMap[v.clinic] || 0) + 1;
  });
  const medData = Object.entries(clinicMap).map(([name, value]) => ({ name, value }));

  const dateMap: Record<string, number> = {};
  relVisits.forEach((v) => {
    dateMap[v.date] = (dateMap[v.date] || 0) + 1;
  });
  const medTimeline = Object.entries(dateMap)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-30)
    .map(([date, value]) => ({ name: date.slice(5), value }));

  const relPun = punishmentRecords.filter((p) => filteredIds.has(p.soldierId));
  const punMap: Record<string, number> = {};
  relPun.forEach((p) => {
    punMap[p.punishmentType] = (punMap[p.punishmentType] || 0) + 1;
  });
  const punData = Object.entries(punMap)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  const litData = [
    {
      name: "ملتحق",
      value: litEnrollments.filter((e) => filteredIds.has(e.soldierId) && e.status === "ملتحق").length,
    },
    {
      name: "متخرج",
      value: litEnrollments.filter((e) => filteredIds.has(e.soldierId) && e.status === "متخرج").length,
    },
    {
      name: "منسحب",
      value: litEnrollments.filter((e) => filteredIds.has(e.soldierId) && e.status === "منسحب").length,
    },
  ].filter((d) => d.value > 0);

  const shootData = units
    .map((u) => {
      const unitSoldierIds = new Set(filtered.filter((s) => s.unitId === u.id).map((s) => s.id));
      const tests = shootingTests.filter((t) => unitSoldierIds.has(t.soldierId));
      const avg = tests.length
        ? +(tests.reduce((s, t) => s + t.score, 0) / tests.length).toFixed(2)
        : 0;
      return { name: u.name, value: avg };
    })
    .filter((d) => d.value > 0);

  const allSubUnits = units.flatMap((u) => u.subUnits || []);
  const relB = barracks.filter((b) =>
    allSubUnits.find(
      (s) => s.id === b.subUnitId && filtered.some((sd) => sd.subUnitId === s.id),
    ),
  );
  const totalBeds = relB.reduce((s, b) => s + b.capacity, 0);
  const brokenBeds = relB.reduce((s, b) => s + b.brokenBeds, 0);
  const brokenLockers = relB.reduce((s, b) => s + b.brokenLockers, 0);
  const resData = [
    { name: "سراير صالحة", value: totalBeds - brokenBeds },
    { name: "سراير معطلة", value: brokenBeds },
    { name: "دواليب صالحة", value: totalBeds - brokenLockers },
    { name: "دواليب معطلة", value: brokenLockers },
  ].filter((d) => d.value > 0);

  const arrivalData =
    expectedCount > 0
      ? [
          { name: "تم الوصول", value: arrivedCount },
          { name: "متبقي", value: remainingCount },
        ]
      : [];
  const strengthData = [
    { name: "قوة فعلية", value: effectiveStrength },
    { name: "غائب يؤثر", value: absentCount },
  ];

  const charts: {
    title: string;
    items: { name: string; value: number }[];
    type: "bar" | "pie" | "line" | "donut";
  }[] = [
    ...(arrivalData.length ? [{ title: "نسبة الوصول", items: arrivalData, type: "donut" as const }] : []),
    { title: "القوة الفعلية", items: strengthData, type: "donut" },
    { title: "التمام التفصيلي", items: attData, type: "pie" },
    { title: "مستويات اللياقة", items: fitData, type: "donut" },
    { title: "الحالة الأمنية", items: secData, type: "pie" },
    { title: "زيارات العيادات", items: medData, type: "bar" },
    ...(medTimeline.length > 1
      ? [{ title: "زيارات الطب اليومية (آخر 30)", items: medTimeline, type: "line" as const }]
      : []),
    ...(punData.length ? [{ title: "أنواع الجزاءات", items: punData, type: "bar" as const }] : []),
    { title: "محو الأمية", items: litData, type: "donut" },
    ...(shootData.length
      ? [{ title: "متوسط الرماية لكل وحدة", items: shootData, type: "bar" as const }]
      : []),
    { title: "حالة الموارد (سكن)", items: resData, type: "pie" },
    { title: "توزيع الوحدات", items: statsData.byUnit, type: "bar" },
    { title: "المحافظات (أعلى 10)", items: statsData.byGov.slice(0, 10), type: "bar" },
    { title: "الأسلحة", items: statsData.byWeapon, type: "bar" },
    { title: "التخصصات (أعلى 10)", items: statsData.bySpec.slice(0, 10), type: "bar" },
    { title: "الديانة", items: statsData.byReligion, type: "donut" },
    { title: "الحالة الاجتماعية", items: statsData.byMarital, type: "donut" },
    { title: "الحالة الاقتصادية", items: statsData.byEconomic, type: "donut" },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
      {charts.map((chart, idx) => (
        <div key={idx} className="bg-card border border-border rounded-xl overflow-hidden">
          <div className="px-3 py-2 border-b border-border bg-muted/30">
            <h3 className="font-heading text-xs font-bold text-foreground">{chart.title}</h3>
          </div>
          <div className="p-2 h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              {chart.type === "pie" || chart.type === "donut" ? (
                <RPieChart>
                  <Pie
                    data={chart.items}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={70}
                    innerRadius={chart.type === "donut" ? 38 : 0}
                    label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {chart.items.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ fontSize: 11, direction: "rtl" }} />
                  <Legend wrapperStyle={{ fontSize: 10 }} iconSize={8} />
                </RPieChart>
              ) : chart.type === "line" ? (
                <LineChart data={chart.items} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" tick={{ fontSize: 9 }} />
                  <YAxis tick={{ fontSize: 9 }} width={28} />
                  <Tooltip contentStyle={{ fontSize: 11, direction: "rtl" }} />
                  <Line type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 2 }} />
                </LineChart>
              ) : (
                <BarChart data={chart.items} layout="vertical" margin={{ left: 0, right: 8, top: 4, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis type="number" tick={{ fontSize: 9 }} />
                  <YAxis type="category" dataKey="name" width={75} tick={{ fontSize: 10 }} />
                  <Tooltip contentStyle={{ fontSize: 11, direction: "rtl" }} />
                  <Bar dataKey="value" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>
      ))}
    </div>
  );
};

export default LeaderStatsChartsTab;
