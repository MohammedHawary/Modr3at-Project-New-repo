import { Injectable } from "@nestjs/common";
import { PrismaService } from "@/common/db/prisma.service.js";
import { BaseRepository } from "@/common/repositories/base.repository.js";
import type { BathroomWithRelations } from "./types/bathrooms.types.js";

@Injectable()
export class BathroomsRepository extends BaseRepository<BathroomWithRelations> {
  constructor(prisma: PrismaService) {
    super(prisma, "bathroom");
  }

  async findBySubUnitId(subUnitId: number): Promise<BathroomWithRelations[]> {
    return this.prisma.bathroom.findMany({
      where: { subUnitId },
      include: { subUnit: { select: { id: true, name: true } } },
    });
  }
}
