import { Injectable } from "@nestjs/common";
import { Prisma } from "../../generated/prisma/client.js";
import { PrismaService } from "@/common/db/prisma.service.js";
import { BaseRepository } from "@/common/repositories/base.repository.js";
import type { SoldierWithRelations } from "./types/soldiers.types.js";

@Injectable()
export class SoldiersRepository extends BaseRepository<SoldierWithRelations> {
  constructor(prisma: PrismaService) {
    super(prisma, "soldier");
  }

  async findByMilitaryNumberInPhase(
    militaryNumber: string,
    phaseId: number,
  ): Promise<SoldierWithRelations | null> {
    return this.prisma.soldier.findFirst({
      where: { militaryNumber, phaseId },
      include: {
        unit: true,
        subUnit: true,
        barracks: true,
        phase: true,
        weapon: true,
        specialization: true,
        transferUnit: true,
        attendanceType: true,
        subAttendanceType: true,
      },
    });
  }

  async findFirstByMilitaryNumberExcludingId(
    militaryNumber: string,
    phaseId: number,
    id: number,
  ): Promise<SoldierWithRelations | null> {
    return this.prisma.soldier.findFirst({
      where: { militaryNumber, phaseId, NOT: { id } },
      include: {
        unit: true,
        subUnit: true,
        barracks: true,
        phase: true,
        weapon: true,
        specialization: true,
        transferUnit: true,
        attendanceType: true,
        subAttendanceType: true,
      },
    });
  }

  async findByMilitaryNumbersInPhases(
    militaryNumbersByPhase: { militaryNumber: string; phaseId: number }[],
  ): Promise<SoldierWithRelations[]> {
    if (militaryNumbersByPhase.length === 0) {
      return [];
    }

    return this.prisma.soldier.findMany({
      where: {
        OR: militaryNumbersByPhase.map(({ militaryNumber, phaseId }) => ({
          militaryNumber,
          phaseId,
        })),
      },
      include: {
        unit: true,
        subUnit: true,
        barracks: true,
        phase: true,
        weapon: true,
        specialization: true,
        transferUnit: true,
        attendanceType: true,
        subAttendanceType: true,
      },
    });
  }

  async updateMany(
    where: Prisma.SoldierWhereInput,
    data: Prisma.SoldierUpdateManyMutationInput | Prisma.SoldierUncheckedUpdateManyInput,
  ): Promise<number> {
    const result = await this.prisma.soldier.updateMany({
      where,
      data,
    });
    return result.count;
  }
}
