import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@/generated/prisma/client.js";
import { PaginatedResult } from "@/common/utils/pagination.js";
import { CreateDismissalRecordDto, UpdateDismissalRecordDto } from "./dtos/dismissal-record.dto.js";
import { DismissalRecordResponseDto } from "./dtos/dismissal-record-response.dto.js";
import { DismissalRecordsRepository } from "./dismissal-records.repository.js";
import { PhasesService } from "@/modules/phases/phases.service.js";
import { PrismaService } from "@/common/db/prisma.service.js";
import type { DismissalRecordWithRelations } from "./types/dismissal-records.types.js";
import type { SuccessResponse } from "@/common/types/api-response.types.js";

@Injectable()
export class DismissalRecordsService {
  constructor(
    private readonly dismissalRecordsRepository: DismissalRecordsRepository,
    private readonly phasesService: PhasesService,
    private readonly prisma: PrismaService,
  ) {}

  private toResponseDto(record: DismissalRecordWithRelations): DismissalRecordResponseDto {
    return {
      id: record.id,
      soldierId: record.soldierId,
      scheduledDate: record.scheduledDate,
      reason: record.reason,
      result: record.result,
      resultDate: record.resultDate,
      notes: record.notes,
      createdAt: record.createdAt,
    };
  }

  private async getRecordOrThrow(id: number) {
    const record = await this.dismissalRecordsRepository.findByIdWithSoldier(id);

    if (!record) {
      throw new NotFoundException("Dismissal record not found");
    }

    return record;
  }

  private applySearchFilter(where: Prisma.DismissalRecordWhereInput, search?: string) {
    const term = search?.trim();
    if (!term) return;

    const existingAnd = Array.isArray(where.AND) ? where.AND : where.AND ? [where.AND] : [];
    where.AND = [
      ...existingAnd,
      {
        OR: [
          { reason: { contains: term } },
          { result: { contains: term } },
          { notes: { contains: term } },
          { soldier: { name: { contains: term } } },
          { soldier: { militaryNumber: { contains: term } } },
          { soldier: { registryNumber: { contains: term } } },
        ],
      },
    ];
  }

  async findAll(
    page = 1,
    limit = 25,
    soldierId?: number,
    phaseId?: number,
    resultStatus?: string,
    search?: string,
  ): Promise<PaginatedResult<DismissalRecordResponseDto>> {
    const where: Prisma.DismissalRecordWhereInput = soldierId ? { soldierId } : {};
    if (phaseId) {
      where.soldier = { phaseId };
    }
    if (resultStatus === "pending") {
      where.OR = [{ result: null }, { result: "pending" }];
    }
    if (resultStatus === "done") {
      where.AND = [
        { result: { not: null } },
        { result: { not: "pending" } },
      ];
    }
    this.applySearchFilter(where, search);

    const result = await this.dismissalRecordsRepository.paginate(
      {
        where: Object.keys(where).length > 0 ? where : undefined,
        include: { soldier: { select: { id: true, name: true } } },
        orderBy: { createdAt: "desc" },
      },
      { page, limit },
    );

    return {
      ...result,
      data: result.data.map((record) => this.toResponseDto(record)),
    };
  }

  async findOne(id: number): Promise<DismissalRecordResponseDto> {
    const record = await this.getRecordOrThrow(id);
    return this.toResponseDto(record);
  }

  async create(dto: CreateDismissalRecordDto): Promise<DismissalRecordResponseDto> {
    if (!dto.soldierId || !dto.scheduledDate || !dto.reason) {
      throw new BadRequestException("soldierId, scheduledDate, and reason are required");
    }

    const soldier = await this.prisma.soldier.findUnique({
      where: { id: dto.soldierId },
      select: { id: true, phaseId: true },
    });
    if (!soldier) {
      throw new NotFoundException("Soldier not found");
    }
    if (soldier.phaseId) await this.phasesService.ensurePhaseActive(soldier.phaseId);

    const record = await this.dismissalRecordsRepository.create({
      data: {
        soldierId: dto.soldierId,
        scheduledDate: new Date(dto.scheduledDate),
        reason: dto.reason,
        notes: dto.notes ?? null,
      },
      include: { soldier: { select: { id: true, name: true } } },
    });

    return this.toResponseDto(record);
  }

  async update(id: number, dto: UpdateDismissalRecordDto): Promise<DismissalRecordResponseDto> {
    const record = await this.getRecordOrThrow(id);
    if (record.soldierId) {
      const soldier = await this.prisma.soldier.findUnique({
        where: { id: record.soldierId },
        select: { phaseId: true },
      });
      if (soldier?.phaseId) await this.phasesService.ensurePhaseActive(soldier.phaseId);
    }

    const updateData: Record<string, unknown> = {};
    if (dto.result !== undefined) updateData.result = dto.result;
    if (dto.resultDate !== undefined)
      updateData.resultDate = dto.resultDate ? new Date(dto.resultDate) : null;
    if (dto.notes !== undefined) updateData.notes = dto.notes;
    if (dto.reason !== undefined) updateData.reason = dto.reason;
    if (dto.scheduledDate !== undefined) updateData.scheduledDate = new Date(dto.scheduledDate);

    const updated = await this.dismissalRecordsRepository.update({
      where: { id },
      data: updateData,
      include: { soldier: { select: { id: true, name: true } } },
    });

    return this.toResponseDto(updated);
  }

  async remove(id: number): Promise<SuccessResponse> {
    const record = await this.getRecordOrThrow(id);
    if (record.soldierId) {
      const soldier = await this.prisma.soldier.findUnique({
        where: { id: record.soldierId },
        select: { phaseId: true },
      });
      if (soldier?.phaseId) await this.phasesService.ensurePhaseActive(soldier.phaseId);
    }
    await this.dismissalRecordsRepository.delete({ where: { id } });
    return { success: true };
  }
}
