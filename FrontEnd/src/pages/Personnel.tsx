import { useState } from "react";
import PersonnelSidebar from "@/components/personnel/PersonnelSidebar";
import PersonnelHeader from "@/components/personnel/PersonnelHeader";
import SoldiersTab from "@/components/personnel/SoldiersTab";
import RegisterTab from "@/components/personnel/RegisterTab";
import TransfersTab from "@/components/personnel/TransfersTab";
import AttendanceTab from "@/components/personnel/AttendanceTab";
import PersonnelMedicalTab from "@/components/personnel/PersonnelMedicalTab";
import StatsTab from "@/components/personnel/StatsTab";
import PersonnelSettingsTab from "@/components/personnel/PersonnelSettingsTab";
import type { PersonnelTab } from "@/components/personnel/personnel.types";

const Personnel = () => {
  const [activeTab, setActiveTab] = useState<PersonnelTab>("soldiers");

  return (
    <div className="min-h-screen bg-background flex" dir="rtl">
      <PersonnelSidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="flex-1 min-h-screen">
        <PersonnelHeader activeTab={activeTab} />

        <div className="p-8">
          {activeTab === "soldiers" && <SoldiersTab onTabChange={setActiveTab} />}
          {activeTab === "register" && <RegisterTab onTabChange={setActiveTab} />}
          {activeTab === "transfers" && <TransfersTab onTabChange={setActiveTab} />}
          {activeTab === "attendance" && <AttendanceTab onTabChange={setActiveTab} />}
          {activeTab === "medical" && <PersonnelMedicalTab />}
          {activeTab === "stats" && <StatsTab onTabChange={setActiveTab} />}
          {activeTab === "settings" && <PersonnelSettingsTab onTabChange={setActiveTab} />}
        </div>
      </main>
    </div>
  );
};

export default Personnel;
