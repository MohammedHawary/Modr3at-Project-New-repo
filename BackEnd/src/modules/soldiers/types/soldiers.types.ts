import { Prisma } from "@/generated/prisma/client.js";
import {
  Religion as SecReligion,
  MaritalStatus as SecMaritalStatus,
  EconomicStatus as SecEconomicStatus,
  Qualification as SecQualification,
  Government as SecGovernment,
} from "@/generated/prisma/enums.js";

export type SoldierWithRelations = Prisma.SoldierGetPayload<{
  include: {
    unit: true;
    subUnit: true;
    barracks: true;
    phase: true;
    weapon: true;
    specialization: true;
    transferUnit: true;
    attendanceType: true;
    subAttendanceType: true;
  };
}>;

export interface SoldierFilters {
  page?: number;
  limit?: number;
  search?: string;
  unitId?: number;
  subUnitId?: number;
  barracksId?: number;
  housingStatus?: "housed" | "unhoused";
  phaseId?: number;
  attendanceTypeId?: number;
  subAttendanceTypeId?: number;
  religion?: SecReligion;
  maritalStatus?: SecMaritalStatus;
  economicStatus?: SecEconomicStatus;
  qualification?: SecQualification;
  governorate?: SecGovernment;
  weapon?: string;
  transferUnit?: string;
  serumType?: string;
  serumStatus?: "taken" | "not_taken" | "all";
  bloodDonationStatus?: "donated" | "not_donated" | "all";
  sortBy?: "createdAt" | "name" | "militaryNumber";
  sortOrder?: "asc" | "desc";
}
