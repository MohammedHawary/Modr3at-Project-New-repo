import { Injectable } from "@nestjs/common";
import { PrismaService } from "@/common/db/prisma.service.js";
import { BaseRepository } from "@/common/repositories/base.repository.js";
import { paginate, type PaginatedResult, type PaginateParams } from "@/common/utils/pagination.js";
import { Prisma, SecurityStatus } from "@/generated/prisma/client.js";
import type {
  SecurityRecordSoldierIdLookup,
  SecuritySoldierSummaryRow,
  SecurityRecordWithRelations,
} from "./types/security-records.types.js";

@Injectable()
export class SecurityRecordsRepository extends BaseRepository<SecurityRecordWithRelations> {
  constructor(prisma: PrismaService) {
    super(prisma, "securityRecord");
  }

  async findBySoldierId(soldierId: number): Promise<SecurityRecordWithRelations | null> {
    return this.prisma.securityRecord.findUnique({
      where: { soldierId },
    });
  }

  async findBySoldierIdWithRelations(
    soldierId: number,
  ): Promise<SecurityRecordWithRelations | null> {
    return this.prisma.securityRecord.findUnique({
      where: { soldierId },
      include: {
        soldier: {
          include: {
            unit: {
              select: { id: true, name: true },
            },
          },
        },
      },
    });
  }

  async upsert(
    soldierId: number,
    data: {
      status: SecurityStatus;
      notes: string;
      updatedBy: string | null;
    },
  ): Promise<SecurityRecordWithRelations> {
    return this.prisma.securityRecord.upsert({
      where: { soldierId },
      update: data,
      create: { soldierId, status: data.status, notes: data.notes, updatedBy: data.updatedBy },
    });
  }

  async findSoldierById(soldierId: number): Promise<SecurityRecordSoldierIdLookup | null> {
    return this.prisma.soldier.findUnique({
      where: { id: soldierId },
      select: { id: true },
    });
  }

  async getSoldiersSummary(
    where: Prisma.SoldierWhereInput,
    params: PaginateParams,
  ): Promise<PaginatedResult<SecuritySoldierSummaryRow>> {
    return paginate(
      this.prisma.soldier.findMany({
        where,
        select: {
          id: true,
          name: true,
          militaryNumber: true,
          registryNumber: true,
          governorate: true,
          unit: {
            select: {
              id: true,
              name: true,
            },
          },
          securityRecords: {
            select: {
              id: true,
              status: true,
            },
          },
          createdAt: true,
          updatedAt: true,
        },
        orderBy: [{ name: "asc" }, { id: "asc" }],
        skip: (params.page - 1) * params.limit,
        take: params.limit,
      }) as Promise<SecuritySoldierSummaryRow[]>,
      this.prisma.soldier.count({ where }),
      params,
    );
  }

  async countSoldiers(where: Prisma.SoldierWhereInput): Promise<number> {
    return this.prisma.soldier.count({ where });
  }

  buildEffectiveStatusWhere(status: SecurityStatus): Prisma.SoldierWhereInput {
    if (status === SecurityStatus.RESTRICTED) {
      return {
        securityRecords: {
          is: {
            status: SecurityStatus.RESTRICTED,
          },
        },
      };
    }

    if (status === SecurityStatus.UNDER_REVIEW) {
      return {
        securityRecords: {
          is: {
            status: SecurityStatus.UNDER_REVIEW,
          },
        },
      };
    }

    return {
      OR: [
        {
          securityRecords: {
            is: null,
          },
        },
        {
          securityRecords: {
            is: {
              status: {
                in: [SecurityStatus.CLEAR, SecurityStatus.CLEARED_WITH_NOTES],
              },
            },
          },
        },
      ],
    };
  }
}
