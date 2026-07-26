import { Prisma } from "@/generated/prisma/client.js";

export type PhaseRecord = Prisma.PhaseGetPayload<Record<string, never>>;

export type PhaseWithRelations = Prisma.PhaseGetPayload<{
  include: {
    soldiers: {
      include: {
        unit: true;
        subUnit: true;
        barracks: true;
        fitnessTests: true;
        shootingTests: { include: { shootingType: true } };
        medicalVisits: true;
        punishmentRecords: true;
        dismissalRecords: true;
        securityRecord: true;
        literacyEnrollments: {
          include: { course: true; progress: true };
        };
        supplyDistributions: { include: { supplyItem: true } };
        bloodDonations: { include: { donation: true } };
        serumAdministrations: { include: { serum: true } };
      };
    };
  };
}>;
