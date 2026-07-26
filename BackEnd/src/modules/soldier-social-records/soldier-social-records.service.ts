import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@/generated/prisma/client.js";
import { PaginatedResult } from "@/common/utils/pagination.js";
import {
  CreateSoldierSocialRecordDto,
  UpdateSoldierSocialRecordDto,
} from "./dtos/soldier-social-record.dto.js";
import { SoldierSocialRecordResponseDto } from "./dtos/soldier-social-record-response.dto.js";
import {
  SoldierSocialRecordsRepository,
  type SoldierSocialRecordWithRelations,
} from "./soldier-social-records.repository.js";
import { PhasesService } from "@/modules/phases/phases.service.js";
import { PrismaService } from "@/common/db/prisma.service.js";

export type FindAllFilters = {
  soldierId?: number;
  socialStatusTypeId?: number;
  phaseId?: number;
  unitId?: number;
  search?: string;
  religion?: string;
  governorate?: string;
};

export type SoldierSocialStatsResponse = {
  totalRecords: number;
  uniqueSoldiers: number;
  topStatusTypes: Array<{
    id: number;
    name: string;
    count: number;
  }>;
  repeatedSoldiersCount: number;
  repeatedSoldiers: Array<{
    soldierId: number;
    name: string;
    militaryNumber: string;
    unit: { id: number; name: string } | null;
    count: number;
    latestDate: Date | null;
  }>;
};

export type LeaderSocialRecordRow = {
  id: number;
  soldierId: number;
  soldier: {
    id: number;
    phaseId: number | null;
    unitId: number | null;
    name: string;
    militaryNumber: string;
    governorate: string | null;
    religion: string;
    unit: { id: number; name: string } | null;
  } | null;
  statusTypeId: number;
  statusTypeName: string;
  notes: string;
  date: Date;
};

export type LeaderSocialRecordsResponse = PaginatedResult<LeaderSocialRecordRow> & {
  summary: {
    totalRecords: number;
    uniqueSoldiers: number;
  };
};

@Injectable()
export class SoldierSocialRecordsService {
  constructor(
    private readonly repository: SoldierSocialRecordsRepository,
    private readonly phasesService: PhasesService,
    private readonly prisma: PrismaService,
  ) {}

  private toResponseDto(record: SoldierSocialRecordWithRelations): SoldierSocialRecordResponseDto {
    return {
      id: record.id,
      soldierId: record.soldierId,
      soldier: record.soldier
        ? {
            id: record.soldier.id,
            phaseId: record.soldier.phaseId,
            unitId: record.soldier.unitId,
            name: record.soldier.name,
            militaryNumber: record.soldier.militaryNumber,
            governorate: record.soldier.governorate ?? null,
            religion: record.soldier.religion,
            unit: record.soldier.unit
              ? { id: record.soldier.unit.id, name: record.soldier.unit.name }
              : null,
            subUnit: record.soldier.subUnit ? { name: record.soldier.subUnit.name } : null,
          }
        : null,
      socialStatusTypeId: record.socialStatusTypeId,
      socialStatusType: record.socialStatusType
        ? {
            id: record.socialStatusType.id,
            name: record.socialStatusType.name,
          }
        : null,
      date: record.date,
      notes: record.notes ?? null,
      createdBy: record.createdBy ?? null,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }

  private toLeaderRow(record: SoldierSocialRecordWithRelations): LeaderSocialRecordRow {
    return {
      id: record.id,
      soldierId: record.soldierId,
      soldier: record.soldier
        ? {
            id: record.soldier.id,
            phaseId: record.soldier.phaseId,
            unitId: record.soldier.unitId,
            name: record.soldier.name,
            militaryNumber: record.soldier.militaryNumber,
            governorate: record.soldier.governorate ?? null,
            religion: record.soldier.religion,
            unit: record.soldier.unit
              ? { id: record.soldier.unit.id, name: record.soldier.unit.name }
              : null,
          }
        : null,
      statusTypeId: record.socialStatusTypeId,
      statusTypeName: record.socialStatusType?.name ?? "—",
      notes: record.notes ?? "",
      date: record.date,
    };
  }

  private async getRecordOrThrow(id: number) {
    const record = await this.repository.findByIdWithRelations(id);
    if (!record) throw new NotFoundException("Soldier social record not found");
    return record;
  }

  private buildWhere(filters?: FindAllFilters): Prisma.SoldierSocialRecordWhereInput {
    const where: Prisma.SoldierSocialRecordWhereInput = {};
    if (filters?.soldierId) where.soldierId = filters.soldierId;
    if (filters?.socialStatusTypeId) where.socialStatusTypeId = filters.socialStatusTypeId;

    const soldierWhere: Prisma.SoldierWhereInput = {};
    if (filters?.phaseId) soldierWhere.phaseId = filters.phaseId;
    if (filters?.unitId) soldierWhere.unitId = filters.unitId;
    if (filters?.religion) soldierWhere.religion = filters.religion as Prisma.EnumReligionFilter["equals"];
    if (filters?.governorate) soldierWhere.governorate = filters.governorate as Prisma.EnumGovernmentNullableFilter["equals"];
    if (filters?.search) {
      soldierWhere.OR = [
        { name: { contains: filters.search, mode: "insensitive" } },
        { militaryNumber: { contains: filters.search, mode: "insensitive" } },
      ];
    }
    if (Object.keys(soldierWhere).length > 0) where.soldier = soldierWhere;

    return where;
  }

  async findAll(
    page = 1,
    limit = 25,
    filters?: FindAllFilters,
  ): Promise<PaginatedResult<SoldierSocialRecordResponseDto>> {
    const where = this.buildWhere(filters);

    const result = await this.repository.paginate(
      {
        where: Object.keys(where).length > 0 ? where : undefined,
        orderBy: { date: "desc" },
        include: {
          soldier: { include: { unit: true, subUnit: true } },
          socialStatusType: true,
        },
      },
      { page, limit },
    );

    return {
      data: result.data.map((record) => this.toResponseDto(record)),
      meta: result.meta,
    };
  }

  async getStats(filters?: FindAllFilters): Promise<SoldierSocialStatsResponse> {
    const where = this.buildWhere(filters);
    const whereArg = Object.keys(where).length > 0 ? where : undefined;

    const [totalRecords, recordsByStatus, recordsBySoldier] = await Promise.all([
      this.prisma.soldierSocialRecord.count({ where: whereArg }),
      this.prisma.soldierSocialRecord.groupBy({
        by: ["socialStatusTypeId"],
        where: whereArg,
        _count: { id: true },
        orderBy: { _count: { id: "desc" } },
        take: 5,
      }),
      this.prisma.soldierSocialRecord.groupBy({
        by: ["soldierId"],
        where: whereArg,
        _count: { id: true },
        _max: { date: true },
        orderBy: { _count: { id: "desc" } },
      }),
    ]);

    const statusIds = recordsByStatus.map((item) => item.socialStatusTypeId);
    const statusTypes = statusIds.length
      ? await this.prisma.socialStatusType.findMany({
          where: { id: { in: statusIds } },
          select: { id: true, name: true },
        })
      : [];
    const statusNames = new Map(statusTypes.map((status) => [status.id, status.name]));

    const repeatedGroups = recordsBySoldier.filter((item) => item._count.id > 1);
    const topRepeatedGroups = repeatedGroups.slice(0, 10);
    const repeatedSoldierIds = topRepeatedGroups.map((item) => item.soldierId);
    const repeatedSoldiersData = repeatedSoldierIds.length
      ? await this.prisma.soldier.findMany({
          where: { id: { in: repeatedSoldierIds } },
          select: {
            id: true,
            name: true,
            militaryNumber: true,
            unit: { select: { id: true, name: true } },
          },
        })
      : [];
    const soldiersById = new Map(repeatedSoldiersData.map((soldier) => [soldier.id, soldier]));

    return {
      totalRecords,
      uniqueSoldiers: recordsBySoldier.length,
      topStatusTypes: recordsByStatus.map((item) => ({
        id: item.socialStatusTypeId,
        name: statusNames.get(item.socialStatusTypeId) ?? "—",
        count: item._count.id,
      })),
      repeatedSoldiersCount: repeatedGroups.length,
      repeatedSoldiers: topRepeatedGroups.map((item) => {
        const soldier = soldiersById.get(item.soldierId);
        return {
          soldierId: item.soldierId,
          name: soldier?.name ?? `جندي رقم ${item.soldierId}`,
          militaryNumber: soldier?.militaryNumber ?? "—",
          unit: soldier?.unit ?? null,
          count: item._count.id,
          latestDate: item._max.date,
        };
      }),
    };
  }

  async findLeaderRecords(
    page = 1,
    limit = 25,
    filters?: FindAllFilters,
  ): Promise<LeaderSocialRecordsResponse> {
    const where = this.buildWhere(filters);
    const whereArg = Object.keys(where).length > 0 ? where : undefined;

    const [result, recordsBySoldier] = await Promise.all([
      this.repository.paginate(
        {
          where: whereArg,
          orderBy: { date: "desc" },
          include: {
            soldier: { include: { unit: true, subUnit: true } },
            socialStatusType: true,
          },
        },
        { page, limit },
      ),
      this.prisma.soldierSocialRecord.groupBy({
        by: ["soldierId"],
        where: whereArg,
        _count: { id: true },
      }),
    ]);

    return {
      data: result.data.map((record) => this.toLeaderRow(record)),
      meta: result.meta,
      summary: {
        totalRecords: result.meta.total,
        uniqueSoldiers: recordsBySoldier.length,
      },
    };
  }

  async findOne(id: number): Promise<SoldierSocialRecordResponseDto> {
    const record = await this.getRecordOrThrow(id);
    return this.toResponseDto(record);
  }

  async create(dto: CreateSoldierSocialRecordDto): Promise<SoldierSocialRecordResponseDto> {
    if (!dto.soldierId) throw new BadRequestException("soldierId is required");
    if (!dto.socialStatusTypeId) throw new BadRequestException("socialStatusTypeId is required");

    const soldier = await this.prisma.soldier.findUnique({
      where: { id: dto.soldierId },
      select: { phaseId: true },
    });
    if (!soldier) throw new NotFoundException("Soldier not found");
    if (soldier.phaseId) await this.phasesService.ensurePhaseActive(soldier.phaseId);

    const record = await this.repository.create({
      data: {
        soldierId: dto.soldierId,
        socialStatusTypeId: dto.socialStatusTypeId,
        date: new Date(dto.date),
        notes: dto.notes,
        createdBy: dto.createdBy,
      },
      include: {
        soldier: { include: { unit: true, subUnit: true } },
        socialStatusType: true,
      },
    });

    return this.toResponseDto(record as SoldierSocialRecordWithRelations);
  }

  async update(
    id: number,
    dto: UpdateSoldierSocialRecordDto,
  ): Promise<SoldierSocialRecordResponseDto> {
    const record = await this.getRecordOrThrow(id);
    if (record.soldierId) {
      const soldier = await this.prisma.soldier.findUnique({
        where: { id: record.soldierId },
        select: { phaseId: true },
      });
      if (soldier?.phaseId) await this.phasesService.ensurePhaseActive(soldier.phaseId);
    }

    const updateData: Prisma.SoldierSocialRecordUpdateInput = {};
    if (dto.socialStatusTypeId !== undefined)
      updateData.socialStatusType = { connect: { id: dto.socialStatusTypeId } };
    if (dto.date !== undefined) updateData.date = new Date(dto.date);
    if (dto.notes !== undefined) updateData.notes = dto.notes;
    if (dto.createdBy !== undefined) updateData.createdBy = dto.createdBy;

    const updated = await this.repository.update({
      where: { id },
      data: updateData,
      include: {
        soldier: { include: { unit: true, subUnit: true } },
        socialStatusType: true,
      },
    });

    return this.toResponseDto(updated as SoldierSocialRecordWithRelations);
  }

  async remove(id: number) {
    const record = await this.getRecordOrThrow(id);
    if (record.soldierId) {
      const soldier = await this.prisma.soldier.findUnique({
        where: { id: record.soldierId },
        select: { phaseId: true },
      });
      if (soldier?.phaseId) await this.phasesService.ensurePhaseActive(soldier.phaseId);
    }
    await this.repository.delete({ where: { id } });
    return { success: true };
  }
}
