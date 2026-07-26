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

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json();
};

export interface ShootingType {
  id: string;
  name: string;
  isTrainingAuthority: boolean;
  maxScore: number;
  scoreRanges: Array<{
    from: number;
    to: number;
    label: string;
  }>;
  sortOrder?: number;
  createdAt?: string;
  createdAtAr?: string;
}

export interface ShootingSummaryTest {
  id: string;
  shootingTypeId: string;
  shootingTypeName: string;
  score: number;
  grade?: string | null;
  date: string;
  improvement?: number | null;
  notes?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface ShootingSummarySoldier {
  soldierId: string;
  name: string;
  militaryNumber: string;
  registryNumber?: string | null;
  unitId?: string | null;
  unitName?: string | null;
  subUnitId?: string | null;
  subUnitName?: string | null;
  totalTests: number;
  shootingTests: ShootingSummaryTest[];
}

export interface GradeDistributionEntry {
  grade: string;
  count: number;
  percent: number;
}

export interface ShootingTypeStats {
  shootingTypeId: string;
  shootingTypeName: string;
  isTrainingAuthority: boolean;
  maxScore: number;
  totalTests: number;
  averageScore: number | null;
  gradeDistribution: GradeDistributionEntry[];
}

export interface ShootingUnitStats {
  unitId: string | null;
  unitName: string;
  totalSoldiers: number;
  testedSoldiers: number;
  totalTests: number;
  averageScore: number | null;
  gradeDistribution: GradeDistributionEntry[];
  byType: ShootingTypeStats[];
  subUnits: ShootingSubUnitStats[];
}

export interface ShootingSubUnitStats {
  unitId: string | null;
  subUnitId: string | null;
  subUnitName: string;
  totalSoldiers: number;
  testedSoldiers: number;
  totalTests: number;
  averageScore: number | null;
  gradeDistribution: GradeDistributionEntry[];
  byType: ShootingTypeStats[];
}

export interface ShootingStatistics {
  totalSoldiers: number;
  testedSoldiers: number;
  totalTests: number;
  shootingTypes: number;
  averageScore: number | null;
  byType: ShootingTypeStats[];
  byUnit: ShootingUnitStats[];
}

export interface ShootingMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export interface ShootingSummaryResponse {
  statistics: ShootingStatistics;
  meta: ShootingMeta;
  data: ShootingSummarySoldier[];
}

export interface GetShootingSummaryParams {
  phaseId?: string | number;
  unitId?: string | number;
  subUnitId?: string | number;
  shootingTypeId?: string | number;
  grade?: string;
  testedOnly?: boolean;
  testedStatus?: "tested" | "untested";
  search?: string;
  page?: number;
  limit?: number;
}

export interface SoldierHistoryTest {
  id: string;
  score: number;
  grade: string | null;
  date: string;
  improvement: number | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SoldierHistoryShootingTypeGroup {
  shootingTypeId: string;
  shootingTypeName: string;
  isTrainingAuthority: boolean;
  maxScore: number;
  tests: SoldierHistoryTest[];
}

export interface SoldierUnitInfo {
  id: string;
  name: string;
}

export interface SoldierHistorySoldierInfo {
  id: string;
  name: string;
  militaryNumber: string;
  registryNumber: string;
  unit: SoldierUnitInfo | null;
}

export interface SoldierHistoryResponse {
  soldier: SoldierHistorySoldierInfo;
  shootingTypes: SoldierHistoryShootingTypeGroup[];
}

export interface CreateShootingTestPayload {
  soldierId: string;
  shootingTypeId: string;
  score: number;
  date: string;
  notes?: string;
}

export interface UpdateShootingTestPayload {
  soldierId?: string;
  shootingTypeId?: string;
  score?: number;
  date?: string;
  notes?: string;
}

export interface BulkShootingTestRowPayload {
  registryNumber: string;
  militaryNumber?: string;
  name?: string;
  score: string;
  shootingTypeName: string;
  date: string;
  notes?: string;
}

export interface BulkShootingUpdateResult {
  created: number;
  updated: number;
  ignored: number;
  failed: number;
  rows: Array<{
    rowNumber: number;
    status: "created" | "updated" | "ignored" | "failed";
    registryNumber?: string;
    militaryNumber?: string;
    message: string;
  }>;
}

export interface CreateShootingTypePayload {
  name: string;
  isTrainingAuthority: boolean;
  maxScore: number;
  scoreRanges: Array<{
    from: number;
    to: number;
    label: string;
  }>;
  sortOrder?: number;
}

export interface UpdateShootingTypePayload {
  name?: string;
  isTrainingAuthority?: boolean;
  maxScore?: number;
  scoreRanges?: Array<{
    from: number;
    to: number;
    label: string;
  }>;
  sortOrder?: number;
}

const buildQuery = (params?: GetShootingSummaryParams) => {
  const searchParams = new URLSearchParams();

  if (!params) return "";

  if (params.phaseId) searchParams.append("phaseId", String(params.phaseId));
  if (params.unitId) searchParams.append("unitId", String(params.unitId));
  if (params.subUnitId) searchParams.append("subUnitId", String(params.subUnitId));
  if (params.shootingTypeId) searchParams.append("shootingTypeId", String(params.shootingTypeId));
  if (params.grade) searchParams.append("grade", params.grade);
  if (params.testedOnly) searchParams.append("testedOnly", "true");
  if (params.testedStatus) searchParams.append("testedStatus", params.testedStatus);
  if (params.search) searchParams.append("search", params.search);
  if (typeof params.page === "number") searchParams.append("page", String(params.page));
  if (typeof params.limit === "number") searchParams.append("limit", String(params.limit));

  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : "";
};

const buildStatisticsQuery = (params?: GetShootingSummaryParams) => {
  const searchParams = new URLSearchParams();
  if (!params) return "";
  if (params.phaseId) searchParams.append("phaseId", String(params.phaseId));
  if (params.unitId) searchParams.append("unitId", String(params.unitId));
  if (params.shootingTypeId) searchParams.append("shootingTypeId", String(params.shootingTypeId));
  if (params.grade) searchParams.append("grade", params.grade);
  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : "";
};

const normalizeShootingTypeStats = (raw: any): ShootingTypeStats => ({
  shootingTypeId: String(raw.shootingTypeId),
  shootingTypeName: raw.shootingTypeName,
  isTrainingAuthority: raw.isTrainingAuthority ?? false,
  maxScore: raw.maxScore ?? 0,
  totalTests: raw.totalTests ?? 0,
  averageScore: raw.averageScore ?? null,
  gradeDistribution: (raw.gradeDistribution ?? []).map((g: any) => ({
    grade: g.grade,
    count: g.count ?? 0,
    percent: g.percent ?? 0,
  })),
});

const normalizeStatistics = (raw: any): ShootingStatistics => {
  if (!raw) {
    return {
      totalSoldiers: 0,
      testedSoldiers: 0,
      totalTests: 0,
      shootingTypes: 0,
      averageScore: null,
      byType: [],
      byUnit: [],
    };
  }

  return {
    totalSoldiers: raw.totalSoldiers ?? 0,
    testedSoldiers: raw.testedSoldiers ?? 0,
    totalTests: raw.totalTests ?? 0,
    shootingTypes: raw.shootingTypes ?? 0,
    averageScore: raw.averageScore ?? null,
    byType: (raw.byType ?? []).map(normalizeShootingTypeStats),
    byUnit: (raw.byUnit ?? []).map((u: any) => ({
      unitId: u.unitId != null ? String(u.unitId) : null,
      unitName: u.unitName,
      totalSoldiers: u.totalSoldiers ?? 0,
      testedSoldiers: u.testedSoldiers ?? 0,
      totalTests: u.totalTests ?? 0,
      averageScore: u.averageScore ?? null,
      gradeDistribution: (u.gradeDistribution ?? []).map((g: any) => ({
        grade: g.grade,
        count: g.count ?? 0,
        percent: g.percent ?? 0,
      })),
      byType: (u.byType ?? []).map(normalizeShootingTypeStats),
      subUnits: (u.subUnits ?? []).map((subUnit: any) => ({
        unitId: subUnit.unitId != null ? String(subUnit.unitId) : null,
        subUnitId: subUnit.subUnitId != null ? String(subUnit.subUnitId) : null,
        subUnitName: subUnit.subUnitName,
        totalSoldiers: subUnit.totalSoldiers ?? 0,
        testedSoldiers: subUnit.testedSoldiers ?? 0,
        totalTests: subUnit.totalTests ?? 0,
        averageScore: subUnit.averageScore ?? null,
        gradeDistribution: (subUnit.gradeDistribution ?? []).map((g: any) => ({
          grade: g.grade,
          count: g.count ?? 0,
          percent: g.percent ?? 0,
        })),
        byType: (subUnit.byType ?? []).map(normalizeShootingTypeStats),
      })),
    })),
  };
};

const normalizeShootingType = (raw: any): ShootingType => ({
  ...raw,
  id: String(raw.id),
  scoreRanges: raw.scoreRanges ?? [],
});

const normalizeSummarySoldier = (raw: any): ShootingSummarySoldier => ({
  soldierId: String(raw.soldierId),
  name: raw.name,
  militaryNumber: raw.militaryNumber,
  registryNumber: raw.registryNumber ?? null,
  unitId: raw.unitId != null ? String(raw.unitId) : null,
  unitName: raw.unitName ?? null,
  subUnitId: raw.subUnitId != null ? String(raw.subUnitId) : null,
  subUnitName: raw.subUnitName ?? null,
  totalTests: raw.totalTests ?? raw.shootingTests?.length ?? 0,
  shootingTests: (raw.shootingTests ?? []).map((test: any) => ({
    ...test,
    id: String(test.id),
    shootingTypeId: String(test.shootingTypeId),
  })),
});

export const shootingService = {
  async getShootingSummary(params?: GetShootingSummaryParams): Promise<ShootingSummaryResponse> {
    const res = await fetch(`${BASE_URL}shooting-tests${buildQuery(params)}`, {
      method: "GET",
      headers: authHeaders(),
    });

    const raw = await handleResponse<any>(res, "Failed to fetch shooting summary");
    return {
      statistics: normalizeStatistics(raw.statistics),
      meta: raw.meta,
      data: (raw.data ?? []).map(normalizeSummarySoldier),
    };
  },

  async getShootingStatistics(params?: GetShootingSummaryParams): Promise<ShootingStatistics> {
    const res = await fetch(`${BASE_URL}shooting-tests/statistics${buildStatisticsQuery(params)}`, {
      method: "GET",
      headers: authHeaders(),
    });

    const raw = await handleResponse<any>(res, "Failed to fetch shooting statistics");
    return normalizeStatistics(raw);
  },

  async getShootingTypes(): Promise<ShootingType[]> {
    const res = await fetch(`${BASE_URL}shooting-types`, {
      method: "GET",
      headers: authHeaders(),
    });

    const raw = await handleResponse<any[]>(res, "Failed to fetch shooting types");
    return (raw ?? []).map(normalizeShootingType);
  },

  async getSoldierHistory(soldierId: string): Promise<SoldierHistoryResponse> {
    const res = await fetch(`${BASE_URL}shooting-tests/soldiers/${soldierId}/history`, {
      method: "GET",
      headers: authHeaders(),
    });

    return handleResponse<SoldierHistoryResponse>(res, "Failed to fetch soldier history");
  },

  async createShootingTest(payload: CreateShootingTestPayload): Promise<{ id: string }> {
    const res = await fetch(`${BASE_URL}shooting-tests`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });

    return handleResponse<{ id: string }>(res, "Failed to create shooting test");
  },

  async updateShootingTest(id: string, payload: UpdateShootingTestPayload): Promise<void> {
    const res = await fetch(`${BASE_URL}shooting-tests/${id}`, {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });

    return handleResponse<void>(res, "Failed to update shooting test");
  },

  async bulkUpdateShootingTests(payload: {
    phaseId: string | number;
    rows: BulkShootingTestRowPayload[];
  }): Promise<BulkShootingUpdateResult> {
    const res = await fetch(`${BASE_URL}shooting-tests/bulk-update`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });

    return handleResponse<BulkShootingUpdateResult>(res, "Failed to bulk update shooting tests");
  },

  async deleteShootingTest(id: string): Promise<void> {
    const res = await fetch(`${BASE_URL}shooting-tests/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });

    return handleResponse<void>(res, "Failed to delete shooting test");
  },

  async createShootingType(payload: CreateShootingTypePayload): Promise<{ id: string }> {
    const res = await fetch(`${BASE_URL}shooting-types`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });

    return handleResponse<{ id: string }>(res, "Failed to create shooting type");
  },

  async updateShootingType(id: string, payload: UpdateShootingTypePayload): Promise<void> {
    const res = await fetch(`${BASE_URL}shooting-types/${id}`, {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });

    return handleResponse<void>(res, "Failed to update shooting type");
  },

  async deleteShootingType(id: string): Promise<void> {
    const res = await fetch(`${BASE_URL}shooting-types/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });

    return handleResponse<void>(res, "Failed to delete shooting type");
  },
};
