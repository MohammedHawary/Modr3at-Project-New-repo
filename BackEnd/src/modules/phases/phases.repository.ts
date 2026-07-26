import { Injectable } from "@nestjs/common";
import type { Prisma } from "@/generated/prisma/client.js";
import { PrismaService } from "@/common/db/prisma.service.js";
import { BaseRepository } from "@/common/repositories/base.repository.js";
import { ConflictException } from "@nestjs/common";
import type { PhaseRecord, PhaseWithRelations } from "./types/phases.types.js";
import type { PhaseBackupDto } from "./types/phase-export.types.js";

const PHASE_SOLDIER_INCLUDE = {
  unit: true,
  subUnit: true,
  barracks: true,
  fitnessTests: true,
  shootingTests: {
    include: { shootingType: true },
  },
  medicalVisits: true,
  punishmentRecords: true,
  dismissalRecords: true,
  securityRecord: true,
  literacyEnrollments: {
    include: {
      course: true,
      progress: true,
    },
  },
  supplyDistributions: {
    include: { supplyItem: true },
  },
  bloodDonations: {
    include: { donation: true },
  },
  serumAdministrations: {
    include: { serum: true },
  },
} as const;

type PhaseSoldierWithRelations = PhaseWithRelations["soldiers"][number];
type PhaseCleanupIds = {
  soldierIds: number[];
  donationIds: number[];
  serumIds: number[];
  enrollmentIds: number[];
};

@Injectable()
export class PhasesRepository extends BaseRepository<PhaseRecord> {
  constructor(prisma: PrismaService) {
    super(prisma, "phase");
  }

  async findPhaseWithAllRelations(id: number): Promise<PhaseWithRelations | null> {
    return this.prisma.phase.findUnique({
      where: { id },
      include: {
        soldiers: { include: PHASE_SOLDIER_INCLUDE },
      },
    });
  }

  async *streamPhaseSoldiersWithRelations(
    phaseId: number,
    batchSize = 500,
  ): AsyncGenerator<PhaseSoldierWithRelations> {
    let cursorId: number | undefined;

    while (true) {
      const soldiers = await this.prisma.soldier.findMany({
        where: { phaseId },
        include: PHASE_SOLDIER_INCLUDE,
        orderBy: { id: "asc" },
        take: batchSize,
        ...(cursorId ? { cursor: { id: cursorId }, skip: 1 } : {}),
      });

      if (soldiers.length === 0) {
        return;
      }

      for (const soldier of soldiers) {
        yield soldier;
      }

      cursorId = soldiers[soldiers.length - 1].id;
    }
  }

  async deletePhaseWithSoldiers(id: number): Promise<{ deletedSoldiers: number }> {
    return this.prisma.$transaction(
      async (tx) => {
        const cleanupIds = await this.getPhaseCleanupIds(tx, id);
        const deletedSoldiers = cleanupIds.soldierIds.length;

        if (cleanupIds.soldierIds.length > 0) {
          await this.deletePhaseSoldierData(tx, cleanupIds);
        }

        await tx.phase.delete({ where: { id } });

        return { deletedSoldiers };
      },
      { timeout: 60_000 },
    );
  }

  private async getPhaseCleanupIds(
    tx: Prisma.TransactionClient,
    phaseId: number,
  ): Promise<PhaseCleanupIds> {
    const soldiers = await tx.soldier.findMany({
      where: { phaseId },
      select: { id: true },
    });
    const soldierIds = soldiers.map((soldier) => soldier.id);

    if (soldierIds.length === 0) {
      return { soldierIds, donationIds: [], serumIds: [], enrollmentIds: [] };
    }

    const [bloodDonations, serumAdministrations, literacyEnrollments] = await Promise.all([
      tx.bloodDonationSoldier.findMany({
        where: { soldierId: { in: soldierIds } },
        select: { donationId: true },
      }),
      tx.serumSoldier.findMany({
        where: { soldierId: { in: soldierIds } },
        select: { serumId: true },
      }),
      tx.literacyEnrollment.findMany({
        where: { soldierId: { in: soldierIds } },
        select: { id: true },
      }),
    ]);

    return {
      soldierIds,
      donationIds: [...new Set(bloodDonations.map((record) => record.donationId))],
      serumIds: [...new Set(serumAdministrations.map((record) => record.serumId))],
      enrollmentIds: literacyEnrollments.map((enrollment) => enrollment.id),
    };
  }

  private async deletePhaseSoldierData(
    tx: Prisma.TransactionClient,
    cleanupIds: PhaseCleanupIds,
  ): Promise<void> {
    await this.deletePhaseEnrollmentProgress(tx, cleanupIds.enrollmentIds);
    await this.deletePhaseSoldierChildRecords(tx, cleanupIds.soldierIds);
    await tx.soldier.deleteMany({ where: { id: { in: cleanupIds.soldierIds } } });
    await this.deleteOrphanMedicalParents(tx, cleanupIds);
  }

  private async deletePhaseEnrollmentProgress(
    tx: Prisma.TransactionClient,
    enrollmentIds: number[],
  ): Promise<void> {
    if (enrollmentIds.length === 0) return;

    await tx.literacyProgress.deleteMany({
      where: { enrollmentId: { in: enrollmentIds } },
    });
  }

  private async deletePhaseSoldierChildRecords(
    tx: Prisma.TransactionClient,
    soldierIds: number[],
  ): Promise<void> {
    const bySoldiers = { soldierId: { in: soldierIds } };

    await tx.soldierSocialRecord.deleteMany({ where: bySoldiers });
    await tx.fitnessTest.deleteMany({ where: bySoldiers });
    await tx.shootingTest.deleteMany({ where: bySoldiers });
    await tx.medicalVisit.deleteMany({ where: bySoldiers });
    await tx.punishmentRecord.deleteMany({ where: bySoldiers });
    await tx.dismissalRecord.deleteMany({ where: bySoldiers });
    await tx.securityRecord.deleteMany({ where: bySoldiers });
    await tx.literacyEnrollment.deleteMany({ where: bySoldiers });
    await tx.supplyDistribution.deleteMany({ where: bySoldiers });
    await tx.bloodDonationSoldier.deleteMany({ where: bySoldiers });
    await tx.serumSoldier.deleteMany({ where: bySoldiers });
  }

  private async deleteOrphanMedicalParents(
    tx: Prisma.TransactionClient,
    cleanupIds: PhaseCleanupIds,
  ): Promise<void> {
    if (cleanupIds.donationIds.length > 0) {
      await tx.bloodDonationRecord.deleteMany({
        where: { id: { in: cleanupIds.donationIds }, soldiers: { none: {} } },
      });
    }

    if (cleanupIds.serumIds.length > 0) {
      await tx.serumRecord.deleteMany({
        where: { id: { in: cleanupIds.serumIds }, soldiers: { none: {} } },
      });
    }
  }

  async importPhaseTransaction(
    backupDto: PhaseBackupDto,
  ): Promise<{ id: number; name: string; year: string }> {
    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.phase.findFirst({
        where: {
          name: backupDto.phase.name,
          year: backupDto.phase.year,
        },
      });

      if (existing) {
        throw new ConflictException(
          `A phase with name "${backupDto.phase.name}" and year "${backupDto.phase.year}" already exists`,
        );
      }

      const newPhase = await tx.phase.create({
        data: {
          name: backupDto.phase.name,
          year: backupDto.phase.year,
          status: backupDto.phase.status,
          expectedCount: backupDto.phase.expectedCount,
          endedAt: backupDto.phase.endedAt ? new Date(backupDto.phase.endedAt) : null,
        },
      });

      const createdMilitaryNumbers = new Set<string>();

      for (const soldier of backupDto.soldiers) {
        const existingSoldier = await tx.soldier.findFirst({
          where: { militaryNumber: soldier.militaryNumber },
        });

        if (existingSoldier) {
          continue;
        }

        if (createdMilitaryNumbers.has(soldier.militaryNumber)) {
          continue;
        }

        createdMilitaryNumbers.add(soldier.militaryNumber);

        const newSoldier = await tx.soldier.create({
          data: {
            militaryNumber: soldier.militaryNumber,
            name: soldier.name,
            registryNumber: soldier.registryNumber,
            unitId: soldier.unitId,
            subUnitId: soldier.subUnitId,
            barracksId: soldier.barracksId,
            phaseId: newPhase.id,
            weaponId: soldier.weaponId,
            specializationId: soldier.specializationId,
            religion: soldier.religion,
            governorate: soldier.governorate,
            maritalStatus: soldier.maritalStatus,
            economicStatus: soldier.economicStatus,
            attendanceTypeId: soldier.attendanceTypeId,
            subAttendanceTypeId: soldier.subAttendanceTypeId,
            transferUnitId: soldier.transferUnitId,
            transferDate: soldier.transferDate ? new Date(soldier.transferDate) : null,
            arrivalDate: new Date(soldier.arrivalDate),
          },
        });

        for (const ft of soldier.fitnessTests) {
          await tx.fitnessTest.create({
            data: {
              soldierId: newSoldier.id,
              date: ft.date,
              pullUps: ft.pullUps,
              pullUpsPercent: ft.pullUpsPercent,
              pushUps: ft.pushUps,
              pushUpsPercent: ft.pushUpsPercent,
              modifiedPushUps: ft.modifiedPushUps,
              modifiedPushUpsPercent: ft.modifiedPushUpsPercent,
              sitUps: ft.sitUps,
              sitUpsPercent: ft.sitUpsPercent,
              runTimeSeconds: ft.runTimeSeconds,
              runPercent: ft.runPercent,
              overallPercent: ft.overallPercent,
              notes: ft.notes,
            },
          });
        }

        for (const st of soldier.shootingTests) {
          await tx.shootingTest.create({
            data: {
              soldierId: newSoldier.id,
              shootingTypeId: st.shootingTypeId,
              date: st.date,
              score: st.score,
              notes: st.notes,
            },
          });
        }

        for (const mv of soldier.medicalVisits) {
          await tx.medicalVisit.create({
            data: {
              soldierId: newSoldier.id,
              date: mv.date,
              clinic: mv.clinic,
              diagnosis: mv.diagnosis,
              treatment: mv.treatment,
              notes: mv.notes,
            },
          });
        }

        for (const pr of soldier.punishmentRecords) {
          await tx.punishmentRecord.create({
            data: {
              soldierId: newSoldier.id,
              date: pr.date,
              punishmentTypeId: pr.punishmentTypeId,
              reason: pr.reason,
              notes: pr.notes,
            },
          });
        }

        for (const dr of soldier.dismissalRecords) {
          await tx.dismissalRecord.create({
            data: {
              soldierId: newSoldier.id,
              scheduledDate: dr.scheduledDate,
              reason: dr.reason,
              result: dr.result,
              resultDate: dr.resultDate,
              notes: dr.notes,
            },
          });
        }

        if (soldier.securityRecord) {
          const latestRecord = soldier.securityRecord;
          await tx.securityRecord.create({
            data: {
              soldierId: newSoldier.id,
              status: latestRecord.status,
              notes: latestRecord.notes,
              updatedBy: latestRecord.updatedBy,
            },
          });
        }

        for (const le of soldier.literacyEnrollments) {
          const newEnrollment = await tx.literacyEnrollment.create({
            data: {
              soldierId: newSoldier.id,
              courseId: le.courseId,
              readingLevel: le.readingLevel,
              writingLevel: le.writingLevel,
              readingWritingLevel: le.readingWritingLevel,
              status: le.status,
              enrolledAt: le.enrolledAt,
            },
          });

          for (const progress of le.progress) {
            await tx.literacyProgress.create({
              data: {
                enrollmentId: newEnrollment.id,
                date: progress.date,
                step: progress.step,
                score: progress.score,
                maxScore: progress.maxScore,
                notes: progress.notes,
              },
            });
          }
        }

        for (const sd of soldier.supplyDistributions) {
          await tx.supplyDistribution.create({
            data: {
              soldierId: newSoldier.id,
              supplyItemId: sd.supplyItemId,
              distributed: sd.distributed,
              distributedAt: sd.distributedAt,
              notes: sd.notes,
            },
          });
        }

        for (const bd of soldier.bloodDonations) {
          let donationRecord = await tx.bloodDonationRecord.findFirst({
            where: { date: bd.donation.date },
          });

          if (!donationRecord) {
            donationRecord = await tx.bloodDonationRecord.create({
              data: {
                date: bd.donation.date,
                notes: bd.donation.notes,
              },
            });
          }

          await tx.bloodDonationSoldier.create({
            data: {
              donationId: donationRecord.id,
              soldierId: newSoldier.id,
            },
          });
        }

        for (const sa of soldier.serumAdministrations) {
          let serumRecord = await tx.serumRecord.findFirst({
            where: { date: sa.serum.date, serumType: sa.serum.serumType },
          });

          if (!serumRecord) {
            serumRecord = await tx.serumRecord.create({
              data: {
                date: sa.serum.date,
                serumType: sa.serum.serumType,
                notes: sa.serum.notes,
              },
            });
          }

          await tx.serumSoldier.create({
            data: {
              serumId: serumRecord.id,
              soldierId: newSoldier.id,
            },
          });
        }
      }

      return { id: newPhase.id, name: newPhase.name, year: newPhase.year };
    });
  }
}
