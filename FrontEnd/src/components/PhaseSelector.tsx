import { usePhases } from "@/contexts/PhasesContext";
import { Archive } from "lucide-react";

const PhaseSelector = () => {
  const { phases, selectedPhaseId, setSelectedPhaseId, isViewingArchived } = usePhases();

  if (phases.length === 0) return null;

  const years = [...new Set(phases.map((p) => p.year))].sort().reverse();
  const selectedPhase = phases.find((p) => p.id === selectedPhaseId);
  const filterYear = selectedPhase?.year || years[0] || "";
  const yearPhases = phases.filter((p) => p.year === filterYear);

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-muted-foreground">السنة:</span>
      <select
        value={filterYear}
        onChange={(e) => {
          const firstInYear = phases.find((p) => p.year === e.target.value);
          if (firstInYear) setSelectedPhaseId(firstInYear.id);
        }}
        className="h-8 rounded-lg border border-input bg-background px-3 text-sm"
      >
        {years.map((y) => <option key={y} value={y}>{y}</option>)}
      </select>
      <span className="text-xs text-muted-foreground">الدفعة:</span>
      <select
        value={selectedPhaseId || ""}
        onChange={(e) => setSelectedPhaseId(e.target.value)}
        className="h-8 rounded-lg border border-input bg-background px-3 text-sm"
      >
        {yearPhases.map((p) => (
          <option key={p.id} value={p.id}>{p.name.replace(` - ${p.year}`, "")} {p.status === "ended" ? "(منتهية)" : ""}</option>
        ))}
      </select>
      {isViewingArchived && (
        <span className="text-xs bg-destructive/10 text-destructive px-2 py-1 rounded-lg flex items-center gap-1">
          <Archive className="w-3 h-3" /> أرشيف
        </span>
      )}
    </div>
  );
};

export default PhaseSelector;
