export interface SupplyDistributionFilters {
  page?: number;
  limit?: number;
  soldierId?: number;
  supplyItemId?: number;
  unitId?: number;
  distributed?: boolean;
  search?: string;
  distributedFrom?: string;
  distributedTo?: string;
  sortBy?: "createdAt" | "distributedAt";
  sortOrder?: "asc" | "desc";
}
