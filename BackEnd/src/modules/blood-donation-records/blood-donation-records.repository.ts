import { Injectable } from "@nestjs/common";
import { PrismaService } from "@/common/db/prisma.service.js";
import { BaseRepository } from "@/common/repositories/base.repository.js";
import type { BloodDonationRecordWithRelations } from "./types/blood-donation-records.types.js";

@Injectable()
export class BloodDonationRecordsRepository extends BaseRepository<BloodDonationRecordWithRelations> {
  constructor(prisma: PrismaService) {
    super(prisma, "bloodDonationRecord");
  }

  async findWithSoldiers(id: number): Promise<BloodDonationRecordWithRelations | null> {
    return this.prisma.bloodDonationRecord.findUnique({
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

  async createWithSoldiers(data: { date: Date; notes: string | null; soldierIds: number[] }) {
    return this.prisma.$transaction(async (tx) => {
      const record = await tx.bloodDonationRecord.create({
        data: {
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

  async deleteWithSoldiers(id: number): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await tx.bloodDonationSoldier.deleteMany({ where: { donationId: id } });
      await tx.bloodDonationRecord.delete({ where: { id } });
    });
  }
}
