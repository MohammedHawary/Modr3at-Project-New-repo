export type ShootingTestWithRelations = {
  id: number;
  soldierId: number;
  shootingTypeId: number;
  score: number;
  date: Date;
  notes: string | null;
  createdAt: Date;
  soldier?: {
    id: number;
    name: string;
    militaryNumber: string;
    unit?: { id: number; name: string } | null;
  } | null;
  shootingType?: { id: number; name: string; scoreRanges: unknown; isTrainingAuthority: boolean; maxScore: number } | null;
};

export type ScoreRange = {
  min: number;
  max: number;
  grade: string;
};

export type ScoreRangesPayload = {
  ranges?: ScoreRange[];
};

export interface GetSoldierSummaryParams {
  page?: number;
  limit?: number;
  unitId?: number;
  subUnitId?: number;
  shootingTypeId?: number;
  search?: string;
  grade?: string;
  testedOnly?: boolean;
  testedStatus?: "tested" | "untested";
  phaseId?: number;
}

export type SoldierShootingTestRecord = {
  id: number;
  score: number;
  date: Date;
  shootingTypeId: number;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
  shootingType: { name: string; scoreRanges: unknown; isTrainingAuthority: boolean; maxScore: number };
};

export type SoldierWithShootingTests = {
  id: number;
  name: string;
  militaryNumber: string;
  registryNumber: string;
  unit: { id: number; name: string } | null;
  subUnit: { id: number; name: string } | null;
  shootingTests: SoldierShootingTestRecord[];
};

export type SoldierTypeProgressEntry = {
  id: number;
  score: number;
  grade: string | null;
  date: Date;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type SoldierSummaryShootingTest = {
  id: number;
  shootingTypeId: number;
  shootingTypeName: string;
  score: number;
  grade: string | null;
  date: Date;
  improvement: number | null;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type SoldierSummaryItem = {
  soldierId: number;
  name: string;
  militaryNumber: string;
  registryNumber: string;
  unitName: string | null;
  subUnitName: string | null;
  totalTests: number;
  shootingTests: SoldierSummaryShootingTest[];
};

export interface GradeDistributionEntry {
  grade: string;
  count: number;
  percent: number;
}

export interface ShootingTypeStats {
  shootingTypeId: number;
  shootingTypeName: string;
  isTrainingAuthority: boolean;
  maxScore: number;
  totalTests: number;
  averageScore: number | null;
  gradeDistribution: GradeDistributionEntry[];
}

export interface UnitStats {
  unitId: number | null;
  unitName: string;
  totalSoldiers: number;
  testedSoldiers: number;
  totalTests: number;
  averageScore: number | null;
  gradeDistribution: GradeDistributionEntry[];
  byType: ShootingTypeStats[];
  subUnits: SubUnitStats[];
}

export interface SubUnitStats {
  unitId: number | null;
  subUnitId: number | null;
  subUnitName: string;
  totalSoldiers: number;
  testedSoldiers: number;
  totalTests: number;
  averageScore: number | null;
  gradeDistribution: GradeDistributionEntry[];
  byType: ShootingTypeStats[];
}

export interface SoldierSummaryStatistics {
  totalSoldiers: number;
  testedSoldiers: number;
  totalTests: number;
  shootingTypes: number;
  averageScore: number | null;
  byType: ShootingTypeStats[];
  byUnit: UnitStats[];
}

export interface SoldierSummaryMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export interface SoldierSummaryResponse {
  statistics: SoldierSummaryStatistics;
  meta: SoldierSummaryMeta;
  data: SoldierSummaryItem[];
}

export type DeleteShootingTestResult = {
  success: boolean;
};

export type BulkShootingRowStatus = "created" | "updated" | "ignored" | "failed";

export type BulkShootingRowResult = {
  rowNumber: number;
  status: BulkShootingRowStatus;
  registryNumber?: string;
  militaryNumber?: string;
  message: string;
};

export type BulkShootingUpdateResult = {
  created: number;
  updated: number;
  ignored: number;
  failed: number;
  rows: BulkShootingRowResult[];
};

export type SoldierIdLookup = {
  id: number;
};

export type ShootingTypeScoreLookup = {
  id: number;
  maxScore: number;
};

export type SoldierHistoryTestEntry = {
  id: number;
  score: number;
  grade: string | null;
  date: Date;
  improvement: number | null;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type SoldierHistoryShootingTypeGroup = {
  shootingTypeId: number;
  shootingTypeName: string;
  isTrainingAuthority: boolean;
  maxScore: number;
  tests: SoldierHistoryTestEntry[];
};

export type SoldierUnitInfo = {
  id: number;
  name: string;
};

export type SoldierHistorySoldierInfo = {
  id: number;
  name: string;
  militaryNumber: string;
  registryNumber: string;
  unit: SoldierUnitInfo | null;
};

export type SoldierHistoryResponse = {
  soldier: SoldierHistorySoldierInfo;
  shootingTypes: SoldierHistoryShootingTypeGroup[];
};

export interface ShootingTestFilters {
  page?: number;
  limit?: number;
  soldierId?: number;
  shootingTypeId?: number;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
  minScore?: number;
  maxScore?: number;
  sortBy?: "date" | "score" | "createdAt";
  sortOrder?: "asc" | "desc";
}
