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

export interface Soldier {
  id: string;
  name: string;
  militaryNumber: string;
  registryNumber: string;
  unitId: string;
  unit?: {
    id: string;
    name: string;
  };
  subUnit?: {
    id: string;
    name: string;
  };
  barracks?: {
    id: string;
    name: string;
  };
  weapon?: {
    id: number;
    name: string;
  };
  specialization?: {
    id: number;
    name: string;
  };
  religion: "مسلم" | "مسيحى";
  governorate: string;
  maritalStatus: "أعزب" | "متزوج" | "أخرى";
  phaseId: string;
  createdAt: string;
  subUnitId?: string;
  barracksId?: string;
  economicStatus?: string;
  attendanceTypeId?: number;
  attendanceType?: {
    id: string;
    name: string;
  };
  subAttendanceType?: {
    id: string;
    name: string;
  };
  secondaryAttendance?: string;
  qualification?: string;
  transferUnit?: string;
  transferDate?: string;
  arrivalDate?: string;
  economicStatusAr?: string;
  arrivalDateAr?: string;
  attendanceAr?: string;
  secondaryAttendanceAr?: string;
  transferUnitAr?: string;
  religionAr?: string;
  maritalStatusAr?: string;
}

export interface SoldiersListMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export interface SoldiersListResponse {
  data: Soldier[];
  meta: SoldiersListMeta;
}

export interface CreateSoldierPayload {
  name: string;
  militaryNumber: string;
  nationalId?: string;
  registryNumber: string;
  phone?: string;
  unitId?: number;
  subUnitId?: number;
  barracksId?: number;
  phaseId?: string | number;
  weaponId?: number;
  specializationId?: number;
  religion?: "MUSLIM" | "CHRISTIAN" | "JEWISH" | "OTHER";
  governorate?: string;
  maritalStatus?: "SINGLE" | "MARRIED" | "DIVORCED" | "WIDOWED";
  economicStatus?: "LOW" | "MEDIUM" | "HIGH";
  attendanceTypeId?: number;
  subAttendanceTypeId?: number;
  qualification?: string;
  transferUnitId?: number;
  transferDate?: string;
  arrivalDate?: string;
}

export interface UpdateSoldierPayload extends Partial<CreateSoldierPayload> {}

export interface BulkCreateSoldierPayload {
  militaryNumber: string;
  name: string;
  nationalId?: string;
  registryNumber: string;
  phone?: string;
  attendanceTypeId?: number;
  unitId?: number;
  phaseId?: string | number;
  specializationId?: number;
  weaponId?: number;
  religion?: string;
  governorate?: string;
  maritalStatus?: string;
  qualification?: string;
  economicStatus?: string;
}

export interface BulkCreateSoldierError {
  index: number;
  field: string;
  message: string;
}

export interface BulkCreateSoldiersErrorBody {
  statusCode: number;
  message: string;
  error: string;
  errors: BulkCreateSoldierError[];
}

export interface BulkCreateSoldiersResponse {
  success: boolean;
  created: number;
  errors: BulkCreateSoldierError[];
}

export interface BulkUpdateSoldiersPayload {
  soldierIds: (string | number)[];
  unitId?: number;
  subUnitId?: number;
  barracksId?: number;
  transferUnit?: string;
  attendanceTypeId?: number;
  secondaryAttendance?: string;
  subAttendanceTypeId?: number;
}

export interface BulkHousingPayload {
  soldierIds: (string | number)[];
  subUnitId?: number | null;
  barracksId?: number | null;
}

export interface BulkUpdateAttendancePayload {
  soldierIds: (string | number)[];
  attendance: string;
}

export interface BulkUpdateByRegistryEntry {
  registryNumber: string;
  name?: string;
  militaryNumber?: string;
  unitId?: number;
  subUnitId?: number | null;
  barracksId?: number | null;
  phaseId?: number | null;
  weaponId?: number;
  specializationId?: number;
  religion?: string;
  governorate?: string;
  maritalStatus?: string;
  economicStatus?: string;
  qualification?: string;
  attendanceTypeId?: number;
  subAttendanceTypeId?: number | null;
  transferUnitId?: number;
  transferDate?: string;
  arrivalDate?: string;
}

export interface BulkUpdateByRegistryError {
  index?: number;
  row: number;
  registryNumber?: string;
  field: string;
  message: string;
}

export interface BulkUpdateByRegistryResponse {
  updated: number;
  errors?: BulkUpdateByRegistryError[];
}

interface BulkUpdateByRegistryErrorBody {
  updated?: number;
  data?: {
    updated?: number;
    errors?: BulkUpdateByRegistryError[];
  };
  errors?: BulkUpdateByRegistryError[];
  message?: string | {
    updated?: number;
    errors?: BulkUpdateByRegistryError[];
  };
  error?: string;
}

export class BulkCreateSoldiersError extends Error {
  errors: BulkCreateSoldierError[];
  statusCode?: number;

  constructor(body: BulkCreateSoldiersErrorBody) {
    super(body.message || "Some soldiers have validation errors");
    this.name = "BulkCreateSoldiersError";
    this.errors = body.errors || [];
    this.statusCode = body.statusCode;
  }
}

export interface GetSoldiersParams {
  phaseId?: string;
  unitId?: string;
  subUnitId?: string;
  barracksId?: string;
  housingStatus?: 'housed' | 'unhoused';
  search?: string;
  governorate?: string;
  religion?: string;
  maritalStatus?: string;
  economicStatus?: string;
  attendanceTypeId?: number;
  subAttendanceTypeId?: number;
  qualification?: string;
  weapon?: string;
  serumType?: string;
  serumStatus?: 'taken' | 'not_taken' | 'all';
  bloodDonationStatus?: 'donated' | 'not_donated' | 'all';
  transferUnit?:
    | string
    | {
        id: number;
        name: string;
      };
  limit?: number;
  page?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface GetUnhousedSoldiersParams {
  phaseId?: string;
  unitId?: string;
  search?: string;
}

const buildQuery = (params?: GetSoldiersParams) => {
  const searchParams = new URLSearchParams();

  if (!params) return "";

  if (params.phaseId) searchParams.append("phaseId", params.phaseId);
  if (params.unitId) searchParams.append("unitId", params.unitId);
  if (params.subUnitId) searchParams.append("subUnitId", params.subUnitId);
  if (params.barracksId) searchParams.append("barracksId", params.barracksId);
  if (params.housingStatus) searchParams.append("housingStatus", params.housingStatus);
  if (params.search) searchParams.append("search", params.search);
  if (params.governorate) searchParams.append("governorate", params.governorate);
  if (params.religion) searchParams.append("religion", params.religion);
  if (params.maritalStatus) searchParams.append("maritalStatus", params.maritalStatus);
  if (params.economicStatus) searchParams.append("economicStatus", params.economicStatus);
  if (params.attendanceTypeId) searchParams.append("attendanceTypeId", String(params.attendanceTypeId));
  if (params.subAttendanceTypeId) searchParams.append("subAttendanceTypeId", String(params.subAttendanceTypeId));
  if (params.qualification) searchParams.append("qualification", params.qualification);
  if (params.weapon) searchParams.append("weapon", params.weapon);
  if (params.serumType) searchParams.append("serumType", params.serumType);
  if (params.serumStatus) searchParams.append("serumStatus", params.serumStatus);
  if (params.bloodDonationStatus) searchParams.append("bloodDonationStatus", params.bloodDonationStatus);
  if (params.transferUnit) searchParams.append("transferUnit", params.transferUnit);
  if (typeof params.limit === "number") searchParams.append("limit", String(params.limit));
  if (typeof params.page === "number") searchParams.append("page", String(params.page));
  if (params.sortBy) searchParams.append("sortBy", params.sortBy);
  if (params.sortOrder) searchParams.append("sortOrder", params.sortOrder);

  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : "";
};

export const soldiersService = {
  async getSoldiers(params?: GetSoldiersParams): Promise<SoldiersListResponse> {
    const res = await fetch(`${BASE_URL}soldiers${buildQuery(params)}`, {
      method: "GET",
      headers: authHeaders(),
    });

    return handleResponse<SoldiersListResponse>(res, "Failed to fetch soldiers");
  },

  async getUnhousedSoldiers(params?: GetUnhousedSoldiersParams): Promise<Soldier[]> {
    const res = await fetch(`${BASE_URL}soldiers/unhoused${buildQuery(params)}`, {
      method: "GET",
      headers: authHeaders(),
    });

    return handleResponse<Soldier[]>(res, "Failed to fetch unhoused soldiers");
  },

  async getSoldierById(id: string): Promise<Soldier> {
    const res = await fetch(`${BASE_URL}soldiers/${id}`, {
      method: "GET",
      headers: authHeaders(),
    });

    return handleResponse<Soldier>(res, "Failed to fetch soldier details");
  },

  async createSoldier(payload: CreateSoldierPayload): Promise<Soldier> {
    const res = await fetch(`${BASE_URL}soldiers`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });

    return handleResponse<Soldier>(res, "Failed to create soldier");
  },

  async bulkUpdateSoldiers(payload: BulkUpdateSoldiersPayload): Promise<{ success: boolean; updatedCount: number }> {
    const res = await fetch(`${BASE_URL}soldiers/bulk-update`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });

    return handleResponse<{ success: boolean; updatedCount: number }>(res, "Failed to bulk update soldiers");
  },

  async bulkUpdateAttendance(payload: BulkUpdateAttendancePayload): Promise<{ success: boolean; updated: number }> {
    const res = await fetch(`${BASE_URL}soldiers/bulk-attendance`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });

    return handleResponse<{ success: boolean; updated: number }>(res, "Failed to bulk update attendance");
  },

  async bulkHousing(payload: BulkHousingPayload): Promise<{ success: boolean; updated: number }> {
    const res = await fetch(`${BASE_URL}soldiers/bulk-housing`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });

    return handleResponse<{ success: boolean; updated: number }>(res, "Failed to update housing");
  },

  async bulkCreateSoldiers(payload: BulkCreateSoldierPayload[]): Promise<BulkCreateSoldiersResponse> {
    const res = await fetch(`${BASE_URL}soldiers/bulk`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      let errorBody: Partial<BulkCreateSoldiersErrorBody> = {};

      try {
        errorBody = await res.json();
      } catch {
        errorBody = {};
      }

      if (res.status === 400 && Array.isArray(errorBody.errors)) {
        throw new BulkCreateSoldiersError(errorBody as BulkCreateSoldiersErrorBody);
      }

      throw new Error(errorBody.message || errorBody.error || "Failed to bulk create soldiers");
    }

    return handleResponse<BulkCreateSoldiersResponse>(res, "Failed to bulk create soldiers");
  },

  async bulkUpdateByRegistry(payload: { updates: BulkUpdateByRegistryEntry[] }): Promise<BulkUpdateByRegistryResponse> {
    const res = await fetch(`${BASE_URL}soldiers/bulk-update`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      let errorBody: BulkUpdateByRegistryErrorBody = {};

      try {
        errorBody = await res.json();
      } catch {
        errorBody = {};
      }

      const messageBody = typeof errorBody.message === "object" ? errorBody.message : undefined;
      const errors = Array.isArray(errorBody.errors)
        ? errorBody.errors
        : Array.isArray(errorBody.data?.errors)
          ? errorBody.data.errors
          : Array.isArray(messageBody?.errors)
            ? messageBody.errors
          : [];

      if (res.status === 400 && errors.length > 0) {
        return {
          updated: errorBody.updated ?? errorBody.data?.updated ?? messageBody?.updated ?? 0,
          errors,
        };
      }

      throw new Error(
        (typeof errorBody.message === "string" ? errorBody.message : undefined) ||
          errorBody.error ||
          "Failed to bulk update soldiers",
      );
    }

    return handleResponse<BulkUpdateByRegistryResponse>(res, "Failed to bulk update soldiers");
  },

  async updateSoldier(id: string, payload: UpdateSoldierPayload): Promise<Soldier> {
    const res = await fetch(`${BASE_URL}soldiers/${id}`, {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });

    return handleResponse<Soldier>(res, "Failed to update soldier");
  },

  async deleteSoldier(id: string): Promise<void> {
    const res = await fetch(`${BASE_URL}soldiers/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });

    return handleResponse<void>(res, "Failed to delete soldier");
  },
};
