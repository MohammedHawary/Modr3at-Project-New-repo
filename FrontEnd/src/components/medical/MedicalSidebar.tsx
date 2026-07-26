import type { ComponentType } from "react";
import { Home, LogOut } from "lucide-react";
import { Stethoscope } from "lucide-react";
import type { ClinicType } from "@/contexts/MedicalContext";
import {
  clinicColors,
  type MedicalActiveClinic,
} from "./medical.shared";

interface MedicalSidebarProps {
  activeClinic: MedicalActiveClinic;
  navItems: { id: MedicalActiveClinic; label: string; icon: ComponentType<any> }[];
  visitsCount: number;
  dismissalsCount: number;
  serumRecordsCount: number;
  bloodDonationsCount: number;
  getClinicVisitsCount: (clinic: ClinicType) => number;
  onSelect: (clinic: MedicalActiveClinic) => void;
  onHome: () => void;
  onLogout: () => void;
}

const MedicalSidebar = ({
  activeClinic,
  navItems,
  visitsCount,
  dismissalsCount,
  serumRecordsCount,
  bloodDonationsCount,
  getClinicVisitsCount,
  onSelect,
  onHome,
  onLogout,
}: MedicalSidebarProps) => {
  return (
    <aside className="w-64 bg-card border-l border-border flex flex-col shrink-0 sticky top-0 h-screen">
      <div className="p-6 border-b border-border">
        <div className="flex items-center gap-3">
          <Stethoscope className="w-8 h-8 text-primary" />
          <div>
            <h1 className="font-heading text-lg font-bold text-foreground">الطبية</h1>
            <p className="text-xs text-muted-foreground">إدارة العيادات والكشوفات</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeClinic === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onSelect(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all ${
                isActive
                  ? "bg-primary/10 text-primary font-bold border border-primary/20"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              <Icon
                className={`w-5 h-5 shrink-0 ${
                  isActive
                    ? clinicColors[item.id as ClinicType] || "text-primary"
                    : ""
                }`}
              />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-border space-y-1">
        <button
          onClick={onHome}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-muted-foreground hover:bg-accent hover:text-foreground transition-all"
        >
          <Home className="w-5 h-5" />
          <span>الصفحة الرئيسية</span>
        </button>
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-destructive hover:bg-destructive/10 transition-all"
        >
          <LogOut className="w-5 h-5" />
          <span>تسجيل الخروج</span>
        </button>
      </div>
    </aside>
  );
};

export default MedicalSidebar;
