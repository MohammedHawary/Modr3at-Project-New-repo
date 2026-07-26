export type FitnessTestWithRelations = {
  id: number;
  soldierId: number;
  date: Date;
  pushUps: number;
  pushUpsPercent: number | null;
  sitUps: number;
  sitUpsPercent: number | null;
  pullUps: number;
  pullUpsPercent: number | null;
  modifiedPushUps: number;
  modifiedPushUpsPercent: number | null;
  runTimeSeconds: number;
  runPercent: number | null;
  overallPercent: number | null;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
  soldier?: {
    id: number;
    name: string;
    militaryNumber: string;
    unit?: { id: number; name: string } | null;
  } | null;
};

export type FitnessLevel = "أ" | "ب" | "ج";

export interface FitnessSoldiersSummaryQuery {
  phaseId: number;
  page: number;
  limit: number;
  search?: string;
  unitId?: number;
  level?: FitnessLevel;
  testedStatus?: "tested" | "untested";
  minPercent?: number;
  maxPercent?: number;
}

export interface FitnessSoldierSummaryRow {
  id: number;
  name: string;
  militaryNumber: string;
  registryNumber: string;
  unitId: number | null;
  unitName: string | null;
  testsCount: number;
  latestTestId: number | null;
  latestTestDate: Date | null;
  lastPushUps: number | null;
  lastSitUps: number | null;
  lastPullUps: number | null;
  lastModifiedPushUps: number | null;
  lastRunTimeSeconds: number | null;
  overallPercent: number | null;
}

export interface FitnessSoldiersPhaseStats {
  totalSoldiers: number;
  testedSoldiers: number;
  totalTests: number;
  avgPushUps: number | null;
  avgSitUps: number | null;
  avgPullUps: number | null;
  avgModifiedPushUps: number | null;
  avgRunTimeSeconds: number | null;
  avgOverallPercent: number | null;
  levels: FitnessLevelDistribution;
  byUnit: FitnessSoldiersPhaseStatsByUnit[];
}

export interface FitnessSoldiersPhaseStatsByUnit {
  unitId: number;
  unitName: string;
  testsCount: number;
  avgPushUps: number | null;
  avgSitUps: number | null;
  avgPullUps: number | null;
  avgModifiedPushUps: number | null;
  avgRunTimeSeconds: number | null;
  avgOverallPercent: number | null;
  levels: FitnessLevelDistribution;
  subUnits: FitnessSoldiersPhaseStatsBySubUnit[];
}

export interface FitnessSoldiersPhaseStatsBySubUnit {
  unitId: number;
  subUnitId: number;
  subUnitName: string;
  testsCount: number;
  avgPushUps: number | null;
  avgSitUps: number | null;
  avgPullUps: number | null;
  avgModifiedPushUps: number | null;
  avgRunTimeSeconds: number | null;
  avgOverallPercent: number | null;
  levels: FitnessLevelDistribution;
}

export interface FitnessLevelDistribution {
  levelA: number;
  levelB: number;
  levelC: number;
  untested: number;
}

export type BulkFitnessRowStatus = "created" | "updated" | "ignored" | "failed";

export type BulkFitnessRowResult = {
  rowNumber: number;
  status: BulkFitnessRowStatus;
  registryNumber?: string;
  militaryNumber?: string;
  message: string;
};

export type BulkFitnessUpdateResult = {
  created: number;
  updated: number;
  ignored: number;
  failed: number;
  rows: BulkFitnessRowResult[];
};
