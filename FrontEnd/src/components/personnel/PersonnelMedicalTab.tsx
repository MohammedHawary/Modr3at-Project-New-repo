import { useEffect, useState } from "react";
import { usePhases } from "@/contexts/PhasesContext";
import { useSoldiers } from "@/contexts/SoldiersContext";
import UnitMedicalTab from "@/components/unit-personnel/UnitMedicalTab";
import { MedicalVisitsService } from "@/services/Medical/MedicalVisitsService";

type MedicalVisitsResponse = Awaited<ReturnType<typeof MedicalVisitsService.getAll>>;

const PersonnelMedicalTab = () => {
  const { soldiers } = useSoldiers();
  const { selectedPhaseId } = usePhases();
  const [visits, setVisits] = useState<MedicalVisitsResponse["data"]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [medDateFrom, setMedDateFrom] = useState("");
  const [medDateTo, setMedDateTo] = useState("");

  useEffect(() => {
    if (!selectedPhaseId) {
      setVisits([]);
      setError("");
      return;
    }

    let cancelled = false;

    const loadMedicalVisits = async () => {
      setLoading(true);
      setError("");

      try {
        const firstPage = await MedicalVisitsService.getAll({
          page: 1,
          limit: 500,
          phaseId: selectedPhaseId,
        });
        const allVisits = [...firstPage.data];

        for (let nextPage = 2; nextPage <= firstPage.meta.totalPages; nextPage += 1) {
          const response = await MedicalVisitsService.getAll({
            page: nextPage,
            limit: 500,
            phaseId: selectedPhaseId,
          });
          allVisits.push(...response.data);
        }

        if (!cancelled) setVisits(allVisits);
      } catch (loadError) {
        if (!cancelled) {
          setVisits([]);
          setError(loadError instanceof Error ? loadError.message : "فشل تحميل مواعيد العيادات");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadMedicalVisits();

    return () => {
      cancelled = true;
    };
  }, [selectedPhaseId]);

  return (
    <UnitMedicalTab
      unitSoldiers={soldiers}
      visits={visits}
      loading={loading}
      error={error}
      medDateFrom={medDateFrom}
      setMedDateFrom={setMedDateFrom}
      medDateTo={medDateTo}
      setMedDateTo={setMedDateTo}
      showUnitColumn
      scopeDescription="عرض فقط للجنود المحولين إلى الخارجية أو اللجنة العليا داخل كل الوحدات"
    />
  );
};

export default PersonnelMedicalTab;
