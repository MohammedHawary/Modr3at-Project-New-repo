import { authService } from "@/services/authService";
import {
  apiToGovernorate,
  governorateToApi,
} from "@/components/personnel/personnel.utils";

const BASE_URL = import.meta.env.VITE_BASE_URL;

const authHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${authService.getToken()}`,
});

const handleResponse = async <T>(
  res: Response,
  fallbackMessage: string,
): Promise<T> => {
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

export type SecurityStatus = "متابع" | "فحص" | "غير متابع";

export type BackendSecurityStatus =
  | "UNDER_REVIEW"
  | "RESTRICTED"
  | "CLEAR"
  | "CLEARED_WITH_NOTES";

export interface SecurityRecord {
  id?: string | number;
  soldierId: string | number;
  status: SecurityStatus;
  notes?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface SecuritySummaryRow {
  id: string | number;
  name: string;
  militaryNumber: string;
  registryNumber?: string | null;
  governorate?: string | null;
  unit?: {
    id: string | number;
    name: string;
  } | null;
  securityStatus: SecurityStatus;
  hasSecurityRecord: boolean;
  securityRecordId?: string | number | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface SecuritySummaryMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export interface SecuritySummaryStats {
  totalSoldiers: number;
  tracked: number;
  underReview: number;
  notMonitored: number;
}

export interface SecuritySoldiersSummaryResponse {
  data: SecuritySummaryRow[];
  meta: SecuritySummaryMeta;
  stats: SecuritySummaryStats;
}

export interface GetSecuritySoldiersSummaryParams {
  phaseId: string | number;
  page?: number;
  limit?: number;
  search?: string;
  unitId?: string | number;
  status?: SecurityStatus | BackendSecurityStatus;
  governorate?: string;
}

interface BackendSecurityRecord {
  id?: string | number;
  soldierId?: string | number;
  soldier_id?: string | number;
  status: BackendSecurityStatus;
  notes?: string | null;
  createdAt?: string;
  created_at?: string;
  updatedAt?: string;
  updated_at?: string;
}

interface PaginatedMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

interface PaginatedResponse<T> {
  data: T[];
  meta: PaginatedMeta;
}

interface BackendSecuritySummaryRow {
  id: string | number;
  name: string;
  militaryNumber: string;
  registryNumber?: string | null;
  governorate?: string | null;
  unit?: {
    id: string | number;
    name: string;
  } | null;
  securityStatus?: SecurityStatus | BackendSecurityStatus | null;
  hasSecurityRecord: boolean;
  securityRecordId?: string | number | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

interface BackendSecuritySummaryResponse {
  data: BackendSecuritySummaryRow[];
  meta: SecuritySummaryMeta;
  stats: SecuritySummaryStats;
}

export const backendStatusToUi = (
  status: BackendSecurityStatus,
): SecurityStatus => {
  switch (status) {
    case "RESTRICTED":
      return "متابع";
    case "UNDER_REVIEW":
      return "فحص";
    case "CLEAR":
    case "CLEARED_WITH_NOTES":
      return "غير متابع";
    default:
      return "غير متابع";
  }
};

export const uiStatusToBackend = (
  status: SecurityStatus,
): BackendSecurityStatus => {
  switch (status) {
    case "متابع":
      return "RESTRICTED";
    case "فحص":
      return "UNDER_REVIEW";
    case "غير متابع":
    default:
      return "CLEAR";
  }
};

const normalizeSecurityStatusValue = (
  status?: SecurityStatus | BackendSecurityStatus | null,
): SecurityStatus => {
  if (!status) {
    return "غير متابع";
  }

  if (status === "متابع" || status === "فحص" || status === "غير متابع") {
    return status;
  }

  return backendStatusToUi(status);
};

const normalizeSecurityRecord = (
  record: BackendSecurityRecord,
): SecurityRecord => ({
  id: record.id,
  soldierId: record.soldierId ?? record.soldier_id ?? "",
  status: normalizeSecurityStatusValue(record.status),
  notes: record.notes ?? "",
  createdAt: record.createdAt ?? record.created_at,
  updatedAt: record.updatedAt ?? record.updated_at,
});

const normalizeSecuritySummaryRow = (
  row: BackendSecuritySummaryRow,
): SecuritySummaryRow => ({
  id: row.id,
  name: row.name,
  militaryNumber: row.militaryNumber,
  registryNumber: row.registryNumber ?? null,
  governorate: row.governorate ? apiToGovernorate(row.governorate) : null,
  unit: row.unit
    ? {
        id: row.unit.id,
        name: row.unit.name,
      }
    : null,
  securityStatus: normalizeSecurityStatusValue(row.securityStatus),
  hasSecurityRecord: row.hasSecurityRecord,
  securityRecordId: row.securityRecordId ?? null,
  createdAt: row.createdAt ?? null,
  updatedAt: row.updatedAt ?? null,
});

const normalizeSecuritySoldiersSummaryResponse = (
  payload: BackendSecuritySummaryResponse | { data: BackendSecuritySummaryResponse },
): SecuritySoldiersSummaryResponse => {
  const response = "data" in payload && Array.isArray(payload.data)
    ? payload
    : "data" in payload
      ? payload.data
      : payload;

  return {
    data: response.data.map(normalizeSecuritySummaryRow),
    meta: response.meta,
    stats: response.stats,
  };
};

const toQueryStatus = (
  status?: SecurityStatus | BackendSecurityStatus,
): BackendSecurityStatus | undefined => {
  if (!status) {
    return undefined;
  }

  if (
    status === "UNDER_REVIEW" ||
    status === "RESTRICTED" ||
    status === "CLEAR" ||
    status === "CLEARED_WITH_NOTES"
  ) {
    return status;
  }

  return uiStatusToBackend(status);
};

const normalizeListResponse = (
  payload: PaginatedResponse<BackendSecurityRecord> | BackendSecurityRecord[] | { data?: BackendSecurityRecord[] },
): { records: SecurityRecord[]; meta?: PaginatedMeta } => {
  if (Array.isArray(payload)) {
    return { records: payload.map(normalizeSecurityRecord) };
  }

  if (Array.isArray(payload.data)) {
    const maybeMeta = "meta" in payload ? payload.meta : undefined;
    return {
      records: payload.data.map(normalizeSecurityRecord),
      meta: maybeMeta,
    };
  }

  return { records: [] };
};

export const securityService = {
  async getSecuritySoldiersSummary(
    params: GetSecuritySoldiersSummaryParams,
  ): Promise<SecuritySoldiersSummaryResponse> {
    const query = new URLSearchParams();
    query.set("phaseId", String(params.phaseId));

    if (params.page) {
      query.set("page", String(params.page));
    }
    if (params.limit) {
      query.set("limit", String(params.limit));
    }
    if (params.search) {
      query.set("search", params.search);
    }
    if (params.unitId !== undefined && params.unitId !== "") {
      query.set("unitId", String(params.unitId));
    }
    if (params.governorate) {
      const governorate = governorateToApi(params.governorate);
      if (governorate) {
        query.set("governorate", governorate);
      }
    }

    const status = toQueryStatus(params.status);
    if (status) {
      query.set("status", status);
    }

    const res = await fetch(
      `${BASE_URL}security/records/soldiers-summary?${query.toString()}`,
      {
        method: "GET",
        headers: authHeaders(),
      },
    );

    const payload = await handleResponse<
      BackendSecuritySummaryResponse | { data: BackendSecuritySummaryResponse }
    >(res, "Failed to fetch security soldiers summary");

    return normalizeSecuritySoldiersSummaryResponse(payload);
  },

  async getSecurityRecords(params?: {
    page?: number;
    limit?: number;
  }): Promise<{ records: SecurityRecord[]; meta?: PaginatedMeta }> {
    const page = params?.page ?? 1;
    const limit = params?.limit ?? 100;

    const res = await fetch(
      `${BASE_URL}security/records?page=${page}&limit=${limit}`,
      {
        method: "GET",
        headers: authHeaders(),
      },
    );

    const payload = await handleResponse<
      PaginatedResponse<BackendSecurityRecord> | BackendSecurityRecord[] | { data?: BackendSecurityRecord[] }
    >(res, "Failed to fetch security records");
    const normalized = normalizeListResponse(payload);

    return {
      records: normalized.records,
      meta: normalized.meta,
    };
  },

  async getSecurityRecord(soldierId: string | number): Promise<SecurityRecord> {
    const res = await fetch(`${BASE_URL}security/records/${soldierId}`, {
      method: "GET",
      headers: authHeaders(),
    });

    const payload = await handleResponse<BackendSecurityRecord | { data: BackendSecurityRecord }>(
      res,
      "Failed to fetch security record",
    );
    const record = "data" in payload ? payload.data : payload;

    return normalizeSecurityRecord(record);
  },

  async upsertSecurityRecord(
    soldierId: string | number,
    payload: { status: SecurityStatus; notes?: string },
  ): Promise<SecurityRecord> {
    const res = await fetch(`${BASE_URL}security/records/${soldierId}`, {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify({
        status: uiStatusToBackend(payload.status),
        notes: payload.notes ?? "",
      }),
    });

    const data = await handleResponse<BackendSecurityRecord | { data: BackendSecurityRecord }>(
      res,
      "Failed to save security record",
    );
    const record = "data" in data ? data.data : data;

    return normalizeSecurityRecord(record);
  },

  async deleteSecurityRecord(soldierId: string | number): Promise<void> {
    const res = await fetch(`${BASE_URL}security/records/${soldierId}`, {
      method: "DELETE",
      headers: authHeaders(),
    });

    await handleResponse<void>(res, "Failed to delete security record");
  },
};
