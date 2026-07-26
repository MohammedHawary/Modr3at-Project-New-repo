import { Prisma } from "@/generated/prisma/client.js";
import type {
  EconomicStatus,
  MaritalStatus,
  PhaseStatus,
  Religion,
  Government,
} from "@/generated/prisma/enums.js";

export type FitnessTestExport = Prisma.FitnessTestGetPayload<Record<string, never>>;

export type ShootingTestExport = Prisma.ShootingTestGetPayload<{
  include: { shootingType: true };
}>;

export type MedicalVisitExport = Prisma.MedicalVisitGetPayload<Record<string, never>>;

export type PunishmentRecordExport = Prisma.PunishmentRecordGetPayload<Record<string, never>>;

export type DismissalRecordExport = Prisma.DismissalRecordGetPayload<Record<string, never>>;

export type SecurityRecordExport = Prisma.SecurityRecordGetPayload<Record<string, never>>;

export type LiteracyProgressExport = Prisma.LiteracyProgressGetPayload<Record<string, never>>;

export type LiteracyEnrollmentExport = Prisma.LiteracyEnrollmentGetPayload<{
  include: {
    course: true;
    progress: true;
  };
}>;

export type SupplyDistributionExport = Prisma.SupplyDistributionGetPayload<{
  include: { supplyItem: true };
}>;

export type BloodDonationSoldierExport = Prisma.BloodDonationSoldierGetPayload<{
  include: { donation: true };
}>;

export type SerumSoldierExport = Prisma.SerumSoldierGetPayload<{
  include: { serum: true };
}>;

export type SoldierEconomicStatus = EconomicStatus;
export type SoldierMaritalStatus = MaritalStatus;
export type SoldierReligion = Religion;

export interface PhaseExportSoldierDto {
  id?: number;
  militaryNumber: string;
  name: string;
  registryNumber: string;
  unitId: number | null;
  subUnitId: number | null;
  barracksId: number | null;
  phaseId: number | null;
  weaponId: number | null;
  specializationId: number | null;
  religion: SoldierReligion;
  governorate: Government | null;
  maritalStatus: SoldierMaritalStatus;
  economicStatus: SoldierEconomicStatus;
  attendanceTypeId: number | null;
  subAttendanceTypeId: number | null;
  transferUnitId: number | null;
  transferDate: string | null;
  arrivalDate: string;
  unit?: { id: number; name: string } | null;
  subUnit?: { id: number; name: string } | null;
  barracks?: { id: number; name: string } | null;
  fitnessTests: FitnessTestExport[];
  shootingTests: ShootingTestExport[];
  medicalVisits: MedicalVisitExport[];
  punishmentRecords: PunishmentRecordExport[];
  dismissalRecords: DismissalRecordExport[];
  securityRecord: SecurityRecordExport | null;
  literacyEnrollments: LiteracyEnrollmentExport[];
  supplyDistributions: SupplyDistributionExport[];
  bloodDonations: BloodDonationSoldierExport[];
  serumAdministrations: SerumSoldierExport[];
}

export interface PhaseBackupDto {
  version: string;
  exportedAt: string;
  phase: {
    id: number;
    name: string;
    year: string;
    status: PhaseStatus;
    expectedCount: number;
    arrivedCount: number;
    endedAt: string | null;
    createdAt: string;
  };
  soldiers: PhaseExportSoldierDto[];
}
