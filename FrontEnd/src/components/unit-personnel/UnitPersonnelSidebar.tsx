import { useNavigate } from "react-router-dom";
import { LogOut, Home, Building2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { UNIT_PERSONNEL_NAV_ITEMS } from "./unitPersonnel.constants";
import type { UnitPersonnelTab } from "./unitPersonnel.types";

type Props = {
  activeTab: UnitPersonnelTab;
  setActiveTab: (tab: UnitPersonnelTab) => void;
  unitName?: string;
};

const UnitPersonnelSidebar = ({ activeTab, setActiveTab, unitName }: Props) => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <aside className="w-64 bg-card border-l border-border flex flex-col shrink-0 sticky top-0 h-screen">
      <div className="p-6 border-b border-border">
        <div className="flex items-center gap-3">
          <Building2 className="w-8 h-8 text-primary" />
          <div>
            <h1 className="font-heading text-lg font-bold text-foreground">فوج الأفراد</h1>
            <p className="text-xs text-muted-foreground">{unitName || "الوحدة"}</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {UNIT_PERSONNEL_NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all ${activeTab === item.id ? "bg-primary/10 text-primary font-bold border border-primary/20" : "text-muted-foreground hover:bg-accent hover:text-foreground"}`}
          >
            <item.icon className="w-5 h-5 shrink-0" />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="p-3 border-t border-border space-y-1">
        <button onClick={() => navigate("/")} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-muted-foreground hover:bg-accent hover:text-foreground transition-all">
          <Home className="w-5 h-5" />
          <span>الصفحة الرئيسية</span>
        </button>
        <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-destructive hover:bg-destructive/10 transition-all">
          <LogOut className="w-5 h-5" />
          <span>تسجيل الخروج</span>
        </button>
      </div>
    </aside>
  );
};

export default UnitPersonnelSidebar;
