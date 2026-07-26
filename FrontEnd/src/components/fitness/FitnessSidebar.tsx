import { BarChart3, Dumbbell, Home, LogOut, Settings, Users } from "lucide-react";
import type { FitnessTab } from "./fitness.shared";

interface FitnessSidebarProps {
  activeTab: FitnessTab;
  setActiveTab: (tab: FitnessTab) => void;
  onHome: () => void;
  onLogout: () => void;
}

const navItems = [
  { id: "soldiers" as const, label: "الجنود", icon: Users },
  { id: "stats" as const, label: "الإحصائيات", icon: BarChart3 },
  { id: "settings" as const, label: "الإعدادات", icon: Settings },
];

const FitnessSidebar = ({ activeTab, setActiveTab, onHome, onLogout }: FitnessSidebarProps) => {
  return (
    <aside className="w-64 bg-card border-l border-border flex flex-col shrink-0 sticky top-0 h-screen">
      <div className="p-6 border-b border-border">
        <div className="flex items-center gap-3">
          <Dumbbell className="w-8 h-8 text-primary" />
          <div>
            <h1 className="font-heading text-lg font-bold text-foreground">
              اللياقة البدنية
            </h1>
            <p className="text-xs text-muted-foreground">
              اختبارات اللياقة للأفراد
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((item) => (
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
          onClick={onHome}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <Home className="w-5 h-5" />
          <span>الرئيسية</span>
        </button>
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-destructive hover:bg-destructive/10"
        >
          <LogOut className="w-5 h-5" />
          <span>تسجيل خروج</span>
        </button>
      </div>
    </aside>
  );
};

export default FitnessSidebar;
