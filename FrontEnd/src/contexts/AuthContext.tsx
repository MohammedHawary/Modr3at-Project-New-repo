import { createContext, useContext, useState, useEffect, ReactNode, useCallback, useRef } from "react";
import { z } from "zod";
import { authService } from "@/services/authService";
import { adminService } from "@/services/Admin/AdminService";

export type UserRole = "admin" | "personnel" | "unit" | "medical" | "security" | "fitness" | "supplies" | "shooting" | "viewer" | "leader" | "leader2" | "literacy" | "social" | null;

export interface SystemUser {
  id: string;
  backendId: string;
  militaryId: string;
  username: string;
  role: UserRole;
  label: string;
}

export interface UnitUser {
  id: string;
  backendId: string;
  militaryId: string;
  username: string;
  unitId: string;
  label: string;
  role: string;
}

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "أدخل كلمة السر الحالية"),
  newPassword: z.string().min(3, "كلمة السر الجديدة 6 أحرف على الأقل").max(50),
  confirmPassword: z.string().min(1, "أدخل تأكيد كلمة السر"),
}).refine(d => d.newPassword === d.confirmPassword, {
  message: "كلمة السر الجديدة غير متطابقة",
  path: ["confirmPassword"],
});

interface AuthContextType {
  isAdmin: boolean;
  isPersonnel: boolean;
  isUnit: boolean;
  isMedical: boolean;
  isSecurity: boolean;
  isFitness: boolean;
  isSupplies: boolean;
  isShooting: boolean;
  isViewer: boolean;
  isLeader: boolean;
  isLeader2: boolean;
  isLiteracy: boolean;
  isSocial: boolean;
  userRole: UserRole;
  currentUnitId: string | null;
  currentUnitName: string | null;
  currentUserId: string | null;
  currentMilitaryId: string | null;
  currentUserLabel: string | null;
  login: (militaryId: string, password: string) => Promise<{ success: boolean; role?: string }>;
  logout: () => void;
  changePassword: (currentPassword: string, newPassword: string) => Promise<boolean>;
  unitUsers: UnitUser[];
  reloadUnitUsers: (search?: string) => Promise<void>;
  addUnitUser: {
    (data: { militaryId: string; username: string; password: string; unitId: string; label: string; role?: string }): Promise<{ success: boolean; error?: string }>;
    (id: string, password: string, unitId: string, label: string, role?: string): Promise<{ success: boolean; error?: string }>;
  };
  updateUnitUser: (id: string, data: { militaryId?: string; password?: string; unitId?: string; label?: string; role?: string }) => Promise<void>;
  deleteUnitUser: (id: string) => Promise<void>;
  systemUsers: SystemUser[];
  reloadSystemUsers: (search?: string) => Promise<void>;
  addSystemUser: {
    (data: { militaryId: string; username: string; password: string; role: string; label: string }): Promise<{ success: boolean; error?: string }>;
    (id: string, password: string, role: string, label: string): Promise<{ success: boolean; error?: string }>;
  };
  updateSystemUser: (id: string, data: { militaryId?: string; password?: string; role?: string; label?: string }) => Promise<void>;
  deleteSystemUser: (id: string) => Promise<void>;
  authLoading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [userRole, setUserRole] = useState<UserRole>(null);
  const [currentUnitId, setCurrentUnitId] = useState<string | null>(null);
  const [currentUnitName, setCurrentUnitName] = useState<string | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [currentMilitaryId, setCurrentMilitaryId] = useState<string | null>(null);
  const [currentUserLabel, setCurrentUserLabel] = useState<string | null>(null);
  const [unitUsers, setUnitUsers] = useState<UnitUser[]>([]);
  const [systemUsers, setSystemUsers] = useState<SystemUser[]>([]);
  const [authLoading, setAuthLoading] = useState(true);
  const inactivityTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const systemSearchRef = useRef("");
  const unitSearchRef = useRef("");
  const INACTIVITY_TIMEOUT = 60 * 60 * 1000; // 1 hour

  const normalizeUnitId = (unitId?: string | null) => {
    if (!unitId) return undefined;
    return /^\d+$/.test(unitId) ? Number(unitId) : unitId;
  };

  const loadSystemUsers = useCallback(async (search: string = "") => {
    try {
      if (userRole !== "admin") return;
      systemSearchRef.current = search;
      const { data } = await adminService.getUsers({ type: "SYSTEM", search: search || undefined });
      setSystemUsers((data || []).map((u) => ({
        id: u.militaryId || String(u.id),
        backendId: String(u.id),
        militaryId: u.militaryId || "",
        username: u.username || "",
        role: u.role.toLowerCase() as UserRole,
        label: u.label,
      })));
    } catch (e) {
      console.error("Failed to load system users", e);
    }
  }, [userRole]);

  const loadUnitUsers = useCallback(async (search: string = "") => {
    try {
      if (userRole !== "admin") return;
      unitSearchRef.current = search;
      const { data } = await adminService.getUsers({ type: "UNIT", search: search || undefined });
      setUnitUsers((data || []).map((u) => ({
        id: u.militaryId || String(u.id),
        backendId: String(u.id),
        militaryId: u.militaryId || "",
        username: u.username || "",
        unitId: u.unitId != null ? String(u.unitId) : "",
        label: u.label,
        role: u.role.toLowerCase() || "unit",
      })));
    } catch (e) {
      console.error("Failed to load unit users", e);
    }
  }, [userRole]);

  const loadAllUsers = useCallback(async () => {
    if (userRole !== "admin") return;
    await Promise.all([
      loadSystemUsers(systemSearchRef.current),
      loadUnitUsers(unitSearchRef.current),
    ]);
  }, [loadSystemUsers, loadUnitUsers, userRole]);

  useEffect(() => {
    if (userRole === "admin") {
      loadAllUsers();
    }
  }, [loadAllUsers]);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      setUserRole(null);
      setCurrentUnitId(null);
      setCurrentUnitName(null);
      setCurrentUserId(null);
      setCurrentMilitaryId(null);
      setCurrentUserLabel(null);
    }
  }, []);

  const resetInactivityTimer = useCallback(() => {
    if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);
    if (userRole) {
      inactivityTimerRef.current = setTimeout(() => {
        void logout();
      }, INACTIVITY_TIMEOUT);
    }
  }, [userRole, logout]);

  useEffect(() => {
    if (!userRole) {
      if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);
      return;
    }
    const events = ["mousedown", "keydown", "touchstart", "scroll", "mousemove"];
    const handler = () => resetInactivityTimer();
    events.forEach(e => window.addEventListener(e, handler, { passive: true }));
    resetInactivityTimer();
    return () => {
      events.forEach(e => window.removeEventListener(e, handler));
      if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);
    };
  }, [userRole, resetInactivityTimer]);

  const login = async (militaryId: string, password: string) => {
    try {
      const result = await authService.login({
        username: militaryId.trim(),
        password: password.trim(),
      });

      const role = result.user.role.toLowerCase() as UserRole;

      setUserRole(role);
      setCurrentUserId(result.user.id);
      setCurrentMilitaryId(result.user.militaryId || militaryId.trim());
      setCurrentUnitId(result.user.unitId);
      setCurrentUnitName(result.user.unit?.name || null);
      setCurrentUserLabel(result.user.label || null);

      return { success: true, role };
    } catch (err) {
      const message = err instanceof Error ? err.message : "Login failed";
      console.error("Login error:", message);
      return { success: false };
    }
  };

  const changePassword = async (currentPassword: string, newPassword: string): Promise<boolean> => {
    if (!currentUserId) return false;
    try {
      await authService.changePassword({
        userId: currentUserId,
        currentPassword: currentPassword.trim(),
        newPassword: newPassword.trim(),
      });
      return true;
    } catch (err) {
      console.error("Change password error:", err);
      return false;
    }
  };

  const addSystemUser = async (
    dataOrId: { militaryId: string; username: string; password: string; role: string; label: string } | string,
    passwordArg?: string,
    roleArg?: string,
    labelArg?: string
  ) => {
    const payload = typeof dataOrId === "string"
      ? {
          militaryId: dataOrId,
          username: dataOrId,
          password: passwordArg || "",
          role: roleArg || "personnel",
          label: labelArg || roleArg || dataOrId,
        }
      : dataOrId;

    try {
      await adminService.createUser({
        militaryId: payload.militaryId,
        username: payload.username,
        password: payload.password,
        role: payload.role.toUpperCase(),
        label: payload.label,
        userType: "SYSTEM",
      });
      await loadSystemUsers(systemSearchRef.current);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const updateSystemUser = async (id: string, data: { militaryId?: string; password?: string; role?: string; label?: string }) => {
    const existing = systemUsers.find(u => u.backendId === id);
    if (!existing) return;
    await adminService.updateUser(id, {
      militaryId: data.militaryId || existing.militaryId,
      password: data.password || undefined,
      role: data.role ? data.role.toUpperCase() : undefined,
      label: data.label || existing.label,
      userType: "SYSTEM",
      unitId: 0,
    });
    await loadSystemUsers(systemSearchRef.current);
  };

  const deleteSystemUser = async (id: string) => {
    await adminService.deleteUser(id);
    await loadSystemUsers(systemSearchRef.current);
  };

  const addUnitUser = async (
    dataOrId: { militaryId: string; username: string; password: string; unitId: string; label: string; role?: string } | string,
    passwordArg?: string,
    unitIdArg?: string,
    labelArg?: string,
    roleArg?: string
  ) => {
    const payload = typeof dataOrId === "string"
      ? {
          militaryId: dataOrId,
          username: dataOrId,
          password: passwordArg || "",
          unitId: unitIdArg || "",
          label: labelArg || dataOrId,
          role: roleArg || "unit",
        }
      : dataOrId;

    try {
      await adminService.createUser({
        militaryId: payload.militaryId,
        username: payload.username,
        password: payload.password,
        role: (payload.role || "unit").toUpperCase(),
        label: payload.label,
        userType: "UNIT",
        unitId: normalizeUnitId(payload.unitId),
      });
      await loadUnitUsers(unitSearchRef.current);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const updateUnitUser = async (id: string, data: { militaryId?: string; password?: string; unitId?: string; label?: string; role?: string }) => {
    const existing = unitUsers.find(u => u.backendId === id);
    if (!existing) return;
    await adminService.updateUser(id, {
      militaryId: data.militaryId || existing.militaryId,
      password: data.password || undefined,
      role: data.role ? data.role.toUpperCase() : undefined,
      label: data.label || existing.label,
      userType: "UNIT",
      unitId: normalizeUnitId(data.unitId || existing.unitId),
    });
    await loadUnitUsers(unitSearchRef.current);
  };

  const deleteUnitUser = async (id: string) => {
    await adminService.deleteUser(id);
    await loadUnitUsers(unitSearchRef.current);
  };

  const autoLogin = useCallback(async () => {
    const token = authService.getToken();

    if (!token) {
      setAuthLoading(false);
      return;
    }

    try {
      const me = await authService.getMe();
      const role = me.role.toLowerCase() as UserRole;
      setUserRole(role);
      setCurrentUserId(me.id);
      setCurrentMilitaryId(me.militaryId || null);
      setCurrentUnitId(me.unitId);
      setCurrentUnitName(me.unit?.name || null);
      setCurrentUserLabel(me.label || null);
    } catch {
      authService.logout();
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    autoLogin();
  }, [autoLogin]);

  return (
    <AuthContext.Provider
      value={{
        isAdmin: userRole === "admin",
        isPersonnel: userRole === "personnel",
        isUnit: userRole === "unit",
        isMedical: userRole === "medical",
        isSecurity: userRole === "security",
        isFitness: userRole === "fitness",
        isSupplies: userRole === "supplies",
        isShooting: userRole === "shooting",
        isViewer: userRole === "viewer",
        isLeader: userRole === "leader",
        isLeader2: userRole === "leader2",
        isLiteracy: userRole === "literacy",
        isSocial: userRole === "social",
        userRole,
        currentUnitId,
        currentUnitName,
        currentUserId,
        currentMilitaryId,
        currentUserLabel,
        login,
        logout,
        changePassword,
        unitUsers,
        reloadUnitUsers: loadUnitUsers,
        addUnitUser,
        updateUnitUser,
        deleteUnitUser,
        systemUsers,
        reloadSystemUsers: loadSystemUsers,
        addSystemUser,
        updateSystemUser,
        deleteSystemUser,
        authLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
