import { Injectable } from "@nestjs/common";
import { PrismaService } from "@/common/db/prisma.service.js";
import { BaseRepository } from "@/common/repositories/base.repository.js";
import { SupplyDistribution } from "@/generated/prisma/client.js";

@Injectable()
export class SupplyDistributionsRepository extends BaseRepository<SupplyDistribution> {
  constructor(prisma: PrismaService) {
    super(prisma, "supplyDistribution");
  }

  async findBySoldierId(soldierId: number) {
    return this.prisma.supplyDistribution.findMany({
      where: { soldierId },
      include: { supplyItem: true },
    });
  }

  async findBySupplyItemId(supplyItemId: number) {
    return this.prisma.supplyDistribution.findMany({
      where: { supplyItemId },
      include: { soldier: true },
    });
  }

  async findUndistributed() {
    return this.prisma.supplyDistribution.findMany({
      where: { distributed: false },
    });
  }
}
