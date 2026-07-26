import { Injectable } from "@nestjs/common";
import { PrismaService } from "@/common/db/prisma.service.js";
import { BaseRepository } from "@/common/repositories/base.repository.js";
import type { CustomBrokenItemWithRelations } from "./types/custom-broken-items.types.js";

@Injectable()
export class CustomBrokenItemsRepository extends BaseRepository<CustomBrokenItemWithRelations> {
  constructor(prisma: PrismaService) {
    super(prisma, "customBrokenItem");
  }

  async findBySubUnitId(subUnitId: number): Promise<CustomBrokenItemWithRelations[]> {
    return this.prisma.customBrokenItem.findMany({
      where: { subUnitId },
      include: { subUnit: { select: { id: true, name: true } } },
    });
  }
}
