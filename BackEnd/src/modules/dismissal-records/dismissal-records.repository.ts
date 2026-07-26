import { Injectable } from "@nestjs/common";
import { PrismaService } from "@/common/db/prisma.service.js";
import { BaseRepository } from "@/common/repositories/base.repository.js";
import type {
  DismissalRecordWithRelations,
  DismissalSoldierIdLookup,
} from "./types/dismissal-records.types.js";

@Injectable()
export class DismissalRecordsRepository extends BaseRepository<DismissalRecordWithRelations> {
  constructor(prisma: PrismaService) {
    super(prisma, "dismissalRecord");
  }

  async findBySoldierId(soldierId: number): Promise<DismissalRecordWithRelations[]> {
    return this.prisma.dismissalRecord.findMany({
      where: { soldierId },
      include: { soldier: { select: { id: true, name: true } } },
      orderBy: { scheduledDate: "desc" },
    });
  }

  async findByIdWithSoldier(id: number): Promise<DismissalRecordWithRelations | null> {
    return this.prisma.dismissalRecord.findUnique({
      where: { id },
      include: {
        soldier: { select: { id: true, name: true, militaryNumber: true } },
      },
    });
  }

  async findSoldierById(soldierId: number): Promise<DismissalSoldierIdLookup | null> {
    return this.prisma.soldier.findUnique({
      where: { id: soldierId },
      select: { id: true },
    });
  }
}
