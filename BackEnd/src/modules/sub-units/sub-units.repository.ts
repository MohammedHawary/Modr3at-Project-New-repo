import { Injectable } from "@nestjs/common";
import { PrismaService } from "@/common/db/prisma.service.js";
import { BaseRepository } from "@/common/repositories/base.repository.js";
import type { SubUnitRecord, SubUnitRelationCounts } from "./types/sub-units.types.js";

@Injectable()
export class SubUnitsRepository extends BaseRepository<SubUnitRecord> {
  constructor(prisma: PrismaService) {
    super(prisma, "subUnit");
  }

  async findFirstByNameInUnit(
    name: string,
    unitId: number,
    excludeId: number,
  ): Promise<SubUnitRecord | null> {
    return this.prisma.subUnit.findFirst({
      where: {
        unitId,
        name,
        NOT: { id: excludeId },
      },
    });
  }

  async countRelations(id: number): Promise<SubUnitRelationCounts> {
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
