import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PaginatedResult } from "@/common/utils/pagination.js";
import { CreateBloodDonationRecordDto } from "./dtos/blood-donation-record.dto.js";
import { UpdateBloodDonationRecordDto } from "./dtos/update-blood-donation-record.dto.js";
import { BloodDonationRecordResponseDto } from "./dtos/blood-donation-record-response.dto.js";
import { BloodDonationRecordsRepository } from "./blood-donation-records.repository.js";
import { PhasesService } from "@/modules/phases/phases.service.js";
import { PrismaService } from "@/common/db/prisma.service.js";
import type { SuccessResponse } from "@/common/types/api-response.types.js";

type BloodDonationRecordWithSoldierSummaries = {
  id: number;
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
export class BloodDonationRecordsService {
  constructor(
    private readonly bloodDonationRecordsRepository: BloodDonationRecordsRepository,
    private readonly phasesService: PhasesService,
    private readonly prisma: PrismaService,
  ) {}

  private toResponseDto(record: BloodDonationRecordWithSoldierSummaries): BloodDonationRecordResponseDto {
    return {
      id: record.id,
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
    const record = await this.bloodDonationRecordsRepository.findWithSoldiers(id);
    if (!record) {
      throw new NotFoundException("Blood donation record not found");
    }
    return record as unknown as BloodDonationRecordWithSoldierSummaries;
  }

  async findAll(page = 1, limit = 25): Promise<PaginatedResult<BloodDonationRecordResponseDto>> {
    const result = await this.bloodDonationRecordsRepository.paginate(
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
      data: result.data.map((record) => this.toResponseDto(record as unknown as BloodDonationRecordWithSoldierSummaries)),
    };
  }

  async findOne(id: number): Promise<BloodDonationRecordResponseDto> {
    const record = await this.getRecordOrThrow(id);
    return this.toResponseDto(record);
  }

  async create(dto: CreateBloodDonationRecordDto): Promise<BloodDonationRecordResponseDto> {
    if (!dto.date || !dto.soldierIds || dto.soldierIds.length === 0) {
      throw new BadRequestException("date and soldierIds are required");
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

    const record = await this.bloodDonationRecordsRepository.createWithSoldiers({
      date: new Date(dto.date),
      notes: dto.notes ?? null,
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
    await this.bloodDonationRecordsRepository.deleteWithSoldiers(id);
    return { success: true };
  }

  async update(
    id: number,
    dto: UpdateBloodDonationRecordDto,
  ): Promise<BloodDonationRecordResponseDto> {
    await this.getRecordOrThrow(id);

    const allSoldierIds = (dto.soldierIds ?? []).concat(
      (await this.bloodDonationRecordsRepository.findWithSoldiers(id))?.soldiers.map((s) => s.soldierId) ?? [],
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

    const updateData: Record<string, unknown> = {};
    if (dto.date) updateData.date = new Date(dto.date);
    if (dto.notes !== undefined) updateData.notes = dto.notes;

    const record = await this.bloodDonationRecordsRepository.update({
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

    return this.toResponseDto(record as unknown as BloodDonationRecordWithSoldierSummaries);
  }
}
