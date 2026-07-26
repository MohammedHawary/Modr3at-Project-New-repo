import { authService } from "../authService";

const BASE_URL = import.meta.env.VITE_BASE_URL;

const authHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${authService.getToken()}`,
});

// ========== Interfaces ==========

export interface SoldierUnit {
  id: number;
  name: string;
}

export interface SoldierRound {
  id: number;
  date: string;
  req_soldiers_number: number;
}

export interface SoldierArm {
  id: number;
  name: string;
}

export interface SoldierDirection {
  id: number;
  name: string;
}

export interface SoldierPhysical {
  id: number;
  pushup: number;
  crunches: number;
  pullup: number;
  modified_running: number;
  cross_country_running: number;
  pushup_percentage: number;
  crunches_percentage: number;
  pullup_percentage: number;
  modified_running_percentage: number;
  cross_country_running_percentage: number;
  percentage: number;
  level: string;
}

export interface Soldier {
  id: number;
  createdDate: string;
  updatedDate: string;
  deletedDate: string | null;
  military_number: string;
  national_id: string | null;
  registry_number: string;
  name: string;
  province: string;
  qualification: string;
  conscription_date: string;
  arrival_date: string;
  deport_date: string | null;
  status: string;
  existency_status: string | null;
  religion: string;
  marital_status: string;
  economical_status: string | null;
  security_status: string | null;
  job: string | null;
  isInjected: boolean;
  shooting_status: string | null;
  illiteracy_status: string | null;
  unit: SoldierUnit | null;
  wing: unknown | null;
  company: unknown | null;
  round: SoldierRound | null;
  arm: SoldierArm | null;
  academic_specialization: unknown | null;
  direction: SoldierDirection | null;
  destination_unit: unknown | null;
  physicals: SoldierPhysical[];
  internal_medical_cases: unknown[];
  external_medical_cases: unknown[];
  lagna_olya_medical_cases: unknown[];
  emergency_medical_cases: unknown[];
  shootings: unknown[];
}

export interface SoldiersResponse {
  data: Soldier[];
  statusCode: number;
  count: number;
  currentPage: number;
  lastPage: number;
  nextPage: number;
  prevPage: number;
}

export interface CreateSoldierBody {
  military_number: string;
  national_id?: string;
  registry_number: string;
  name: string;
  province: string;
  qualification: string;
  conscription_date: string;
  arrival_date: string;
  religion: string;
  marital_status: string;
  economical_status?: string;
  unit_id?: number;
}

export interface UpdateSoldierBody extends Partial<CreateSoldierBody> {}

export interface GetSoldiersParams {
  take?: number;
  page?: number;
  order?: string;
  sort?: string;
  search?: string;
  medicalStatus?: string;
  physicalLevel?: string;
  fromPercentage?: number;
  toPercentage?: number;
}

// ========== Service ==========

export const soldiersService = {
  // GET /api/soldiers
  getAll: async (params: GetSoldiersParams = { page: 1 }): Promise<SoldiersResponse> => {
    const query = new URLSearchParams();
    if (params.page !== undefined) query.append("page", params.page.toString());
    if (params.take !== undefined) query.append("take", params.take.toString());
    if (params.order !== undefined) query.append("order", params.order);
    if (params.sort !== undefined) query.append("sort", params.sort);
    if (params.search) query.append("search", params.search);
    if (params.medicalStatus) query.append("medicalStatus", params.medicalStatus);
    if (params.physicalLevel) query.append("physicalLevel", params.physicalLevel);
    if (params.fromPercentage !== undefined && params.fromPercentage !== null) {
      query.append("fromPercentage", params.fromPercentage.toString());
    }
    if (params.toPercentage !== undefined && params.toPercentage !== null) {
      query.append("toPercentage", params.toPercentage.toString());
    }

    const res = await fetch(`${BASE_URL}soldiers?${query.toString()}`, {
      method: "GET",
      headers: authHeaders(),
    });

    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.message || "Failed to fetch soldiers");
    }

    return res.json();
  },

  // GET /api/soldiers/{id}
  getById: async (id: number): Promise<Soldier> => {
    const res = await fetch(`${BASE_URL}soldiers/${id}`, {
      method: "GET",
      headers: authHeaders(),
    });

    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.message || "Soldier not found");
    }

    return res.json();
  },

  // POST /api/soldiers
  create: async (body: CreateSoldierBody): Promise<Soldier> => {
    const res = await fetch(`${BASE_URL}soldiers`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.message || "Failed to create soldier");
    }

    return res.json();
  },

  // PATCH /api/soldiers/{id}
  update: async (id: number, body: UpdateSoldierBody): Promise<Soldier> => {
    const res = await fetch(`${BASE_URL}soldiers/${id}`, {
      method: "PATCH",
      headers: authHeaders(),
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.message || "Failed to update soldier");
    }

    return res.json();
  },

  // DELETE /api/soldiers/{id}
  delete: async (id: number): Promise<void> => {
    const res = await fetch(`${BASE_URL}soldiers/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });

    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.message || "Failed to delete soldier");
    }
  },
};