import PhaseSelector from "@/components/PhaseSelector";
import { Stethoscope } from "lucide-react";
import type { MedicalActiveClinic } from "./medical.shared";

interface MedicalHeaderProps {
  activeClinic: MedicalActiveClinic;
  navItems: { id: MedicalActiveClinic; label: string; icon: ComponentType<any> }[];
}

const MedicalHeader = ({ activeClinic, navItems }: MedicalHeaderProps) => {
  const currentItem = navItems.find((item) => item.id === activeClinic);
  const Icon = currentItem?.icon || Stethoscope;

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-xl px-8 py-4 flex items-center justify-between">
      <h2 className="font-heading text-xl font-bold text-foreground flex items-center gap-2">
        <Icon className="w-5 h-5 text-primary" />
        {activeClinic === "all"
          ? "كل الحالات"
          : activeClinic === "stats"
            ? "الإحصائيات"
            : activeClinic === "settings"
              ? "الإعدادات"
              : activeClinic === "serum"
                ? "المصل"
                : activeClinic === "blood"
                  ? "التبرع بالدم"
                  : `عيادة ${activeClinic}`}
        {activeClinic === "لجنة عليا" && " (رفت)"}
      </h2>
      <PhaseSelector />
    </header>
  );
};

export default MedicalHeader;
