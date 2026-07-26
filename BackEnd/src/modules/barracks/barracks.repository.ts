import { Injectable } from "@nestjs/common";
import { PrismaService } from "@/common/db/prisma.service.js";
import { BaseRepository } from "@/common/repositories/base.repository.js";
import type { BarracksWithRelations } from "./types/barracks.types.js";

@Injectable()
export class BarracksRepository extends BaseRepository<BarracksWithRelations> {
  constructor(prisma: PrismaService) {
    super(prisma, "barracks");
  }

  async findBySubUnitId(subUnitId: number): Promise<BarracksWithRelations[]> {
    return this.prisma.barracks.findMany({
      where: { subUnitId },
      include: { subUnit: { select: { id: true, name: true } } },
    });
  }
}
