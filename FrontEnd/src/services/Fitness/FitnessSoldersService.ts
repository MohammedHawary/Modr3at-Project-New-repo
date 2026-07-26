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

export interface FitnessTestSoldier {
  id: number;
  name: string;
  militaryNumber: string;
}

export interface FitnessTest {
  id: number;
  soldierId: number;
  soldier: FitnessTestSoldier;
  date: string;
  pushUps: number;
  pushUpsPercent: number;
  sitUps: number;
  sitUpsPercent: number;
  pullUps: number;
  pullUpsPercent: number;
  modifiedPushUps: number;
  modifiedPushUpsPercent: number;
  runTimeSeconds: number;
  runPercent: number;
  overallPercent: number;
  notes: string;
  createdAt: string;
}

export interface FitnessTestsMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export interface FitnessTestsResponse {
  data: FitnessTest[];
  meta: FitnessTestsMeta;
}

export interface GetFitnessTestsParams {
  page?: number;
  limit?: number;
  soldierId?: string | number;
  search?: string;
  grouped?: boolean;
}

export interface FitnessSoldierSummaryRow {
  id: string | number;
  name: string;
  militaryNumber: string;
  registryNumber?: string | null;
  unit?: {
    id: string | number;
    name: string;
  } | null;
  testsCount: number;
  latestTestId?: string | number | null;
  latestTestDate?: string | null;
  latestTestDateAr?: string | null;
  lastPushUps?: number | null;
  lastSitUps?: number | null;
  lastPullUps?: number | null;
  lastModifiedPushUps?: number | null;
  lastRunTimeSeconds?: number | null;
  lastRunTimeFormatted?: string | null;
  overallPercent?: number | null;
  level?: "أ" | "ب" | "ج" | null;
}

export interface FitnessSoldierSummaryMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export interface FitnessSoldierSummaryStats {
  totalSoldiers: number;
  testedSoldiers: number;
  untestedSoldiers: number;
  totalTests: number;
  avgPushUps: number;
  avgSitUps: number;
  avgPullUps: number;
  avgModifiedPushUps: number;
  avgRunTimeSeconds: number;
  avgOverallPercent: number;
  levels: FitnessLevelDistribution;
  byUnit: FitnessSoldierSummaryStatsByUnit[];
}

export interface FitnessLevelDistribution {
  levelA: number;
  levelB: number;
  levelC: number;
  untested: number;
}

export interface FitnessSoldierSummaryStatsByUnit {
  unitId: number;
  unitName: string;
  testsCount: number;
  avgPushUps: number;
  avgSitUps: number;
  avgPullUps: number;
  avgModifiedPushUps: number;
  avgRunTimeSeconds: number;
  avgOverallPercent: number;
  levels: FitnessLevelDistribution;
  subUnits: FitnessSoldierSummaryStatsBySubUnit[];
}

export interface FitnessSoldierSummaryStatsBySubUnit {
  unitId: number;
  subUnitId: number;
  subUnitName: string;
  testsCount: number;
  avgPushUps: number;
  avgSitUps: number;
  avgPullUps: number;
  avgModifiedPushUps: number;
  avgRunTimeSeconds: number;
  avgOverallPercent: number;
  levels: FitnessLevelDistribution;
}

export interface FitnessSoldiersSummaryResponse {
  data: FitnessSoldierSummaryRow[];
  meta: FitnessSoldierSummaryMeta;
  stats: FitnessSoldierSummaryStats;
}

export interface GetFitnessSoldiersSummaryParams {
  phaseId?: string | number;
  page?: number;
  limit?: number;
  search?: string;
  unitId?: string | number;
  level?: "أ" | "ب" | "ج";
  testedStatus?: "tested" | "untested";
  minPercent?: number;
  maxPercent?: number;
}

export interface CreateFitnessTestPayload {
  soldierId: number;
  date: string;
  pushUps: number;
  pushUpsPercent: number;
  sitUps: number;
  sitUpsPercent: number;
  pullUps: number;
  pullUpsPercent: number;
  modifiedPushUps: number;
  modifiedPushUpsPercent: number;
  runTimeSeconds: number;
  runPercent?: number;
  overallPercent: number;
  notes: string;
}

export interface UpdateFitnessTestPayload {
  soldierId?: number;
  date?: string;
  pushUps?: number;
  pushUpsPercent?: number;
  sitUps?: number;
  sitUpsPercent?: number;
  pullUps?: number;
  pullUpsPercent?: number;
  modifiedPushUps?: number;
  modifiedPushUpsPercent?: number;
  runTimeSeconds?: number;
  runPercent?: number;
  overallPercent?: number;
  notes?: string;
}

export interface BulkFitnessTestRowPayload {
  registryNumber: string;
  militaryNumber?: string;
  name?: string;
  unitName?: string;
  date: string;
  pushUps: string;
  sitUps: string;
  pullUps: string;
  modifiedPushUps: string;
  runMinutes: string;
  runSeconds: string;
}

export interface BulkFitnessUpdateResult {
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

const buildQuery = (params?: GetFitnessTestsParams) => {
  const searchParams = new URLSearchParams();

  if (!params) return "";

  // Backend currently rejects page/limit for this endpoint.
  if (params.soldierId !== undefined && params.soldierId !== "") {
    searchParams.append("soldierId", String(params.soldierId));
  }
  if (params.search) searchParams.append("search", params.search);
  if (typeof params.grouped === "boolean") searchParams.append("grouped", String(params.grouped));

  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : "";
};

const buildSummaryQuery = (params?: GetFitnessSoldiersSummaryParams) => {
  const searchParams = new URLSearchParams();

  if (!params) return "";

  if (params.phaseId !== undefined && params.phaseId !== "") {
    searchParams.append("phaseId", String(params.phaseId));
  }
  if (typeof params.page === "number") searchParams.append("page", String(params.page));
  if (typeof params.limit === "number") searchParams.append("limit", String(params.limit));
  if (params.search) searchParams.append("search", params.search);
  if (params.unitId !== undefined && params.unitId !== "") {
    searchParams.append("unitId", String(params.unitId));
  }
  if (params.level) searchParams.append("level", params.level);
  if (params.testedStatus) searchParams.append("testedStatus", params.testedStatus);
  if (typeof params.minPercent === "number") {
    searchParams.append("minPercent", String(params.minPercent));
  }
  if (typeof params.maxPercent === "number") {
    searchParams.append("maxPercent", String(params.maxPercent));
  }

  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : "";
};

export const fitnessSoldersService = {
  async getFitnessTests(params?: GetFitnessTestsParams): Promise<FitnessTestsResponse> {
    const res = await fetch(`${BASE_URL}fitness-tests${buildQuery(params)}`, {
      method: "GET",
      headers: authHeaders(),
    });

    return handleResponse<FitnessTestsResponse>(res, "Failed to fetch fitness tests");
  },

  async getFitnessTestById(id: number): Promise<FitnessTest> {
    const res = await fetch(`${BASE_URL}fitness-tests/${id}`, {
      method: "GET",
      headers: authHeaders(),
    });

    return handleResponse<FitnessTest>(res, "Failed to fetch fitness test details");
  },

  async getSoldiersSummary(params: GetFitnessSoldiersSummaryParams): Promise<FitnessSoldiersSummaryResponse> {
    const res = await fetch(`${BASE_URL}fitness-tests/soldiers-summary${buildSummaryQuery(params)}`, {
      method: "GET",
      headers: authHeaders(),
    });

    return handleResponse<FitnessSoldiersSummaryResponse>(res, "Failed to fetch fitness soldiers summary");
  },

  async getStats(params: Pick<GetFitnessSoldiersSummaryParams, "phaseId" | "unitId">): Promise<FitnessSoldierSummaryStats> {
    const searchParams = new URLSearchParams();
    if (params.phaseId !== undefined && params.phaseId !== "") {
      searchParams.append("phaseId", String(params.phaseId));
    }
    if (params.unitId !== undefined && params.unitId !== "") {
      searchParams.append("unitId", String(params.unitId));
    }
    const queryString = searchParams.toString();
    const res = await fetch(`${BASE_URL}fitness-tests/stats${queryString ? `?${queryString}` : ""}`, {
      method: "GET",
      headers: authHeaders(),
    });

    return handleResponse<FitnessSoldierSummaryStats>(res, "Failed to fetch fitness stats");
  },

  async createFitnessTest(payload: CreateFitnessTestPayload): Promise<FitnessTest> {
    const res = await fetch(`${BASE_URL}fitness-tests`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });

    return handleResponse<FitnessTest>(res, "Failed to create fitness test");
  },

  async bulkInsertFitnessTests(payload: {
    phaseId: string | number;
    rows: BulkFitnessTestRowPayload[];
  }): Promise<BulkFitnessUpdateResult> {
    const res = await fetch(`${BASE_URL}fitness-tests/bulk-insert`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });

    return handleResponse<BulkFitnessUpdateResult>(res, "Failed to bulk insert fitness tests");
  },

  async updateFitnessTest(id: number, payload: UpdateFitnessTestPayload): Promise<FitnessTest> {
    const res = await fetch(`${BASE_URL}fitness-tests/${id}`, {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });

    return handleResponse<FitnessTest>(res, "Failed to update fitness test");
  },

  async deleteFitnessTest(id: number): Promise<void> {
    const res = await fetch(`${BASE_URL}fitness-tests/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });

    return handleResponse<void>(res, "Failed to delete fitness test");
  },
};
