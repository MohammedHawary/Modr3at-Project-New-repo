import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@/generated/prisma/client.js";
import { PaginatedResult } from "@/common/utils/pagination.js";
import {
  CreatePunishmentRecordDto,
  UpdatePunishmentRecordDto,
} from "./dtos/punishment-record.dto.js";
import { QueryPunishmentRecordDto } from "./dtos/query-punishment-record.dto.js";
import { PunishmentRecordResponseDto } from "./dtos/punishment-record-response.dto.js";
import { PunishmentRecordsRepository } from "./punishment-records.repository.js";
import { PhasesService } from "@/modules/phases/phases.service.js";
import { PrismaService } from "@/common/db/prisma.service.js";
import type { PunishmentRecordWithRelations } from "./types/punishment-records.types.js";
import { PunishmentRecordUpdateInput } from "@/generated/prisma/models.js";
import type { SuccessResponse } from "@/common/types/api-response.types.js";

@Injectable()
export class PunishmentRecordsService {
  constructor(
    private readonly repo: PunishmentRecordsRepository,
    private readonly phasesService: PhasesService,
    private readonly prisma: PrismaService,
  ) {}

  private toDto(r: PunishmentRecordWithRelations) {
    return {
      id: r.id,
      soldierId: r.soldierId,
      soldierName: r.soldier.name,
      militaryNumber: r.soldier.militaryNumber,
      punishmentTypeId: r.punishmentTypeId,
      punishmentTypeName: r.punishmentType.name,
      reason: r.reason,
      date: r.date,
      notes: r.notes,
      createdAt: r.createdAt,
    };
  }

  private async getOrThrow(id: number) {
    const r = await this.repo.findByIdWithSoldier(id);
    if (!r) throw new NotFoundException("Punishment record not found");
    return r;
  }

  private buildWhere(filters: QueryPunishmentRecordDto): Prisma.PunishmentRecordWhereInput | undefined {
    const conditions: Prisma.PunishmentRecordWhereInput[] = [];

    if (filters.soldierId) conditions.push({ soldierId: filters.soldierId });
    if (filters.punishmentTypeId) conditions.push({ punishmentTypeId: filters.punishmentTypeId });

    const soldierWhere: Prisma.SoldierWhereInput = {};
    if (filters.unitId) soldierWhere.unitId = filters.unitId;
    if (filters.phaseId) soldierWhere.phaseId = filters.phaseId;
    if (Object.keys(soldierWhere).length > 0) conditions.push({ soldier: { is: soldierWhere } });

    const search = filters.search?.trim();
    if (search) {
      conditions.push({
        OR: [
          { reason: { contains: search } },
          { notes: { contains: search } },
          { soldier: { is: { name: { contains: search } } } },
          { soldier: { is: { militaryNumber: { contains: search } } } },
          { punishmentType: { is: { name: { contains: search } } } },
        ],
      });
    }

    return conditions.length > 0 ? { AND: conditions } : undefined;
  }

  private async countUniqueSoldiers(where: Prisma.PunishmentRecordWhereInput | undefined): Promise<number> {
    const soldiers = await this.prisma.punishmentRecord.findMany({
      where,
      distinct: ["soldierId"],
      select: { soldierId: true },
    });

    return soldiers.length;
  }

  async findAll(
    page = 1,
    limit = 25,
    filters: QueryPunishmentRecordDto = {},
  ): Promise<PaginatedResult<PunishmentRecordResponseDto> & { stats: { uniqueSoldiers: number } }> {
    const where = this.buildWhere(filters);

    const [result, uniqueSoldiers] = await Promise.all([
      this.repo.paginate(
        {
          where,
          include: {
            soldier: { select: { id: true, name: true, militaryNumber: true } },
            punishmentType: true,
          },
          orderBy: { createdAt: "desc" },
        },
        { page, limit },
      ),
      this.countUniqueSoldiers(where),
    ]);

    return {
      ...result,
      data: result.data.map((r) => this.toDto(r)),
      stats: { uniqueSoldiers },
    };
  }

  async findOne(id: number) {
    return this.toDto(await this.getOrThrow(id));
  }

  async create(dto: CreatePunishmentRecordDto) {
    if (!dto.soldierId || !dto.punishmentTypeId || !dto.reason || !dto.date)
      throw new BadRequestException("soldierId, punishmentTypeId, reason, and date are required");

    const soldier = await this.prisma.soldier.findUnique({
      where: { id: dto.soldierId },
      select: { id: true, phaseId: true },
    });
    if (!soldier) throw new NotFoundException("Soldier not found");
    if (soldier.phaseId) await this.phasesService.ensurePhaseActive(soldier.phaseId);

    const created = await this.repo.create({
      data: {
        soldierId: dto.soldierId,
        punishmentTypeId: dto.punishmentTypeId,
        reason: dto.reason,
        date: new Date(dto.date),
        notes: dto.notes ?? null,
      },
    });

    return this.toDto(await this.getOrThrow(created.id));
  }

  async update(id: number, dto: UpdatePunishmentRecordDto) {
    const r = await this.getOrThrow(id);
    if (r.soldierId) {
      const soldier = await this.prisma.soldier.findUnique({
        where: { id: r.soldierId },
        select: { phaseId: true },
      });
      if (soldier?.phaseId) await this.phasesService.ensurePhaseActive(soldier.phaseId);
    }
    const data: PunishmentRecordUpdateInput = {};
    if (dto.punishmentTypeId) data.punishmentType = { connect: { id: dto.punishmentTypeId } };
    if (dto.reason) data.reason = dto.reason;
    if (dto.date) data.date = new Date(dto.date);
    if (dto.notes !== undefined) data.notes = dto.notes;
    await this.repo.update({ where: { id }, data });
    return this.toDto(await this.getOrThrow(id));
  }

  async remove(id: number): Promise<SuccessResponse> {
    const r = await this.getOrThrow(id);
    if (r.soldierId) {
      const soldier = await this.prisma.soldier.findUnique({
        where: { id: r.soldierId },
        select: { phaseId: true },
      });
      if (soldier?.phaseId) await this.phasesService.ensurePhaseActive(soldier.phaseId);
    }
    await this.repo.delete({ where: { id } });
    return { success: true };
  }
}
