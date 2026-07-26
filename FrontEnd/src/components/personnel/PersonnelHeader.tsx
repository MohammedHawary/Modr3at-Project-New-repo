// @ts-nocheck
import PhaseSelector from "@/components/PhaseSelector";
import { PERSONNEL_NAV_ITEMS } from "./personnel.constants";
import type { PersonnelTab } from "./personnel.types";

type Props = {
  activeTab: PersonnelTab;
};

const PersonnelHeader = ({ activeTab }: Props) => {
  const activeItem = PERSONNEL_NAV_ITEMS.find((n) => n.id === activeTab) ?? PERSONNEL_NAV_ITEMS[0];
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

export default PersonnelHeader;
