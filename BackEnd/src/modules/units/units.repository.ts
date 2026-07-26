import { Injectable } from "@nestjs/common";
import { Prisma } from "@/generated/prisma/client.js";
import { PrismaService } from "@/common/db/prisma.service.js";
import { BaseRepository } from "@/common/repositories/base.repository.js";
import type {
  SubUnitRelationCounts,
  UnitRelationCounts,
  UnitWithSubUnits,
} from "./types/units.types.js";

@Injectable()
export class UnitsRepository extends BaseRepository<UnitWithSubUnits> {
  constructor(prisma: PrismaService) {
    super(prisma, "unit");
  }

  async findByUniqueName(name: string): Promise<UnitWithSubUnits | null> {
    return this.prisma.unit.findUnique({
      where: { name },
      include: { subUnits: true },
    });
  }

  async findFirstByNameExcludingId(name: string, id: number): Promise<UnitWithSubUnits | null> {
    return this.prisma.unit.findFirst({
      where: { name, NOT: { id } },
      include: { subUnits: true },
    });
  }

  async countRelations(id: number): Promise<UnitRelationCounts> {
    const result = await this.prisma.unit.findUnique({
      where: { id },
      select: {
        _count: {
          select: {
            subUnits: true,
            soldiers: true,
            users: true,
          },
        },
      },
    });

    return {
      subUnits: result?._count.subUnits ?? 0,
      soldiers: result?._count.soldiers ?? 0,
      users: result?._count.users ?? 0,
    };
  }

  async findSubUnitByNameAndUnitId(
    unitId: number,
    name: string,
  ): Promise<Prisma.SubUnitGetPayload<Record<string, never>> | null> {
    return this.prisma.subUnit.findFirst({
      where: { unitId, name },
    });
  }

  async createSubUnit(data: {
    unitId: number;
    name: string;
    type: Prisma.SubUnitCreateInput["type"];
    commander: string | null;
    description: string | null;
  }): Promise<Prisma.SubUnitGetPayload<Record<string, never>>> {
    return this.prisma.subUnit.create({ data });
  }

  async countSubUnitRelations(id: number): Promise<SubUnitRelationCounts> {
    const result = await this.prisma.subUnit.findUnique({
      where: { id },
      select: {
        _count: {
          select: {
            soldiers: true,
            barracks: true,
            bathrooms: true,
            brokenItems: true,
          },
        },
      },
    });

    return {
      soldiers: result?._count.soldiers ?? 0,
      barracks: result?._count.barracks ?? 0,
      bathrooms: result?._count.bathrooms ?? 0,
      brokenItems: result?._count.brokenItems ?? 0,
    };
  }
}
