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

export type FrontendClinicType = "داخلية" | "خارجية" | "طوارئ" | "لجنة عليا";

const clinicToBackend: Record<FrontendClinicType, string> = {
  "داخلية": "internal_clinic",
  "خارجية": "external_clinic",
  "طوارئ": "emergancy_clinic",
  "لجنة عليا": "lgna_olia_clinic",
};

const clinicToFrontend: Record<string, FrontendClinicType> = {
  internal_clinic: "داخلية",
  external_clinic: "خارجية",
  emergancy_clinic: "طوارئ",
  lgna_olia_clinic: "لجنة عليا",
  "داخلية": "داخلية",
  "خارجية": "خارجية",
  "طوارئ": "طوارئ",
  "لجنة عليا": "لجنة عليا",
};

export interface MedicalVisitRecord {
  id: number;
  soldierId: number;
  soldier?: {
    name?: string;
    militaryNumber?: string;
    unit?: { name?: string } | null;
  } | null;
  clinic: string;
  date: string;
  diagnosis: string;
  treatment: string;
  hospital: string | null;
  procedure: string | null;
  medicalStatus: string | null;
  notes: string | null;
  externalNotes: string | null;
  emergencyNotes: string | null;
  committeeNotes: string | null;
  resultProcedure: string | null;
  resultTreatment: string | null;
  resultMedicalStatus: string | null;
  resultNotes: string | null;
  referredTo: string | null;
  referralDate: string | null;
  createdAt: string;
}

export interface MedicalVisitListResponse {
  data: MedicalVisitRecord[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
  };
}

export interface MedicalVisitPayload {
  soldierId: string | number;
  clinic: FrontendClinicType;
  date: string;
  diagnosis?: string;
  treatment?: string;
  hospital?: string;
  procedure?: string;
  medicalStatus?: string;
  notes?: string;
  externalNotes?: string;
  emergencyNotes?: string;
  committeeNotes?: string;
  resultProcedure?: string;
  resultTreatment?: string;
  resultMedicalStatus?: string;
  resultNotes?: string;
  referredTo?: FrontendClinicType;
  referralDate?: string;
}

export interface GetMedicalVisitsParams {
  page?: number;
  limit?: number;
  soldierId?: string | number;
  startDate?: string;
  endDate?: string;
  unitId?: string | number;
  phaseId?: string | number;
  clinic?: FrontendClinicType;
  resultStatus?: "pending" | "done" | "all";
  search?: string;
}

export interface MedicalStatisticsData {
  byClinic: Record<FrontendClinicType, number>;
  totalVisits: number;
  totalDismissals: number;
  pendingDismissals: number;
  approvedDismissals: number;
  rejectedDismissals: number;
  otherResults: number;
  todayVisits: number;
  todayDismissals: number;
}

export interface GetMedicalStatisticsParams {
  phaseId?: string | number;
}

const buildQuery = (params?: GetMedicalVisitsParams) => {
  const searchParams = new URLSearchParams();

  if (!params) return "";

  if (typeof params.page === "number") searchParams.append("page", String(params.page));
  if (typeof params.limit === "number") searchParams.append("limit", String(params.limit));
  if (params.soldierId) searchParams.append("soldierId", String(params.soldierId));
  if (params.startDate) searchParams.append("startDate", params.startDate);
  if (params.endDate) searchParams.append("endDate", params.endDate);
  if (params.unitId) searchParams.append("unitId", String(params.unitId));
  if (params.phaseId) searchParams.append("phaseId", String(params.phaseId));
  if (params.clinic) searchParams.append("clinic", clinicToBackend[params.clinic]);
  if (params.resultStatus && params.resultStatus !== "all") searchParams.append("resultStatus", params.resultStatus);
  if (params.search?.trim()) searchParams.append("search", params.search.trim());

  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : "";
};

const buildStatisticsQuery = (params?: GetMedicalStatisticsParams) => {
  const searchParams = new URLSearchParams();
  if (params?.phaseId) searchParams.append("phaseId", String(params.phaseId));
  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : "";
};

const mapRecord = (record: MedicalVisitRecord) => ({
  id: String(record.id),
  soldierId: String(record.soldierId),
  soldierName: record.soldier?.name,
  soldierMilitaryNumber: record.soldier?.militaryNumber,
  soldierUnitName: record.soldier?.unit?.name,
  clinic: clinicToFrontend[record.clinic] || "داخلية",
  date: String(record.date).slice(0, 10),
  diagnosis: record.diagnosis || "",
  treatment: record.treatment || "",
  hospital: record.hospital || undefined,
  procedure: record.procedure || undefined,
  medicalStatus: record.medicalStatus || undefined,
  notes: record.notes || undefined,
  externalNotes: record.externalNotes || undefined,
  emergencyNotes: record.emergencyNotes || undefined,
  committeeNotes: record.committeeNotes || undefined,
  resultProcedure: record.resultProcedure || undefined,
  resultTreatment: record.resultTreatment || undefined,
  resultMedicalStatus: record.resultMedicalStatus || undefined,
  resultNotes: record.resultNotes || undefined,
  referredTo: record.referredTo ? clinicToFrontend[record.referredTo] || (record.referredTo as FrontendClinicType) : undefined,
  referralDate: record.referralDate ? String(record.referralDate).slice(0, 10) : undefined,
  createdAt: record.createdAt,
});

export const MedicalVisitsService = {
  async getStatistics(params?: GetMedicalStatisticsParams) {
    return handleResponse<MedicalStatisticsData>(
      await fetch(`${BASE_URL}medical-visits/statistics${buildStatisticsQuery(params)}`, {
        headers: authHeaders(),
      }),
      "فشل تحميل إحصائيات الطبية",
    );
  },

  async getAll(params?: GetMedicalVisitsParams) {
    const response = await handleResponse<MedicalVisitListResponse>(
      await fetch(`${BASE_URL}medical-visits${buildQuery(params)}`, {
        headers: authHeaders(),
      }),
      "فشل تحميل الكشوفات الطبية",
    );

    return {
      ...response,
      data: response.data.map(mapRecord),
    };
  },

  async create(payload: MedicalVisitPayload) {
    const response = await handleResponse<MedicalVisitRecord>(
      await fetch(`${BASE_URL}medical-visits`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          ...payload,
          soldierId: Number(payload.soldierId),
          clinic: clinicToBackend[payload.clinic],
          diagnosis: payload.diagnosis ?? "",
          treatment: payload.treatment ?? "",
          referredTo: payload.referredTo ? clinicToBackend[payload.referredTo] : undefined,
        }),
      }),
      "فشل تسجيل الكشف الطبي",
    );

    return mapRecord(response);
  },

  async update(id: string | number, payload: Partial<MedicalVisitPayload>) {
    const hasReferredTo = Object.prototype.hasOwnProperty.call(payload, "referredTo");
    const response = await handleResponse<MedicalVisitRecord>(
      await fetch(`${BASE_URL}medical-visits/${id}`, {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify({
          ...payload,
          clinic: payload.clinic ? clinicToBackend[payload.clinic] : undefined,
          referredTo: hasReferredTo ? (payload.referredTo ? clinicToBackend[payload.referredTo] : null) : undefined,
        }),
      }),
      "فشل تعديل الكشف الطبي",
    );

    return mapRecord(response);
  },

  async delete(id: string | number) {
    return handleResponse<void>(
      await fetch(`${BASE_URL}medical-visits/${id}`, {
        method: "DELETE",
        headers: authHeaders(),
      }),
      "فشل حذف الكشف الطبي",
    );
  },
};
