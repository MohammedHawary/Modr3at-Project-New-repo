import { authService } from "../authService";

const BASE_URL = import.meta.env.VITE_BASE_URL;

const authHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${authService.getToken()}`,
});

const handleResponse = async <T>(res: Response, fallbackMessage: string): Promise<T> => {
  if (!res.ok) {
    let errorMessage = fallbackMessage;
    try {
      const error = await res.json();
      errorMessage = error.message || errorMessage;
    } catch {
      errorMessage = fallbackMessage;
    }
    throw new Error(errorMessage);
  }
  return res.json();
};

export interface PersonnelAttendanceSubItem {
  name: string;
  count: number;
}

export interface PersonnelAttendanceItem {
  name: string;
  count: number;
  affectsStrength: boolean;
  subAttendance: PersonnelAttendanceSubItem[];
}

export interface PersonnelPhaseStats {
  phase: {
    expectedCount: number;
    arrivedCount: number;
    notArrivedCount: number;
    percentageOfArrived: number;
  };
  cards: {
    totalArrivedCount: number;
    unitsOccupiedCount: number;
    governmentsOccupiedCount: number;
    arrivedThisDayCount: number;
  };
  distributionByUnitCount: Record<string, number>;
  distributionByGovernorate: Record<string, number>;
  distributionByWeapon: Record<string, number>;
  religion: {
    muslimsCount: number;
    christianCount: number;
  };
  maritalStatus: {
    marriedCount: number;
    singleCount: number;
  };
  attendance: PersonnelAttendanceItem[];
  attendanceCards: {
    actualPowerCount: number;
    outsidePowerCount: number;
    attendanceRate: number;
  };
}

export interface UnitPersonnelAnalyticsStats {
  totalSoldiers: number;
  effectiveStrength: number;
  absentCount: number;
  housed: number;
  unhoused: number;
  totalBeds: number;
  totalBrokenBeds: number;
  totalBrokenLockers: number;
  bathroomCount: number;
  totalToilets: number;
  brokenToilets: number;
  totalUrinals: number;
  brokenUrinals: number;
  totalSinks: number;
  brokenSinks: number;
  byAttendance: Array<{ name: string; count: number }>;
  byEconomic: Array<{ name: string; count: number }>;
  bySubUnit: Array<{ name: string; count: number }>;
  barracks: Array<{
    id: number;
    name: string;
    subUnitName: string;
    capacity: number;
    usableCapacity: number;
    occupied: number;
    available: number;
  }>;
}

export const personnelStatsService = {
  async getPhaseStats(phaseId: string | number): Promise<PersonnelPhaseStats> {
    const res = await fetch(`${BASE_URL}personnel/${phaseId}`, {
      method: "GET",
      headers: authHeaders(),
    });
    return handleResponse<PersonnelPhaseStats>(res, "فشل في جلب إحصائيات المرحلة");
  },

  async getUnitPhaseStats(
    phaseId: string | number,
    unitId?: string | number,
  ): Promise<UnitPersonnelAnalyticsStats> {
    const query = new URLSearchParams();
    if (unitId !== undefined && unitId !== null && `${unitId}` !== "") {
      query.set("unitId", String(unitId));
    }

    const res = await fetch(
      `${BASE_URL}personnel/unit-analytics/${phaseId}${query.toString() ? `?${query.toString()}` : ""}`,
      {
        method: "GET",
        headers: authHeaders(),
      },
    );
    return handleResponse<UnitPersonnelAnalyticsStats>(res, "فشل في جلب إحصائيات الوحدة");
  },
};
