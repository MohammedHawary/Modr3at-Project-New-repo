import { authService } from "@/services/authService";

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

type ApiEnvelope<T> = T | { data: T };

export interface PaginatedMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginatedMeta;
}

export interface SocialStatusTypeApi {
  id: number;
  name: string;
  description?: string | null;
  isCritical: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface SocialRecordApi {
  id: number;
  soldierId: number;
  soldier?: {
    id: number;
    phaseId?: number | null;
    unitId?: number | null;
    name: string;
    militaryNumber: string;
    governorate?: string | null;
    religion?: string | null;
    unit?: {
      id: number;
      name: string;
    } | null;
  } | null;
  socialStatusTypeId: number;
  date: string;
  notes?: string | null;
  createdBy?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SocialStatsApi {
  totalRecords: number;
  uniqueSoldiers: number;
  topStatusTypes: Array<{
    id: number;
    name: string;
    count: number;
  }>;
  repeatedSoldiersCount: number;
  repeatedSoldiers: Array<{
    soldierId: number;
    name: string;
    militaryNumber: string;
    unit?: {
      id: number;
      name: string;
    } | null;
    count: number;
    latestDate?: string | null;
  }>;
}

export interface LeaderSocialRecordApi {
  id: number;
  soldierId: number;
  soldier?: {
    id: number;
    phaseId?: number | null;
    unitId?: number | null;
    name: string;
    militaryNumber: string;
    governorate?: string | null;
    religion?: string | null;
    unit?: {
      id: number;
      name: string;
    } | null;
  } | null;
  statusTypeId: number;
  statusTypeName: string;
  notes: string;
  date: string;
}

export interface LeaderSocialRecordsResponse extends PaginatedResponse<LeaderSocialRecordApi> {
  summary: {
    totalRecords: number;
    uniqueSoldiers: number;
  };
}

export interface CreateSocialRecordPayload {
  soldierId: number;
  socialStatusTypeId: number;
  date: string;
  notes?: string;
  createdBy?: string | null;
}

export interface UpdateSocialRecordPayload {
  socialStatusTypeId?: number;
  date?: string;
  notes?: string;
  createdBy?: string | null;
}

const unwrap = <T>(payload: ApiEnvelope<T>): T => {
  if (payload && typeof payload === "object" && "data" in payload) {
    return payload.data;
  }

  return payload;
};

const normalizeStatusType = (
  type: SocialStatusTypeApi,
): SocialStatusTypeApi => ({
  ...type,
  id: Number(type.id),
});

const normalizeRecord = (record: SocialRecordApi): SocialRecordApi => ({
  ...record,
  id: Number(record.id),
  soldierId: Number(record.soldierId),
  socialStatusTypeId: Number(record.socialStatusTypeId),
  notes: record.notes ?? "",
});

const normalizeLeaderRecord = (record: LeaderSocialRecordApi): LeaderSocialRecordApi => ({
  ...record,
  id: Number(record.id),
  soldierId: Number(record.soldierId),
  statusTypeId: Number(record.statusTypeId),
  notes: record.notes ?? "",
  date: record.date?.split("T")[0] || record.date,
});

const unwrapLeaderResponse = (
  payload: ApiEnvelope<LeaderSocialRecordsResponse>,
): LeaderSocialRecordsResponse => {
  if (
    payload &&
    typeof payload === "object" &&
    "meta" in payload &&
    "summary" in payload
  ) {
    return payload as LeaderSocialRecordsResponse;
  }

  return unwrap(payload);
};

export const socialService = {
  async getStatusTypes(): Promise<SocialStatusTypeApi[]> {
    const res = await fetch(`${BASE_URL}social-status-types`, {
      method: "GET",
      headers: authHeaders(),
    });

    const payload = await handleResponse<
      ApiEnvelope<PaginatedResponse<SocialStatusTypeApi> | SocialStatusTypeApi[]>
    >(res, "Failed to fetch social status types");
    const response = unwrap(payload);
    const records = Array.isArray(response) ? response : response.data;

    return records.map(normalizeStatusType);
  },

  async createStatusType(payload: {
    name: string;
    description?: string;
    isCritical?: boolean;
    sortOrder?: number;
  }): Promise<SocialStatusTypeApi> {
    const res = await fetch(`${BASE_URL}social-status-types`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });

    const data = await handleResponse<ApiEnvelope<SocialStatusTypeApi>>(
      res,
      "Failed to create social status type",
    );

    return normalizeStatusType(unwrap(data));
  },

  async updateStatusType(
    id: string | number,
    payload: {
      name?: string;
      description?: string;
      isCritical?: boolean;
      sortOrder?: number;
    },
  ): Promise<SocialStatusTypeApi> {
    const res = await fetch(`${BASE_URL}social-status-types/${id}`, {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });

    const data = await handleResponse<ApiEnvelope<SocialStatusTypeApi>>(
      res,
      "Failed to update social status type",
    );

    return normalizeStatusType(unwrap(data));
  },

  async deleteStatusType(id: string | number): Promise<void> {
    const res = await fetch(`${BASE_URL}social-status-types/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });

    await handleResponse<void>(res, "Failed to delete social status type");
  },

  async getRecords(params?: {
    page?: number;
    limit?: number;
    phaseId?: string | number;
    unitId?: string | number;
    socialStatusTypeId?: string | number;
    search?: string;
    religion?: string;
    governorate?: string;
  }): Promise<PaginatedResponse<SocialRecordApi>> {
    const query = new URLSearchParams();
    query.set("page", String(params?.page ?? 1));
    query.set("limit", String(params?.limit ?? 10));
    if (params?.phaseId) query.set("phaseId", String(params.phaseId));
    if (params?.unitId) query.set("unitId", String(params.unitId));
    if (params?.socialStatusTypeId) query.set("socialStatusTypeId", String(params.socialStatusTypeId));
    if (params?.search) query.set("search", params.search);
    if (params?.religion) query.set("religion", params.religion);
    if (params?.governorate) query.set("governorate", params.governorate);

    const res = await fetch(
      `${BASE_URL}soldier-social-records?${query.toString()}`,
      {
        method: "GET",
        headers: authHeaders(),
      },
    );

    const payload = await handleResponse<ApiEnvelope<PaginatedResponse<SocialRecordApi>>>(
      res,
      "Failed to fetch soldier social records",
    );
    const response = unwrap(payload);
    const records = Array.isArray(response) ? response : response.data || [];

    return {
      data: records.map(normalizeRecord),
      meta: Array.isArray(response)
        ? {
            total: records.length,
            page: params?.page ?? 1,
            limit: params?.limit ?? records.length,
            totalPages: 1,
            hasPreviousPage: false,
            hasNextPage: false,
          }
        : response.meta,
    };
  },

  async getStats(params?: {
    phaseId?: string | number;
    unitId?: string | number;
  }): Promise<SocialStatsApi> {
    const query = new URLSearchParams();
    if (params?.phaseId) query.set("phaseId", String(params.phaseId));
    if (params?.unitId) query.set("unitId", String(params.unitId));

    const res = await fetch(
      `${BASE_URL}soldier-social-records/stats${query.toString() ? `?${query.toString()}` : ""}`,
      {
        method: "GET",
        headers: authHeaders(),
      },
    );

    const payload = await handleResponse<ApiEnvelope<SocialStatsApi>>(
      res,
      "Failed to fetch soldier social stats",
    );

    return unwrap(payload);
  },

  async getLeaderRecords(params?: {
    page?: number;
    limit?: number;
    phaseId?: string | number;
    unitId?: string | number;
    socialStatusTypeId?: string | number;
    search?: string;
  }): Promise<LeaderSocialRecordsResponse> {
    const query = new URLSearchParams();
    query.set("page", String(params?.page ?? 1));
    query.set("limit", String(params?.limit ?? 10));
    if (params?.phaseId) query.set("phaseId", String(params.phaseId));
    if (params?.unitId) query.set("unitId", String(params.unitId));
    if (params?.socialStatusTypeId) {
      query.set("socialStatusTypeId", String(params.socialStatusTypeId));
    }
    if (params?.search) query.set("search", params.search);

    const res = await fetch(
      `${BASE_URL}soldier-social-records/leader?${query.toString()}`,
      {
        method: "GET",
        headers: authHeaders(),
      },
    );

    const payload = await handleResponse<ApiEnvelope<LeaderSocialRecordsResponse>>(
      res,
      "Failed to fetch leader social records",
    );
    const response = unwrapLeaderResponse(payload);

    return {
      ...response,
      data: response.data.map(normalizeLeaderRecord),
    };
  },

  async createRecord(payload: CreateSocialRecordPayload): Promise<SocialRecordApi> {
    const res = await fetch(`${BASE_URL}soldier-social-records`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });

    const data = await handleResponse<ApiEnvelope<SocialRecordApi>>(
      res,
      "Failed to create soldier social record",
    );

    return normalizeRecord(unwrap(data));
  },

  async updateRecord(
    id: string | number,
    payload: UpdateSocialRecordPayload,
  ): Promise<SocialRecordApi> {
    const res = await fetch(`${BASE_URL}soldier-social-records/${id}`, {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });

    const data = await handleResponse<ApiEnvelope<SocialRecordApi>>(
      res,
      "Failed to update soldier social record",
    );

    return normalizeRecord(unwrap(data));
  },

  async deleteRecord(id: string | number): Promise<void> {
    const res = await fetch(`${BASE_URL}soldier-social-records/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });

    await handleResponse<void>(res, "Failed to delete soldier social record");
  },
};
