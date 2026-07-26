import type { ClinicType } from "@/generated/prisma/client.js";

export type MedicalVisitWithRelations = {
  id: number;
  soldierId: number;
  clinic: ClinicType;
  date: Date;
  diagnosis: string;
  treatment: string;
  notes: string | null;
  externalNotes: string | null;
  emergencyNotes: string | null;
  committeeNotes: string | null;
  hospital: string | null;
  procedure: string | null;
  medicalStatus: string | null;
  referredTo: string | null;
  referralDate: Date | null;
  resultTreatment: string | null;
  resultProcedure: string | null;
  resultMedicalStatus: string | null;
  resultNotes: string | null;
  createdAt: Date;
  updatedAt: Date;
  soldier?: {
    id: number;
    name: string;
    militaryNumber: string;
    unit?: { id: number; name: string } | null;
  } | null;
};

export type MedicalVisitSoldierIdLookup = {
  id: number;
};
