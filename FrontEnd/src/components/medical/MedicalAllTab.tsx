import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Building2, Clock, Eye, Filter, Heart, Search, Stethoscope, Users, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import TablePagination from "@/components/TablePagination";
import { dashboardMedicalService, type DashboardMedicalSummaryResponse } from "@/services/Leader/DashboardMedicalService";
import { useMedicalSettings } from "@/contexts/MedicalSettingsContext";
import { selectClass } from "./medical.shared";

type PendingClinicFilter = "" | "committee" | "external";

const emptySummary: DashboardMedicalSummaryResponse = {
  data: [],
  meta: {
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
    hasPreviousPage: false,
    hasNextPage: false,
  },
  stats: {
    soldiersWithRecords: 0,
    totalVisits: 0,
    totalDismissals: 0,
    pendingCount: 0,
    pendingExternalCount: 0,
    clinics: { internal: 0, external: 0, emergency: 0, committee: 0 },
  },
};

const formatMedicalDate = (date: string | null) => {
  if (!date) return "";
  return new Date(date).toLocaleDateString("ar-EG", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
};

const clinicDateSourceLabels = {
  visit: "زيارة",
  referral: "تحويل",
  committee: "لجنة",
} as const;

const clinicDefs = [
  {
    key: "internal" as const,
    label: "داخلية",
    icon: Stethoscope,
    colorClass: "text-blue-500",
    bgClass: "bg-blue-500/10 border-blue-500/20",
  },
  {
    key: "external" as const,
    label: "خارجية",
    icon: Building2,
    colorClass: "text-emerald-500",
    bgClass: "bg-emerald-500/10 border-emerald-500/20",
  },
  {
    key: "emergency" as const,
    label: "طوارئ",
    icon: AlertTriangle,
    colorClass: "text-red-500",
    bgClass: "bg-red-500/10 border-red-500/20",
  },
  {
    key: "committee" as const,
    label: "لجنة عليا",
    icon: Clock,
    colorClass: "text-amber-500",
    bgClass: "bg-amber-500/10 border-amber-500/20",
  },
];

const MedicalAllTab = ({
  searchQuery,
  setSearchQuery,
  page,
  setPage,
  pageSize,
  setPageSize,
  allUnitFilter,
  setAllUnitFilter,
  allClinicFilter,
  setAllClinicFilter,
  units,
  selectedPhaseId,
  setHistorySoldierId,
}: any) => {
  const { settings } = useMedicalSettings();
  const [summary, setSummary] = useState<DashboardMedicalSummaryResponse>(emptySummary);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [specialtyFilter, setSpecialtyFilter] = useState("");
  const [hospitalFilter, setHospitalFilter] = useState("");
  const [pendingClinic, setPendingClinic] = useState<PendingClinicFilter>("");
  const summaryRef = useRef<DashboardMedicalSummaryResponse | null>(null);

  useEffect(() => {
    let cancelled = false;
    const isInitialFetch = summaryRef.current === null;

    const loadSummary = (silent: boolean) => {
      if (!silent) {
        setLoading(true);
        setError(null);
      }

      dashboardMedicalService
        .getSummary({
          page,
          limit: pageSize,
          phaseId: selectedPhaseId,
          unitId: allUnitFilter || undefined,
          clinic: allClinicFilter || undefined,
          specialty: specialtyFilter || undefined,
          hospital: hospitalFilter || undefined,
          pendingClinic: pendingClinic || undefined,
          search: searchQuery || undefined,
          sortBy: "totalVisits",
          sortOrder: "desc",
        })
        .then((response) => {
          if (cancelled) return;
          const nextJson = JSON.stringify(response);
          const currentJson = JSON.stringify(summaryRef.current);
          if (nextJson !== currentJson) {
            summaryRef.current = response;
            setSummary(response);
          }
        })
        .catch((loadError) => {
          if (cancelled) return;
          if (!silent) {
            summaryRef.current = null;
            setSummary(emptySummary);
            setError(loadError instanceof Error ? loadError.message : "فشل تحميل البيانات الطبية");
          }
        })
        .finally(() => {
          if (!cancelled && !silent) setLoading(false);
        });
    };

    loadSummary(!isInitialFetch);
    const intervalId = window.setInterval(() => loadSummary(true), 5000);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [allClinicFilter, allUnitFilter, hospitalFilter, page, pageSize, pendingClinic, searchQuery, selectedPhaseId, specialtyFilter]);

  const resetFilters = () => {
    setAllUnitFilter("");
    setAllClinicFilter("");
    setSpecialtyFilter("");
    setHospitalFilter("");
    setPendingClinic("");
    setSearchQuery("");
    setPage(1);
  };

  const cards = [
    { label: "جنود لديهم سجلات", value: summary.stats.soldiersWithRecords, icon: Users, color: "text-primary" },
    { label: "إجمالي طوارئ", value: summary.stats.clinics.emergency, icon: Heart, color: "text-red-500" },
    {
      label: "منتظر لجنة عليا",
      value: summary.stats.pendingCount,
      icon: Clock,
      color: "text-primary",
      subtitle: "بدون نتيجة",
      filterKey: "committee" as const,
    },
    {
      label: "منتظر عيادة خارجية",
      value: summary.stats.pendingExternalCount,
      icon: Building2,
      color: "text-emerald-500",
      subtitle: "بدون نتيجة",
      filterKey: "external" as const,
    },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((card) => {
          const isFilterCard = "filterKey" in card;
          const isActiveFilter = isFilterCard && pendingClinic === card.filterKey;

          return (
            <div
              key={card.label}
              role={isFilterCard ? "button" : undefined}
              tabIndex={isFilterCard ? 0 : undefined}
              className={`relative overflow-hidden bg-card border rounded-2xl p-5 hover:border-primary/30 transition-all group ${isActiveFilter ? "border-primary ring-2 ring-primary/20" : "border-border"} ${isFilterCard ? "cursor-pointer" : ""}`}
              onClick={() => {
                if (!isFilterCard) return;
                setPendingClinic(isActiveFilter ? "" : card.filterKey);
                setPage(1);
              }}
              onKeyDown={(event) => {
                if (!isFilterCard || (event.key !== "Enter" && event.key !== " ")) return;
                event.preventDefault();
                setPendingClinic(isActiveFilter ? "" : card.filterKey);
                setPage(1);
              }}
            >
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <p className="text-3xl font-bold font-heading text-foreground">{card.value}</p>
                  <p className="text-sm font-medium text-muted-foreground">{card.label}</p>
                  {card.subtitle && <p className="text-xs text-muted-foreground/70">{card.subtitle}</p>}
                </div>
                <div className={`p-3 rounded-xl ${card.color} bg-opacity-15`}>
                  <card.icon className="w-6 h-6" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-card border border-border rounded-2xl p-4">
        <div className="flex items-center gap-2 text-sm font-medium text-foreground mb-3">
          <Filter className="w-4 h-4 text-primary" />
          فلترة السجلات الطبية
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-6 gap-3">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(event) => {
                setSearchQuery(event.target.value);
                setPage(1);
              }}
              placeholder="بحث بالاسم أو الرقم العسكري..."
              className="pr-10"
            />
          </div>
          <select
            value={allUnitFilter}
            onChange={(event) => {
              setAllUnitFilter(event.target.value);
              setPage(1);
            }}
            className={selectClass}
          >
            <option value="">الوحدات</option>
            {units.map((unit: any) => (
              <option key={unit.id} value={unit.id}>
                {unit.name}
              </option>
            ))}
          </select>
          <select
            value={allClinicFilter}
            onChange={(event) => {
              setAllClinicFilter(event.target.value);
              setPage(1);
            }}
            className={selectClass}
          >
            <option value="">العيادات</option>
            <option value="داخلية">داخلية</option>
            <option value="خارجية">خارجية</option>
            <option value="طوارئ">طوارئ</option>
            <option value="لجنة عليا">لجنة عليا</option>
          </select>
          <select
            value={specialtyFilter}
            onChange={(event) => {
              setSpecialtyFilter(event.target.value);
              setPage(1);
            }}
            className={selectClass}
          >
            <option value="">العيادات التخصصية</option>
            {settings.specialties.map((specialty) => (
              <option key={specialty} value={specialty}>
                {specialty}
              </option>
            ))}
          </select>
          <select
            value={hospitalFilter}
            onChange={(event) => {
              setHospitalFilter(event.target.value);
              setPage(1);
            }}
            className={selectClass}
          >
            <option value="">المستشفيات</option>
            {settings.hospitals.map((hospital) => (
              <option key={hospital} value={hospital}>
                {hospital}
              </option>
            ))}
          </select>
          <select
            value={pendingClinic}
            onChange={(event) => {
              setPendingClinic(event.target.value as PendingClinicFilter);
              setPage(1);
            }}
            className={selectClass}
          >
            <option value="">الحالات المنتظرة</option>
            <option value="committee">منتظر لجنة عليا</option>
            <option value="external">منتظر عيادة خارجية</option>
          </select>
        </div>
        {(allUnitFilter || allClinicFilter || specialtyFilter || hospitalFilter || pendingClinic || searchQuery) && (
          <div className="mt-2 flex justify-end">
            <Button size="sm" variant="ghost" className="h-7 text-xs text-destructive" onClick={resetFilters}>
              <X className="w-3.5 h-3.5 ml-1" />
              مسح الفلاتر
            </Button>
          </div>
        )}
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="px-5 py-3 border-b border-border flex items-center justify-between">
          <h3 className="font-heading text-sm font-bold text-foreground flex items-center gap-2">
            <Stethoscope className="w-4 h-4 text-primary" />
            ملخص الحالات الطبية لكل جندي
          </h3>
          <span className="text-xs text-muted-foreground">{summary.meta.total} جندي</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40">
                <th className="text-right px-4 py-3 font-semibold text-xs text-muted-foreground">#</th>
                <th className="text-right px-4 py-3 font-semibold text-xs text-muted-foreground">الجندي</th>
                <th className="text-right px-4 py-3 font-semibold text-xs text-muted-foreground">الرقم العسكري</th>
                <th className="text-right px-4 py-3 font-semibold text-xs text-muted-foreground">الوحدة</th>
                {clinicDefs.map((clinic) => {
                  const Icon = clinic.icon;
                  return (
                    <th key={clinic.key} className="text-center px-3 py-3 font-semibold text-xs">
                      <div className="flex flex-col items-center gap-1">
                        <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full border ${clinic.bgClass}`}>
                          <Icon className={`w-3.5 h-3.5 ${clinic.colorClass}`} />
                        </span>
                        <span className={clinic.colorClass}>{clinic.label}</span>
                      </div>
                    </th>
                  );
                })}
                <th className="text-center px-3 py-3 font-semibold text-xs text-muted-foreground">الإجمالي</th>
                <th className="text-center px-3 py-3 font-semibold text-xs text-muted-foreground">عرض</th>
              </tr>
            </thead>
            <tbody>
              {error && (
                <tr>
                  <td colSpan={10} className="p-6 text-center text-destructive">
                    {error}
                  </td>
                </tr>
              )}
              {loading && !error && (
                <tr>
                  <td colSpan={10} className="p-6 text-center text-muted-foreground">
                    جاري تحميل البيانات الطبية...
                  </td>
                </tr>
              )}
              {!loading && !error && summary.data.map((row, index) => (
                <tr key={row.soldierId} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                  <td className="px-4 py-3 text-xs text-muted-foreground font-mono">
                    {(summary.meta.page - 1) * pageSize + index + 1}
                  </td>
                  <td className="px-4 py-3 font-bold text-foreground whitespace-nowrap">{row.soldierName}</td>
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{row.militaryNumber}</td>
                  <td className="px-4 py-3 text-xs">{row.unit?.name ?? "—"}</td>
                  {clinicDefs.map((clinic) => {
                    const count = row.clinics[clinic.key];
                    const date = formatMedicalDate(row.clinicDates?.[clinic.key] ?? null);
                    const dateSource = row.clinicDateSources?.[clinic.key] ?? null;
                    const dateLabel = dateSource ? clinicDateSourceLabels[dateSource] : "";
                    return (
                      <td key={clinic.key} className="px-3 py-3 text-center">
                        {count > 0 ? (
                          <div className="flex flex-col items-center gap-1">
                            <span className={`inline-flex items-center justify-center min-w-[24px] px-1.5 py-0.5 rounded-full text-xs font-bold border ${clinic.bgClass} ${clinic.colorClass}`}>
                              {count}
                            </span>
                            {date && <span className="text-[10px] text-muted-foreground">{dateLabel}: {date}</span>}
                          </div>
                        ) : (
                          <span className="text-muted-foreground text-xs">—</span>
                        )}
                      </td>
                    );
                  })}
                  <td className="px-3 py-3 text-center">
                    <span className="inline-flex items-center justify-center min-w-[28px] px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 text-xs font-bold">
                      {row.totalVisits}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-center">
                    <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => setHistorySoldierId(String(row.soldierId))}>
                      <Eye className="w-3.5 h-3.5" />
                    </Button>
                  </td>
                </tr>
              ))}
              {!loading && !error && summary.data.length === 0 && (
                <tr>
                  <td colSpan={10} className="p-12 text-center text-muted-foreground">
                    لا توجد سجلات طبية
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <TablePagination
          currentPage={summary.meta.page || page}
          totalItems={summary.meta.total}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={(nextPageSize) => {
            setPageSize(nextPageSize);
            setPage(1);
          }}
        />
      </div>
    </div>
  );
};

export default MedicalAllTab;
