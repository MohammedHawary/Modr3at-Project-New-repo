import { Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@/generated/prisma/client.js";
import { PaginatedResult } from "@/common/utils/pagination.js";
import { SupplyDistributionsRepository } from "./supply-distributions.repository.js";
import {
  CreateSupplyDistributionDto,
  UpdateSupplyDistributionDto,
} from "./dtos/distribution.dto.js";
import { SupplyDistributionResponseDto } from "./dtos/distribution-response.dto.js";
import { PhasesService } from "@/modules/phases/phases.service.js";
import { PrismaService } from "@/common/db/prisma.service.js";
import type { SupplyDistributionFilters } from "./types/supply-distributions.types.js";
import type { SuccessWithUpdatedCountResponse } from "@/common/types/api-response.types.js";

@Injectable()
export class SupplyDistributionsService {
  constructor(
    private readonly repository: SupplyDistributionsRepository,
    private readonly phasesService: PhasesService,
    private readonly prisma: PrismaService,
  ) {}

  async create(dto: CreateSupplyDistributionDto): Promise<SupplyDistributionResponseDto> {
    const soldier = await this.prisma.soldier.findUnique({
      where: { id: dto.soldierId },
      select: { phaseId: true },
    });
    if (!soldier) throw new NotFoundException("Soldier not found");
    if (soldier.phaseId) await this.phasesService.ensurePhaseActive(soldier.phaseId);

    const data = {
      soldierId: dto.soldierId,
      supplyItemId: dto.supplyItemId,
      distributed: dto.distributed || false,
      distributedAt: dto.distributedAt ? new Date(dto.distributedAt) : null,
      notes: dto.notes || null,
    };
    return this.repository.create(data);
  }

  async findAll(
    filters?: SupplyDistributionFilters,
  ): Promise<PaginatedResult<SupplyDistributionResponseDto>> {
    const page = filters?.page ?? 1;
    const limit = filters?.limit ?? 25;

    const andConditions: Prisma.SupplyDistributionWhereInput[] = [];

    if (filters?.soldierId) {
      andConditions.push({ soldierId: filters.soldierId });
    }

    if (filters?.supplyItemId) {
      andConditions.push({ supplyItemId: filters.supplyItemId });
    }

    if (filters?.unitId) {
      andConditions.push({ soldier: { unitId: filters.unitId } });
    }

    if (filters?.distributed !== undefined) {
      andConditions.push({ distributed: filters.distributed });
    }

    if (filters?.search) {
      andConditions.push({
        OR: [
          { notes: { contains: filters.search, mode: "insensitive" } },
          { soldier: { name: { contains: filters.search, mode: "insensitive" } } },
          {
            soldier: {
              militaryNumber: { contains: filters.search, mode: "insensitive" },
            },
          },
        ],
      });
    }

    if (filters?.distributedFrom || filters?.distributedTo) {
      const distributedAtFilter: Prisma.DateTimeNullableFilter = {};
      if (filters.distributedFrom) {
        distributedAtFilter.gte = new Date(filters.distributedFrom);
      }
      if (filters.distributedTo) {
        distributedAtFilter.lte = new Date(filters.distributedTo);
      }
      andConditions.push({ distributedAt: distributedAtFilter });
    }

    const where: Prisma.SupplyDistributionWhereInput =
      andConditions.length > 0 ? { AND: andConditions } : {};

    const sortBy = filters?.sortBy ?? "createdAt";
    const sortOrder = filters?.sortOrder ?? "desc";
    const orderBy = { [sortBy]: sortOrder } as Prisma.SupplyDistributionOrderByWithRelationInput;

    return this.repository.paginate(
      {
        where: Object.keys(where).length > 0 ? where : undefined,
        orderBy,
      },
      { page, limit },
    ) as Promise<PaginatedResult<SupplyDistributionResponseDto>>;
  }

  async findOne(id: number): Promise<SupplyDistributionResponseDto> {
    const result = await this.repository.findUnique({ where: { id } });
    if (!result) {
      throw new NotFoundException(`Distribution with ID ${id} not found`);
    }
    return result as SupplyDistributionResponseDto;
  }

  async update(
    id: number,
    dto: UpdateSupplyDistributionDto,
  ): Promise<SupplyDistributionResponseDto> {
    const existing = await this.repository.findUnique({
      where: { id },
      select: { soldierId: true },
    });
    if (!existing) throw new NotFoundException(`Distribution with ID ${id} not found`);
    const soldier = await this.prisma.soldier.findUnique({
      where: { id: existing.soldierId },
      select: { phaseId: true },
    });
    if (soldier?.phaseId) await this.phasesService.ensurePhaseActive(soldier.phaseId);
    const data: Record<string, unknown> = {};
    if (dto.distributed !== undefined) data.distributed = dto.distributed;
    if (dto.distributedAt) data.distributedAt = new Date(dto.distributedAt);
    if (dto.notes !== undefined) data.notes = dto.notes;
    return this.repository.update({ where: { id } }, data);
  }

  async delete(id: number): Promise<void> {
    const existing = await this.repository.findUnique({
      where: { id },
      select: { soldierId: true },
    });
    if (!existing) throw new NotFoundException(`Distribution with ID ${id} not found`);
    const soldier = await this.prisma.soldier.findUnique({
      where: { id: existing.soldierId },
      select: { phaseId: true },
    });
    if (soldier?.phaseId) await this.phasesService.ensurePhaseActive(soldier.phaseId);
    await this.repository.delete({ where: { id } });
  }

  async findUndistributed(): Promise<SupplyDistributionResponseDto[]> {
    return this.repository.findUndistributed();
  }

  async bulkUpdate(
    updates: Array<{ id: number; distributed: boolean; distributedAt?: string; notes?: string }>,
  ): Promise<SuccessWithUpdatedCountResponse> {
    const ids = updates.map((u) => u.id);
    const distributions = await this.repository.findMany({
      where: { id: { in: ids } },
      select: { soldierId: true },
    });
    const soldierIds = [...new Set(distributions.map((d) => d.soldierId))];
    const soldiers = await this.prisma.soldier.findMany({
      where: { id: { in: soldierIds } },
      select: { phaseId: true },
    });
    const phaseIds = [...new Set(soldiers.map((s) => s.phaseId).filter((id): id is number => id !== null))];
    await Promise.all(phaseIds.map((pid) => this.phasesService.ensurePhaseActive(pid)));

    const results = await Promise.all(
      updates.map((update) =>
        this.repository.update(
          { where: { id: update.id } },
          {
            distributed: update.distributed,
            distributedAt: update.distributedAt ? new Date(update.distributedAt) : undefined,
            notes: update.notes,
          },
        ),
      ),
    );

    return { success: true, updated: results.length };
  }
}
