import { Award, Home, LogOut, Menu } from "lucide-react";
import { LEADER_SIDEBAR_TABS } from "./leader.constants";
import type { LeaderTabId } from "./leader.types";

type Props = {
  tab: LeaderTabId;
  setTab: (tab: LeaderTabId) => void;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  onHome: () => void;
  onLogout: () => void;
};

const tabGroups = LEADER_SIDEBAR_TABS.reduce<{ name: string; tabs: typeof LEADER_SIDEBAR_TABS }[]>((groups, tabItem) => {
  const group = groups.find((item) => item.name === tabItem.group);
  if (group) {
    group.tabs.push(tabItem);
    return groups;
  }
  groups.push({ name: tabItem.group || "", tabs: [tabItem] });
  return groups;
}, []);

const LeaderSidebar = ({ tab, setTab, collapsed, setCollapsed, onHome, onLogout }: Props) => (
  <aside className={`${collapsed ? "w-[72px]" : "w-60"} bg-card border-l border-border flex flex-col shrink-0 sticky top-0 h-screen transition-all duration-300`}>
    <div className={`border-b border-border ${collapsed ? "p-3" : "p-4"}`}>
      <div className="flex items-center gap-3 justify-center">
        <div className="w-10 h-10 rounded-xl gradient-gold-static flex items-center justify-center shrink-0">
          <Award className="w-5 h-5 text-primary-foreground" />
        </div>
        {!collapsed && (
          <div className="flex-1 min-w-0">
            <h1 className="font-heading text-base font-bold text-foreground truncate">القائد</h1>
            <p className="text-[10px] text-muted-foreground">مركز القيادة والتحكم</p>
          </div>
        )}
      </div>
    </div>

    <nav className="flex-1 p-2 overflow-y-auto space-y-3">
      {tabGroups.map((group) => (
        <div key={group.name}>
          {!collapsed && <p className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-wider px-3 mb-1">{group.name}</p>}
          <div className="space-y-0.5">
            {group.tabs.map((item) => (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                title={collapsed ? item.label : undefined}
                className={`w-full flex items-center gap-2.5 ${collapsed ? "justify-center px-2" : "px-3"} py-2 rounded-xl text-sm transition-all ${
                  tab === item.id
                    ? "bg-primary text-primary-foreground font-bold shadow-md"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <item.icon className="w-4 h-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </button>
            ))}
          </div>
        </div>
      ))}
    </nav>

    <div className="border-t border-border p-2 space-y-0.5">
      <button onClick={() => setCollapsed(!collapsed)} className={`w-full flex items-center gap-2.5 ${collapsed ? "justify-center" : ""} px-3 py-2 rounded-xl text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-all`}>
        <Menu className="w-4 h-4 shrink-0" />
        {!collapsed && <span>طي القائمة</span>}
      </button>
      <button onClick={onHome} className={`w-full flex items-center gap-2.5 ${collapsed ? "justify-center" : ""} px-3 py-2 rounded-xl text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-all`}>
        <Home className="w-4 h-4 shrink-0" />
        {!collapsed && <span>الرئيسية</span>}
      </button>
      <button onClick={onLogout} className={`w-full flex items-center gap-2.5 ${collapsed ? "justify-center" : ""} px-3 py-2 rounded-xl text-sm text-destructive hover:bg-destructive/10 transition-all`}>
        <LogOut className="w-4 h-4 shrink-0" />
        {!collapsed && <span>خروج</span>}
      </button>
    </div>
  </aside>
);

export default LeaderSidebar;
