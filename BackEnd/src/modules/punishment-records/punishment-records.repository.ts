import { Injectable } from "@nestjs/common";
import { PrismaService } from "@/common/db/prisma.service.js";
import { BaseRepository } from "@/common/repositories/base.repository.js";
import type {
  PunishmentRecordSoldierIdLookup,
  PunishmentRecordWithRelations,
} from "./types/punishment-records.types.js";

@Injectable()
export class PunishmentRecordsRepository extends BaseRepository<PunishmentRecordWithRelations> {
  constructor(prisma: PrismaService) {
    super(prisma, "punishmentRecord");
  }

  async findBySoldierId(soldierId: number) {
    return this.prisma.punishmentRecord.findMany({
      where: { soldierId },
      orderBy: { date: "desc" },
    });
  }

  async findByIdWithSoldier(id: number): Promise<PunishmentRecordWithRelations | null> {
    return this.prisma.punishmentRecord.findUnique({
      where: { id },
      include: {
        soldier: { select: { id: true, name: true, militaryNumber: true } },
        punishmentType: true,
      },
    });
  }

  async findSoldierById(soldierId: number): Promise<PunishmentRecordSoldierIdLookup | null> {
    return this.prisma.soldier.findUnique({
      where: { id: soldierId },
      select: { id: true },
    });
  }
}
