import { Injectable } from "@nestjs/common";
import { PrismaService } from "@/common/db/prisma.service.js";
import { BaseRepository } from "@/common/repositories/base.repository.js";
import type {
  MedicalVisitSoldierIdLookup,
  MedicalVisitWithRelations,
} from "./types/medical-visits.types.js";

@Injectable()
export class MedicalVisitsRepository extends BaseRepository<MedicalVisitWithRelations> {
  constructor(prisma: PrismaService) {
    super(prisma, "medicalVisit");
  }

  async findBySoldierId(soldierId: number): Promise<MedicalVisitWithRelations[]> {
    return this.prisma.medicalVisit.findMany({
      where: { soldierId },
      include: {
        soldier: {
          select: {
            id: true,
            name: true,
            militaryNumber: true,
            unit: { select: { id: true, name: true } },
          },
        },
      },
      orderBy: { date: "desc" },
    });
  }

  async findByIdWithSoldier(id: number): Promise<MedicalVisitWithRelations | null> {
    return this.prisma.medicalVisit.findUnique({
      where: { id },
      include: {
        soldier: { include: { unit: { select: { id: true, name: true } } } },
      },
    });
  }

  async findSoldierById(soldierId: number): Promise<MedicalVisitSoldierIdLookup | null> {
    return this.prisma.soldier.findUnique({
      where: { id: soldierId },
      select: { id: true },
    });
  }
}
