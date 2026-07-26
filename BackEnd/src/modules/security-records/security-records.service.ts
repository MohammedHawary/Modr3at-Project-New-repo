import { Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@/generated/prisma/client.js";
import { PaginatedResult } from "@/common/utils/pagination.js";
import { UpdateSecurityRecordDto } from "./dtos/security-record.dto.js";
import { SecurityRecordResponseDto } from "./dtos/security-record-response.dto.js";
import {
  SecuritySoldierSummaryItemDto,
  SecuritySoldiersSummaryResponseDto,
} from "./dtos/security-soldiers-summary-response.dto.js";
import { QuerySecuritySoldiersSummaryDto } from "./dtos/query-security-soldiers-summary.dto.js";
import { SecurityRecordsRepository } from "./security-records.repository.js";
import { PhasesService } from "@/modules/phases/phases.service.js";
import { PrismaService } from "@/common/db/prisma.service.js";
import type {
  SecurityRecordWithRelations,
  SecuritySoldierSummaryRow,
} from "./types/security-records.types.js";
import { SecurityStatus } from "@/generated/prisma/client.js";
import { Government } from "@/generated/prisma/enums.js";
import type { SuccessResponse } from "@/common/types/api-response.types.js";

@Injectable()
export class SecurityRecordsService {
  constructor(
    private readonly securityRecordsRepository: SecurityRecordsRepository,
    private readonly phasesService: PhasesService,
    private readonly prisma: PrismaService,
  ) {}

  private toResponseDto(record: SecurityRecordWithRelations): SecurityRecordResponseDto {
    return {
      id: record.id,
      soldierId: record.soldierId,
      soldier: record.soldier
        ? {
            id: record.soldier.id,
            name: record.soldier.name,
            militaryNumber: record.soldier.militaryNumber,
            unit: record.soldier.unit ? { name: record.soldier.unit.name } : null,
            governorate: record.soldier.governorate,
          }
        : null,
      status: record.status,
      notes: record.notes,
      updatedBy: record.updatedBy,
      updatedAt: record.updatedAt,
    };
  }

  private buildBaseSoldierWhere(query: QuerySecuritySoldiersSummaryDto): Prisma.SoldierWhereInput {
    const where: Prisma.SoldierWhereInput = {
      phaseId: query.phaseId,
    };

    if (query.unitId) {
      where.unitId = query.unitId;
    }

    if (query.governorate) {
      where.governorate = query.governorate;
    }

    if (query.search?.trim()) {
      const search = query.search.trim();
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { militaryNumber: { contains: search, mode: "insensitive" } },
        { registryNumber: { contains: search, mode: "insensitive" } },
      ];
    }

    return where;
  }

  private combineSoldierWhere(
    ...filters: Array<Prisma.SoldierWhereInput | undefined>
  ): Prisma.SoldierWhereInput {
    const activeFilters = filters.filter(
      (filter): filter is Prisma.SoldierWhereInput => !!filter && Object.keys(filter).length > 0,
    );

    if (activeFilters.length === 0) {
      return {};
    }

    if (activeFilters.length === 1) {
      return activeFilters[0];
    }

    return { AND: activeFilters };
  }

  private toSummaryRowDto(row: SecuritySoldierSummaryRow): SecuritySoldierSummaryItemDto {
    return {
      id: row.id,
      name: row.name,
      militaryNumber: row.militaryNumber,
      registryNumber: row.registryNumber,
      governorate: row.governorate,
      unit: row.unit,
      securityStatus: row.securityRecords?.status ?? SecurityStatus.CLEAR,
      hasSecurityRecord: row.securityRecords !== null,
      securityRecordId: row.securityRecords?.id ?? null,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  }

  private async getSummaryStats(
    baseWhere: Prisma.SoldierWhereInput,
    status?: SecurityStatus,
  ): Promise<{
    totalSoldiers: number;
    tracked: number;
    underReview: number;
    notMonitored: number;
  }> {
    if (status) {
      const totalSoldiers = await this.securityRecordsRepository.countSoldiers(
        this.combineSoldierWhere(
          baseWhere,
          this.securityRecordsRepository.buildEffectiveStatusWhere(status),
        ),
      );

      return {
        totalSoldiers,
        tracked: status === SecurityStatus.RESTRICTED ? totalSoldiers : 0,
        underReview: status === SecurityStatus.UNDER_REVIEW ? totalSoldiers : 0,
        notMonitored:
          status === SecurityStatus.CLEAR || status === SecurityStatus.CLEARED_WITH_NOTES
            ? totalSoldiers
            : 0,
      };
    }

    const [totalSoldiers, tracked, underReview, notMonitored] = await Promise.all([
      this.securityRecordsRepository.countSoldiers(baseWhere),
      this.securityRecordsRepository.countSoldiers(
        this.combineSoldierWhere(
          baseWhere,
          this.securityRecordsRepository.buildEffectiveStatusWhere(SecurityStatus.RESTRICTED),
        ),
      ),
      this.securityRecordsRepository.countSoldiers(
        this.combineSoldierWhere(
          baseWhere,
          this.securityRecordsRepository.buildEffectiveStatusWhere(SecurityStatus.UNDER_REVIEW),
        ),
      ),
      this.securityRecordsRepository.countSoldiers(
        this.combineSoldierWhere(
          baseWhere,
          this.securityRecordsRepository.buildEffectiveStatusWhere(SecurityStatus.CLEAR),
        ),
      ),
    ]);

    return {
      totalSoldiers,
      tracked,
      underReview,
      notMonitored,
    };
  }

  async getSoldiersSummary(
    query: QuerySecuritySoldiersSummaryDto,
  ): Promise<SecuritySoldiersSummaryResponseDto> {
    const phase = await this.prisma.phase.findUnique({
      where: { id: query.phaseId },
      select: { id: true },
    });

    if (!phase) {
      throw new NotFoundException("Phase not found");
    }

    const baseWhere = this.buildBaseSoldierWhere(query);
    const statusWhere = query.status
      ? this.securityRecordsRepository.buildEffectiveStatusWhere(query.status)
      : undefined;
    const finalWhere = this.combineSoldierWhere(baseWhere, statusWhere);

    const [result, stats] = await Promise.all([
      this.securityRecordsRepository.getSoldiersSummary(finalWhere, {
        page: query.page ?? 1,
        limit: query.limit ?? 25,
      }),
      this.getSummaryStats(baseWhere, query.status),
    ]);

    return {
      data: result.data.map((row) => this.toSummaryRowDto(row)),
      meta: result.meta,
      stats,
    };
  }

  async findAll(
    page = 1,
    limit = 25,
    soldierId?: number,
    status?: SecurityStatus,
    unitId?: number,
    governorate?: Government,
  ): Promise<PaginatedResult<SecurityRecordResponseDto>> {
    const where: Prisma.SecurityRecordWhereInput = {};
    if (soldierId) where.soldierId = soldierId;
    if (status) where.status = status;

    let finalWhere = Object.keys(where).length > 0 ? where : undefined;

    if (unitId || governorate) {
      finalWhere = {
        ...finalWhere,
        soldier: {
          ...(unitId ? { unitId } : {}),
          ...(governorate ? { governorate } : {}),
        },
      };
    }

    const result = await this.securityRecordsRepository.paginate(
      {
        where: finalWhere,
        include: {
          soldier: { include: { unit: { select: { id: true, name: true } } } },
        },
        orderBy: { updatedAt: "desc" },
      },
      { page, limit },
    );

    return {
      ...result,
      data: result.data.map((record) => this.toResponseDto(record)),
    };
  }

  async findOne(soldierId: number): Promise<SecurityRecordResponseDto> {
    const record = await this.securityRecordsRepository.findBySoldierIdWithRelations(soldierId);
    if (!record) {
      throw new NotFoundException("Security record not found");
    }
    return this.toResponseDto(record);
  }

  async update(
    soldierId: number,
    dto: UpdateSecurityRecordDto,
    updatedBy: string,
  ): Promise<SecurityRecordResponseDto> {
    const soldier = await this.prisma.soldier.findUnique({
      where: { id: soldierId },
      select: { id: true, phaseId: true },
    });
    if (!soldier) {
      throw new NotFoundException("Soldier not found");
    }
    if (soldier.phaseId) await this.phasesService.ensurePhaseActive(soldier.phaseId);

    const record = await this.securityRecordsRepository.upsert(soldierId, {
      status: dto.status ?? SecurityStatus.UNDER_REVIEW,
      notes: dto.notes ?? "",
      updatedBy,
    });

    return this.toResponseDto(record);
  }

  async remove(soldierId: number): Promise<SuccessResponse> {
    const record = await this.securityRecordsRepository.findBySoldierIdWithRelations(soldierId);
    if (!record) {
      throw new NotFoundException("Security record not found");
    }

    const soldier = await this.prisma.soldier.findUnique({
      where: { id: soldierId },
      select: { phaseId: true },
    });
    if (soldier?.phaseId) await this.phasesService.ensurePhaseActive(soldier.phaseId);

    await this.securityRecordsRepository.delete({
      where: { soldierId },
    });
    return { success: true };
  }
}
