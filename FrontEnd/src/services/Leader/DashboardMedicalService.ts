import { authService } from "@/services/authService";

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
    } catch {}
    throw new Error(errorMessage);
  }

  return res.json();
};

export interface DashboardMedicalSummaryParams {
  page?: number;
  limit?: number;
  phaseId?: string | number | null;
  unitId?: string | number;
  clinic?: string;
  specialty?: string;
  hospital?: string;
  resultStatus?: "pending" | "done" | "";
  pendingClinic?: "committee" | "external" | "";
  search?: string;
  sortBy?: "totalVisits" | "name" | "militaryNumber";
  sortOrder?: "asc" | "desc";
}

export interface DashboardMedicalSummaryRow {
  soldierId: number;
  soldierName: string;
  militaryNumber: string;
  registryNumber: string;
  unit: { id: number; name: string } | null;
  clinics: {
    internal: number;
    external: number;
    emergency: number;
    committee: number;
  };
  clinicDates: {
    internal: string | null;
    external: string | null;
    emergency: string | null;
    committee: string | null;
  };
  clinicDateSources: {
    internal: "visit" | "referral" | "committee" | null;
    external: "visit" | "referral" | "committee" | null;
    emergency: "visit" | "referral" | "committee" | null;
    committee: "visit" | "referral" | "committee" | null;
  };
  totalVisits: number;
  latestVisitDate: string | null;
  pendingCommitteeCount: number;
  pendingExternalCount: number;
  completedCommitteeCount: number;
}

export interface DashboardMedicalSummaryResponse {
  data: DashboardMedicalSummaryRow[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
  };
  stats: {
    soldiersWithRecords: number;
    totalVisits: number;
    totalDismissals: number;
    pendingCount: number;
    pendingExternalCount: number;
    clinics: {
      internal: number;
      external: number;
      emergency: number;
      committee: number;
    };
  };
}

export interface DashboardMedicalHistoryResponse {
  soldier: {
    id: number;
    name: string;
    militaryNumber: string;
    unitName: string | null;
  };
  visits: Array<{
    id: number;
    clinic: string;
    date: string;
    diagnosis: string;
    treatment: string;
    resultTreatment: string | null;
    notes: string | null;
    externalNotes: string | null;
    emergencyNotes: string | null;
    committeeNotes: string | null;
    hospital: string | null;
    procedure: string | null;
    medicalStatus: string | null;
    resultProcedure: string | null;
    resultMedicalStatus: string | null;
    resultNotes: string | null;
    referredTo: string | null;
    referralDate: string | null;
  }>;
  dismissals: Array<{
    id: number;
    scheduledDate: string;
    reason: string;
    result: string | null;
    resultDate: string | null;
    notes: string | null;
  }>;
}

const appendParam = (params: URLSearchParams, key: string, value: unknown) => {
  if (value !== undefined && value !== null && value !== "") {
    params.append(key, String(value));
  }
};

export const dashboardMedicalService = {
  async getSummary(params: DashboardMedicalSummaryParams): Promise<DashboardMedicalSummaryResponse> {
    const searchParams = new URLSearchParams();
    appendParam(searchParams, "page", params.page);
    appendParam(searchParams, "limit", params.limit);
    appendParam(searchParams, "phaseId", params.phaseId);
    appendParam(searchParams, "unitId", params.unitId);
    appendParam(searchParams, "clinic", params.clinic);
    appendParam(searchParams, "specialty", params.specialty);
    appendParam(searchParams, "hospital", params.hospital);
    appendParam(searchParams, "resultStatus", params.resultStatus);
    appendParam(searchParams, "pendingClinic", params.pendingClinic);
    appendParam(searchParams, "search", params.search);
    appendParam(searchParams, "sortBy", params.sortBy);
    appendParam(searchParams, "sortOrder", params.sortOrder);

    const res = await fetch(`${BASE_URL}dashboard/medical-summary?${searchParams.toString()}`, {
      headers: authHeaders(),
    });
    return handleResponse<DashboardMedicalSummaryResponse>(res, "Failed to fetch medical summary");
  },

  async getHistory(soldierId: string | number, phaseId?: string | number | null): Promise<DashboardMedicalHistoryResponse> {
    const searchParams = new URLSearchParams();
    appendParam(searchParams, "phaseId", phaseId);
    const query = searchParams.toString();
    const res = await fetch(`${BASE_URL}dashboard/medical-history/${soldierId}${query ? `?${query}` : ""}`, {
      headers: authHeaders(),
    });
    return handleResponse<DashboardMedicalHistoryResponse>(res, "Failed to fetch medical history");
  },
};
