import { Injectable } from "@nestjs/common";
import { PrismaService } from "@/common/db/prisma.service.js";
import { BaseRepository } from "@/common/repositories/base.repository.js";
import { Prisma } from "@/generated/prisma/client.js";

export type SoldierSocialRecordWithRelations = Prisma.SoldierSocialRecordGetPayload<{
  include: {
    soldier: {
      include: {
        unit: true;
        subUnit: true;
      };
    };
    socialStatusType: true;
  };
}>;

@Injectable()
export class SoldierSocialRecordsRepository extends BaseRepository<SoldierSocialRecordWithRelations> {
  constructor(protected readonly prisma: PrismaService) {
    super(prisma, "soldierSocialRecord");
  }

  async findByIdWithRelations(id: number): Promise<SoldierSocialRecordWithRelations | null> {
    return this.findFirst({ where: { id } });
  }

  async findBySoldierId(soldierId: number): Promise<SoldierSocialRecordWithRelations[]> {
    return this.findMany({
      where: { soldierId },
      include: { socialStatusType: true },
      orderBy: { createdAt: "desc" },
    });
  }
}
