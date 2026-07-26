import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PaginatedResult } from "@/common/utils/pagination.js";
import { CreateSerumRecordDto, UpdateSerumRecordDto } from "./dtos/serum-record.dto.js";
import { SerumRecordResponseDto } from "./dtos/serum-record-response.dto.js";
import { SerumRecordsRepository } from "./serum-records.repository.js";
import { PhasesService } from "@/modules/phases/phases.service.js";
import { PrismaService } from "@/common/db/prisma.service.js";
import type { SuccessResponse } from "@/common/types/api-response.types.js";

type SerumRecordWithSoldierSummaries = {
  id: number;
  serumType: string;
  date: Date;
  notes: string | null;
  createdAt: Date;
  soldiers: Array<{
    soldierId: number;
    soldier: {
      id: number;
      name: string;
      militaryNumber: string;
      unitId: number | null;
      unit: {
        id: number;
        name: string;
      } | null;
    };
  }>;
};

@Injectable()
export class SerumRecordsService {
  constructor(
    private readonly serumRecordsRepository: SerumRecordsRepository,
    private readonly phasesService: PhasesService,
    private readonly prisma: PrismaService,
  ) {}

  private toResponseDto(record: SerumRecordWithSoldierSummaries): SerumRecordResponseDto {
    return {
      id: record.id,
      serumType: record.serumType,
      date: record.date,
      soldierIds: record.soldiers.map((s) => s.soldierId),
      soldiers: record.soldiers.map((entry) => ({
        id: entry.soldier.id,
        name: entry.soldier.name,
        militaryNumber: entry.soldier.militaryNumber,
        unitId: entry.soldier.unitId,
        unitName: entry.soldier.unit?.name ?? null,
      })),
      notes: record.notes,
      createdAt: record.createdAt,
    };
  }

  private async getRecordOrThrow(id: number) {
    const record = await this.serumRecordsRepository.findWithSoldiers(id);
    if (!record) {
      throw new NotFoundException("Serum record not found");
    }
    return record as unknown as SerumRecordWithSoldierSummaries;
  }

  async findAll(page = 1, limit = 25): Promise<PaginatedResult<SerumRecordResponseDto>> {
    const result = await this.serumRecordsRepository.paginate(
      {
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
        orderBy: { date: "desc" },
      },
      { page, limit },
    );

    return {
      ...result,
      data: result.data.map((record) => this.toResponseDto(record as unknown as SerumRecordWithSoldierSummaries)),
    };
  }

  async findOne(id: number): Promise<SerumRecordResponseDto> {
    const record = await this.getRecordOrThrow(id);
    return this.toResponseDto(record);
  }

  async create(dto: CreateSerumRecordDto): Promise<SerumRecordResponseDto> {
    if (!dto.serumType || !dto.date || !dto.soldierIds || dto.soldierIds.length === 0) {
      throw new BadRequestException("serumType, date, and soldierIds are required");
    }

    if (dto.soldierIds.length === 0) {
      throw new BadRequestException("soldierIds must contain at least one soldier");
    }

    const soldiers = await this.prisma.soldier.findMany({
      where: { id: { in: dto.soldierIds } },
      select: { phaseId: true },
    });
    const phaseIds = [...new Set(soldiers.map((s) => s.phaseId).filter((id): id is number => id !== null))];
    await Promise.all(phaseIds.map((pid) => this.phasesService.ensurePhaseActive(pid)));

    const record = await this.serumRecordsRepository.createWithSoldiers({
      serumType: dto.serumType,
      date: new Date(dto.date),
      notes: dto.notes ?? null,
      soldierIds: dto.soldierIds,
    });

    return this.toResponseDto(record);
  }

  async update(id: number, dto: UpdateSerumRecordDto): Promise<SerumRecordResponseDto> {
    const existing = await this.getRecordOrThrow(id);

    const allSoldierIds = (dto.soldierIds ?? []).concat(
      existing.soldiers.map((s) => s.soldierId),
    );
    const uniqueIds = [...new Set(allSoldierIds)];
    if (uniqueIds.length > 0) {
      const soldiers = await this.prisma.soldier.findMany({
        where: { id: { in: uniqueIds } },
        select: { phaseId: true },
      });
      const phaseIds = [...new Set(soldiers.map((s) => s.phaseId).filter((id): id is number => id !== null))];
      await Promise.all(phaseIds.map((pid) => this.phasesService.ensurePhaseActive(pid)));
    }

    const record = await this.serumRecordsRepository.updateWithSoldiers(id, {
      serumType: dto.serumType,
      date: dto.date ? new Date(dto.date) : undefined,
      notes: dto.notes,
      soldierIds: dto.soldierIds,
    });

    return this.toResponseDto(record);
  }

  async remove(id: number): Promise<SuccessResponse> {
    const record = await this.getRecordOrThrow(id);
    const soldierIds = record.soldiers.map((s) => s.soldierId);
    const soldiers = await this.prisma.soldier.findMany({
      where: { id: { in: soldierIds } },
      select: { phaseId: true },
    });
    const phaseIds = [...new Set(soldiers.map((s) => s.phaseId).filter((id): id is number => id !== null))];
    await Promise.all(phaseIds.map((pid) => this.phasesService.ensurePhaseActive(pid)));
    await this.serumRecordsRepository.deleteWithSoldiers(id);
    return { success: true };
  }
}
