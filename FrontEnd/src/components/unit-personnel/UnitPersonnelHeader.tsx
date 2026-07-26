import PhaseSelector from "@/components/PhaseSelector";
import { UNIT_PERSONNEL_NAV_ITEMS } from "./unitPersonnel.constants";
import type { UnitPersonnelTab } from "./unitPersonnel.types";

type Props = {
  activeTab: UnitPersonnelTab;
};

const UnitPersonnelHeader = ({ activeTab }: Props) => {
  const activeItem = UNIT_PERSONNEL_NAV_ITEMS.find((item) => item.id === activeTab) ?? UNIT_PERSONNEL_NAV_ITEMS[0];
  const Icon = activeItem.icon;

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-xl px-8 py-4 flex items-center justify-between">
      <h2 className="font-heading text-xl font-bold text-foreground flex items-center gap-2">
        <Icon className="w-5 h-5 text-primary" />
        {activeItem.label}
      </h2>

      {activeTab !== "settings" && <PhaseSelector />}
    </header>
  );
};

export default UnitPersonnelHeader;
