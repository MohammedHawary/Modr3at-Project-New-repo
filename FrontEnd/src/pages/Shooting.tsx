import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import PhaseSelector from "@/components/PhaseSelector";
import SoldiersComponent from "@/components/shootings/SoldiersComponent";
import StatsComponent from "@/components/shootings/StatsComponent";
import SettingsComponent from "@/components/shootings/SettingsComponent";
import {
  Target, LogOut, Home, Users, BarChart3, Settings,
} from "lucide-react";

const tabs = [
  { id: "soldiers" as const, label: "الجنود", icon: Users },
  { id: "stats" as const, label: "الإحصائيات", icon: BarChart3 },
  { id: "settings" as const, label: "الإعدادات", icon: Settings },
];

const Shooting = () => {
  const navigate = useNavigate();
  const { logout, currentUnitName } = useAuth();
  const [activeTab, setActiveTab] = useState<"soldiers" | "stats" | "settings">("soldiers");

  return (
    <div className="min-h-screen bg-background flex" dir="rtl">
      <aside className="w-64 bg-card border-l border-border flex flex-col shrink-0 sticky top-0 h-screen">
        <div className="p-6 border-b border-border">
          <div className="flex items-center gap-3">
            <Target className="w-8 h-8 text-primary" />
            <div>
              <h1 className="font-heading text-lg font-bold text-foreground">الرماية</h1>
              <p className="text-xs text-muted-foreground">
                {currentUnitName ? `تسجيل رماية ${currentUnitName}` : "تسجيل درجات الرماية"}
              </p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {tabs.map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all ${
                activeTab === item.id
                  ? "bg-primary/10 text-primary font-bold border border-primary/20"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              <item.icon className="w-5 h-5 shrink-0" />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-3 border-t border-border space-y-1">
          <button
            onClick={() => navigate("/")}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <Home className="w-5 h-5" /><span>الرئيسية</span>
          </button>
          <button
            onClick={() => { logout(); navigate("/"); }}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-destructive hover:bg-destructive/10"
          >
            <LogOut className="w-5 h-5" /><span>تسجيل خروج</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 p-6 overflow-auto">
        <header className="mb-6 border-b border-border pb-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="text-right">
              <h1 className="font-heading text-2xl font-bold text-foreground">سجل الرماية</h1>
              {/* {currentUnitName &&(
              <p className="text-sm text-muted-foreground mt-1">تسجيل رماية {currentUnitName}</p>
              )} */}
              {/* {currentUnitName && (
                <p className="text-sm font-semibold text-primary mt-2">الوحدة: {currentUnitName}</p>
              )} */}
            </div>
            <div className="flex items-center gap-3">
              <PhaseSelector />
            </div>
          </div>
        </header>

        {activeTab === "soldiers" && <SoldiersComponent />}
        {activeTab === "stats" && <StatsComponent />}
        {activeTab === "settings" && <SettingsComponent />}
      </main>
    </div>
  );
};

export default Shooting;
