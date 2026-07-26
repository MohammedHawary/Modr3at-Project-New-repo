import { Injectable } from "@nestjs/common";
import { PrismaService } from "@/common/db/prisma.service.js";
import { BaseRepository } from "@/common/repositories/base.repository.js";
import type { ShootingTypeWithRelations } from "./types/shooting-types.types.js";

@Injectable()
export class ShootingTypesRepository extends BaseRepository<ShootingTypeWithRelations> {
  constructor(prisma: PrismaService) {
    super(prisma, "shootingType");
  }

  countShootingTestsByTypeId(shootingTypeId: number): Promise<number> {
    return this.prisma.shootingTest.count({ where: { shootingTypeId } });
  }
}
