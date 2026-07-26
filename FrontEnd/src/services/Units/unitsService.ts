import { authService } from "../authService";

const BASE_URL = import.meta.env.VITE_BASE_URL;

const authHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${authService.getToken()}`,
});

// ========== Interfaces ==========

export interface SubUnit {
  id: string;
  name: string;
  type: string;
  commander: string;
  description: string;
}

export interface Unit {
  id: string;
  name: string;
  commander: string;
  description: string;
  subUnits?: SubUnit[];
}

export interface CreateUnitBody {
  name: string;
  commander: string;
  description: string;
}

export interface UpdateUnitBody {
  name?: string;
  commander?: string;
  description?: string;
}

export interface CreateSubUnitBody {
  name: string;
  type: "PLATOON";
  commander: string;
  description: string;
}

export interface UpdateSubUnitBody {
  name?: string;
  type?: "PLATOON";
  commander?: string;
  description?: string;
}

// ========== Service ==========

export const unitsService = {
  // GET /api/v1/units
  getAll: async (): Promise<Unit[]> => {
    const res = await fetch(`${BASE_URL}units`, {
      method: "GET",
      headers: authHeaders(),
    });

    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.message || "Failed to fetch units");
    }

    return res.json();
  },

  // GET /api/v1/units/{id}
  getById: async (id: string): Promise<Unit> => {
    const res = await fetch(`${BASE_URL}units/${id}`, {
      method: "GET",
      headers: authHeaders(),
    });

    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.message || "Unit not found");
    }

    return res.json();
  },

  // POST /api/v1/units
  create: async (body: CreateUnitBody): Promise<Unit> => {
    const res = await fetch(`${BASE_URL}units`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.message || "Failed to create unit");
    }

    return res.json();
  },

  // PUT /api/v1/units/{id}
  update: async (id: string, body: UpdateUnitBody): Promise<Unit> => {
    const res = await fetch(`${BASE_URL}units/${id}`, {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.message || "Failed to update unit");
    }

    return res.json();
  },

  // DELETE /api/v1/units/{id}
  delete: async (id: string): Promise<void> => {
    const res = await fetch(`${BASE_URL}units/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });

    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.message || "Failed to delete unit");
    }
  },

  // POST /api/v1/units/{unitId}/sub-units
  createSubUnit: async (unitId: string, body: CreateSubUnitBody): Promise<SubUnit> => {
    const res = await fetch(`${BASE_URL}units/${unitId}/sub-units`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.message || "Failed to create sub-unit");
    }

    return res.json();
  },



  // PUT /api/v1/sub-units/{id}
  updateSubUnit: async (id: string, body: UpdateSubUnitBody): Promise<SubUnit> => {
    const res = await fetch(`${BASE_URL}sub-units/${id}`, {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.message || "Failed to update sub-unit");
    }

    return res.json();
  },

  // DELETE /api/v1/sub-units/{id}
  deleteSubUnit: async (id: string): Promise<void> => {
    const res = await fetch(`${BASE_URL}sub-units/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });

    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.message || "Failed to delete sub-unit");
    }
  },
};