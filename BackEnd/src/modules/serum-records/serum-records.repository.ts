import { Injectable } from "@nestjs/common";
import { PrismaService } from "@/common/db/prisma.service.js";
import { BaseRepository } from "@/common/repositories/base.repository.js";
import type { SerumRecordWithRelations } from "./types/serum-records.types.js";

@Injectable()
export class SerumRecordsRepository extends BaseRepository<SerumRecordWithRelations> {
  constructor(prisma: PrismaService) {
    super(prisma, "serumRecord");
  }

  async findWithSoldiers(id: number): Promise<SerumRecordWithRelations | null> {
    return this.prisma.serumRecord.findUnique({
      where: { id },
      include: {
        soldiers: {
          select: {
            soldierId: true,
            soldier: {
              select: {
                id: true,
                name: true,
                militaryNumber: true,
                unitId: true,
                unit: {
                  select: {
                    id: true,
                    name: true,
                  },
                },
              },
            },
          },
        },
      },
    });
  }

  async createWithSoldiers(data: {
    serumType: string;
    date: Date;
    notes: string | null;
    soldierIds: number[];
  }) {
    return this.prisma.$transaction(async (tx) => {
      const record = await tx.serumRecord.create({
        data: {
          serumType: data.serumType,
          date: data.date,
          notes: data.notes,
          soldiers: {
            create: data.soldierIds.map((soldierId) => ({
              soldier: { connect: { id: soldierId } },
            })),
          },
        },
        include: {
          soldiers: {
            select: {
              soldierId: true,
              soldier: {
                select: {
                  id: true,
                  name: true,
                  militaryNumber: true,
                  unitId: true,
                  unit: {
                    select: {
                      id: true,
                      name: true,
                    },
                  },
                },
              },
            },
          },
        },
      });
      return record;
    });
  }

  async updateWithSoldiers(
    id: number,
    data: {
      serumType?: string;
      date?: Date;
      notes?: string | null;
      soldierIds?: number[];
    },
  ) {
    return this.prisma.$transaction(async (tx) => {
      if (data.soldierIds !== undefined) {
        await tx.serumSoldier.deleteMany({ where: { serumId: id } });
        if (data.soldierIds.length > 0) {
          await tx.serumSoldier.createMany({
            data: data.soldierIds.map((soldierId) => ({ serumId: id, soldierId })),
          });
        }
      }

      const updateData: Record<string, unknown> = {};
      if (data.serumType !== undefined) updateData.serumType = data.serumType;
      if (data.date !== undefined) updateData.date = data.date;
      if (data.notes !== undefined) updateData.notes = data.notes;

      const record = await tx.serumRecord.update({
        where: { id },
        data: updateData,
        include: {
          soldiers: {
            select: {
              soldierId: true,
              soldier: {
                select: {
                  id: true,
                  name: true,
                  militaryNumber: true,
                  unitId: true,
                  unit: {
                    select: {
                      id: true,
                      name: true,
                    },
                  },
                },
              },
            },
          },
        },
      });
      return record;
    });
  }

  async deleteWithSoldiers(id: number): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await tx.serumSoldier.deleteMany({ where: { serumId: id } });
      await tx.serumRecord.delete({ where: { id } });
    });
  }
}
