import { Injectable } from "@nestjs/common";
import { PrismaService } from "@/common/db/prisma.service.js";
import { BaseRepository } from "@/common/repositories/base.repository.js";
import type { PunishmentTypeWithRelations } from "./types/punishment-types.types.js";

@Injectable()
export class PunishmentTypesRepository extends BaseRepository<PunishmentTypeWithRelations> {
  constructor(prisma: PrismaService) {
    super(prisma, "punishmentType");
  }

  async findByName(name: string): Promise<PunishmentTypeWithRelations | null> {
    return this.prisma.punishmentType.findUnique({ where: { name } });
  }
}
