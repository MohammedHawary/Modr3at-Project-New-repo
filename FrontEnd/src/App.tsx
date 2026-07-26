import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { SiteContentProvider } from "@/contexts/SiteContentContext";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { UnitsProvider } from "@/contexts/UnitsContext";
import { SiteImagesProvider } from "@/contexts/SiteImagesContext";
import { SoldiersProvider } from "@/contexts/SoldiersContext";
import { FitnessProvider } from "@/contexts/FitnessContext";
import { ShootingProvider } from "@/contexts/ShootingContext";
import { PhasesProvider } from "@/contexts/PhasesContext";
import { BarracksProvider } from "@/contexts/BarracksContext";
import { ResourcesProvider } from "@/contexts/ResourcesContext";
import { MedicalProvider } from "@/contexts/MedicalContext";
import { MedicalSettingsProvider } from "@/contexts/MedicalSettingsContext";
import { ThemeColorsProvider } from "@/contexts/ThemeColorsContext";
import { SecurityProvider } from "@/contexts/SecurityContext";
import { AttendanceProvider } from "@/contexts/AttendanceContext";
import { PunishmentsProvider } from "@/contexts/PunishmentsContext";
import { LiteracyProvider } from "@/contexts/LiteracyContext";
import { SocialProvider } from "@/contexts/SocialContext";
import { ConfirmProvider } from "@/components/ConfirmDialog";
import Index from "./pages/Index";
import Admin from "./pages/Admin";
import Personnel from "./pages/Personnel";
import UnitPersonnel from "./pages/UnitPersonnel";
import Medical from "./pages/Medical";
import Security from "./pages/Security";
import Fitness from "./pages/Fitness";
import Viewer from "./pages/Viewer";
import Supplies from "./pages/Supplies";
import Shooting from "./pages/Shooting";
import Leader from "./pages/Leader";
import Leader2 from "./pages/Leader2";
import Literacy from "./pages/Literacy";
import Social from "./pages/Social";

const queryClient = new QueryClient();

const PublicProviders = ({ children }: { children: React.ReactNode }) => {
  const { userRole } = useAuth();
  const isShootingUser = userRole === "shooting";

  return (
  <ThemeColorsProvider>
    <SiteContentProvider autoLoad={!isShootingUser}>
      <SiteImagesProvider autoLoad={!isShootingUser}>{children}</SiteImagesProvider>
    </SiteContentProvider>
  </ThemeColorsProvider>
  );
};

const AdminProviders = ({ children }: { children: React.ReactNode }) => {
  const { userRole } = useAuth();
  const loadBarracks = ["admin", "unit", "viewer", "leader"].includes(userRole || "");
  const loadResources = ["admin", "unit", "leader"].includes(userRole || "");
  const loadMedical = ["admin", "medical", "security", "unit", "leader", "leader2"].includes(userRole || "");
  const loadMedicalSettings = ["admin", "medical", "security", "unit", "leader", "leader2"].includes(userRole || "");
  const loadPunishments = ["admin", "unit"].includes(userRole || "");
  const isShootingUser = userRole === "shooting";

  return (
    <UnitsProvider autoLoad={!isShootingUser}>
      <PhasesProvider loadReferenceData={!isShootingUser}>
        <SoldiersProvider autoLoad={!isShootingUser} loadReferenceData={!isShootingUser}>
          <BarracksProvider autoLoad={loadBarracks}>
            <ResourcesProvider autoLoad={loadResources}>
              <MedicalProvider autoLoad={loadMedical}>
                <MedicalSettingsProvider autoLoad={loadMedicalSettings}>
                  <SecurityProvider>
                    <FitnessProvider>
                      <ShootingProvider autoLoad={!isShootingUser && userRole !== "leader"}>
                        <AttendanceProvider autoLoad={!isShootingUser}>
                          <PunishmentsProvider autoLoad={loadPunishments}>
                            <LiteracyProvider autoLoad={!isShootingUser}>
                              <SocialProvider autoLoad={!isShootingUser}>{children}</SocialProvider>
                            </LiteracyProvider>
                          </PunishmentsProvider>
                        </AttendanceProvider>
                      </ShootingProvider>
                    </FitnessProvider>
                  </SecurityProvider>
                </MedicalSettingsProvider>
              </MedicalProvider>
            </ResourcesProvider>
          </BarracksProvider>
        </SoldiersProvider>
      </PhasesProvider>
    </UnitsProvider>
  );
};

const MedicalRouteProviders = ({ children }: { children: React.ReactNode }) => (
  <UnitsProvider>
    <PhasesProvider loadReferenceData={false}>
      <SoldiersProvider loadReferenceData={false}>
        <MedicalProvider autoLoad={false}>
          <MedicalSettingsProvider autoLoad={false}>{children}</MedicalSettingsProvider>
        </MedicalProvider>
      </SoldiersProvider>
    </PhasesProvider>
  </UnitsProvider>
);

const FitnessRouteProviders = ({ children }: { children: React.ReactNode }) => (
  <PhasesProvider loadReferenceData={false}>
    <SoldiersProvider autoLoad={false} loadReferenceData={false}>
      <FitnessProvider autoLoad={false}>{children}</FitnessProvider>
    </SoldiersProvider>
  </PhasesProvider>
);

const SocialRouteProviders = ({ children }: { children: React.ReactNode }) => (
  <UnitsProvider autoLoad={false}>
    <PhasesProvider loadReferenceData={false}>
      <SoldiersProvider autoLoad={false} loadReferenceData={false}>
        <SocialProvider autoLoad={false}>{children}</SocialProvider>
      </SoldiersProvider>
    </PhasesProvider>
  </UnitsProvider>
);

const UnitProviders = ({ children }: { children: React.ReactNode }) => (
  <PhasesProvider>
    <SoldiersProvider>
      <BarracksProvider>
        <ResourcesProvider autoLoad={false}>
          <AttendanceProvider>
            <PunishmentsProvider>{children}</PunishmentsProvider>
          </AttendanceProvider>
        </ResourcesProvider>
      </BarracksProvider>
    </SoldiersProvider>
  </PhasesProvider>
);

const PrivateAppLayout = () => <Outlet />;

const ProtectedAdmin = () => {
  const { isAdmin } = useAuth();
  return isAdmin ? <Admin /> : <Navigate to="/" replace />;
};

const ProtectedPersonnel = () => {
  const { isPersonnel } = useAuth();
  return isPersonnel ? <Personnel /> : <Navigate to="/" replace />;
};

const ProtectedUnit = () => {
  const { isUnit } = useAuth();
  return isUnit ? <UnitPersonnel /> : <Navigate to="/" replace />;
};

const ProtectedMedical = () => {
  const { isMedical } = useAuth();
  return isMedical ? <Medical /> : <Navigate to="/" replace />;
};

const ProtectedSecurity = () => {
  const { isSecurity } = useAuth();
  return isSecurity ? <Security /> : <Navigate to="/" replace />;
};

const ProtectedFitness = () => {
  const { isFitness } = useAuth();
  return isFitness ? <Fitness /> : <Navigate to="/" replace />;
};

const ProtectedViewer = () => {
  const { isViewer } = useAuth();
  return isViewer ? <Viewer /> : <Navigate to="/" replace />;
};

const ProtectedSupplies = () => {
  const { isSupplies } = useAuth();
  return isSupplies ? <Supplies /> : <Navigate to="/" replace />;
};

const ProtectedShooting = () => {
  const { isShooting } = useAuth();
  return isShooting ? <Shooting /> : <Navigate to="/" replace />;
};

const ProtectedLeader = () => {
  const { isLeader } = useAuth();
  return isLeader ? <Leader /> : <Navigate to="/" replace />;
};

const ProtectedLeader2 = () => {
  const { isLeader2 } = useAuth();
  return isLeader2 ? <Leader2 /> : <Navigate to="/" replace />;
};

const ProtectedLiteracy = () => {
  const { isLiteracy } = useAuth();
  return isLiteracy ? <Literacy /> : <Navigate to="/" replace />;
};

const ProtectedSocial = () => {
  const { isSocial } = useAuth();
  return isSocial ? <Social /> : <Navigate to="/" replace />;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
      <AuthProvider>
        <PublicProviders>
          <TooltipProvider>
            <ConfirmProvider>
              <Toaster />
              <Sonner />
              <BrowserRouter>
                <Routes>
                  <Route path="/" element={<Index />} />
                  <Route path="/unit" element={<UnitProviders><ProtectedUnit /></UnitProviders>} />
                  <Route element={<PrivateAppLayout />}>
                    <Route path="/admin" element={<AdminProviders><ProtectedAdmin /></AdminProviders>} />
                    <Route path="/personnel" element={<AdminProviders><ProtectedPersonnel /></AdminProviders>} />
                    <Route path="/medical" element={<MedicalRouteProviders><ProtectedMedical /></MedicalRouteProviders>} />
                    <Route path="/security" element={<AdminProviders><ProtectedSecurity /></AdminProviders>} />
                    <Route path="/fitness" element={<FitnessRouteProviders><ProtectedFitness /></FitnessRouteProviders>} />
                    <Route path="/viewer" element={<AdminProviders><ProtectedViewer /></AdminProviders>} />
                    <Route path="/supplies" element={<AdminProviders><ProtectedSupplies /></AdminProviders>} />
                    <Route path="/shooting" element={<AdminProviders><ProtectedShooting /></AdminProviders>} />
                    <Route path="/leader" element={<AdminProviders><ProtectedLeader /></AdminProviders>} />
                    <Route path="/leader2" element={<AdminProviders><ProtectedLeader2 /></AdminProviders>} />
                    <Route path="/literacy" element={<AdminProviders><ProtectedLiteracy /></AdminProviders>} />
                    <Route path="/social" element={<SocialRouteProviders><ProtectedSocial /></SocialRouteProviders>} />
                  </Route>
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </BrowserRouter>
            </ConfirmProvider>
          </TooltipProvider>
        </PublicProviders>
      </AuthProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
