import { SecurityStatus } from "@/generated/prisma/client.js";
import { Government } from "@/generated/prisma/enums.js";

export type SecurityRecordWithRelations = {
  id: number;
  soldierId: number;
  status: SecurityStatus;
  notes: string;
  updatedBy: string | null;
  updatedAt: Date;
  soldier?: {
    id: number;
    name: string;
    militaryNumber: string;
    governorate: Government | null;
    unit?: { id: number; name: string } | null;
  } | null;
};

export type SecurityRecordSoldierIdLookup = {
  id: number;
};

export type SecuritySoldierSummaryRow = {
  id: number;
  name: string;
  militaryNumber: string;
  registryNumber: string;
  governorate: Government | null;
  unit: { id: number; name: string } | null;
  securityRecords: {
    id: number;
    status: SecurityStatus;
  } | null;
  createdAt: Date;
  updatedAt: Date;
};
