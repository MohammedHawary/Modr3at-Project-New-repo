import { Injectable } from "@nestjs/common";
import { Prisma } from "@/generated/prisma/client.js";
import { PrismaService } from "@/common/db/prisma.service.js";
import { BaseRepository } from "@/common/repositories/base.repository.js";
import type {
  GetSoldierSummaryParams,
  ShootingTypeScoreLookup,
  ShootingTestWithRelations,
  SoldierHistorySoldierInfo,
  SoldierIdLookup,
  SoldierWithShootingTests,
} from "./types/shooting-tests.types.js";

@Injectable()
export class ShootingTestsRepository extends BaseRepository<ShootingTestWithRelations> {
  constructor(prisma: PrismaService) {
    super(prisma, "shootingTest");
  }

  async findBySoldierId(soldierId: number): Promise<ShootingTestWithRelations[]> {
    return this.prisma.shootingTest.findMany({
      where: { soldierId },
      orderBy: { date: "desc" },
    });
  }

  async findByShootingTypeId(shootingTypeId: number): Promise<ShootingTestWithRelations[]> {
    return this.prisma.shootingTest.findMany({
      where: { shootingTypeId },
      orderBy: { date: "desc" },
    });
  }

  async findByIdWithRelations(id: number): Promise<ShootingTestWithRelations | null> {
    return this.prisma.shootingTest.findUnique({
      where: { id },
      include: {
        soldier: { select: { id: true, name: true, militaryNumber: true } },
        shootingType: { select: { id: true, name: true, maxScore: true, scoreRanges: true, isTrainingAuthority: true } },
      },
    });
  }

  async findSoldierById(soldierId: number): Promise<SoldierIdLookup | null> {
    return this.prisma.soldier.findUnique({
      where: { id: soldierId },
      select: { id: true },
    });
  }

  async findShootingTypeById(shootingTypeId: number): Promise<ShootingTypeScoreLookup | null> {
    return this.prisma.shootingType.findUnique({
      where: { id: shootingTypeId },
      select: { id: true, maxScore: true },
    });
  }

  async findSoldierByIdWithUnit(soldierId: number): Promise<SoldierHistorySoldierInfo | null> {
    const soldier = await this.prisma.soldier.findUnique({
      where: { id: soldierId },
      select: {
        id: true,
        name: true,
        militaryNumber: true,
        registryNumber: true,
        unit: { select: { id: true, name: true } },
      },
    });
    return soldier as SoldierHistorySoldierInfo | null;
  }

  async findAllTestsBySoldierId(soldierId: number) {
    return this.prisma.shootingTest.findMany({
      where: { soldierId },
      select: {
        id: true,
        shootingTypeId: true,
        score: true,
        date: true,
        notes: true,
        createdAt: true,
        updatedAt: true,
        shootingType: {
          select: {
            id: true,
            name: true,
            maxScore: true,
            scoreRanges: true,
            isTrainingAuthority: true,
          },
        },
      },
      orderBy: { date: "desc" },
    });
  }

  async findSoldiersWithShootingTests(
    params: GetSoldierSummaryParams,
  ): Promise<SoldierWithShootingTests[]> {
    const { unitId, subUnitId, shootingTypeId, search, phaseId } = params;
    const where: Prisma.SoldierWhereInput = {};
    if (unitId) where.unitId = unitId;
    if (subUnitId) where.subUnitId = subUnitId;
    if (phaseId) where.phaseId = phaseId;
    if (search) {
      where.OR = [
        {
          name: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          militaryNumber: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          registryNumber: {
            contains: search,
            mode: "insensitive",
          },
        },
      ];
    }

    const shootingTestsWhere: Prisma.ShootingTestWhereInput | undefined = shootingTypeId
      ? { shootingTypeId }
      : undefined;

    return this.prisma.soldier.findMany({
      where,
      select: {
        id: true,
        name: true,
        militaryNumber: true,
        registryNumber: true,
        unit: { select: { id: true, name: true } },
        subUnit: { select: { id: true, name: true } },
        shootingTests: {
          where: shootingTestsWhere,
          select: {
            id: true,
            score: true,
            date: true,
            shootingTypeId: true,
            notes: true,
            createdAt: true,
            updatedAt: true,
            shootingType: { select: { name: true, scoreRanges: true, isTrainingAuthority: true, maxScore: true } },
          },
          orderBy: { date: "desc" },
        },
      },
      orderBy: { name: "asc" },
    }) as Promise<SoldierWithShootingTests[]>;
  }
}
