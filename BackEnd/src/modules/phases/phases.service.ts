import {
  ConflictException,
  Injectable,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { Readable } from "node:stream";
import { Prisma, PhaseStatus } from "@/generated/prisma/client.js";
import { PrismaService } from "@/common/db/prisma.service.js";
import { PaginatedResult } from "@/common/utils/pagination.js";
import { CreatePhaseDto } from "@/modules/phases/dtos/create-phase.dto.js";
import { PhaseResponseDto } from "@/modules/phases/dtos/phase-response.dto.js";
import { UpdatePhaseDto } from "@/modules/phases/dtos/update-phase.dto.js";
import { PhasesRepository } from "@/modules/phases/phases.repository.js";
import type { PhaseBackupDto, PhaseExportSoldierDto } from "./types/phase-export.types.js";
import type { PhaseWithRelations } from "./types/phases.types.js";
import type { SuccessWithDeletedSoldiersResponse } from "@/common/types/api-response.types.js";

type PhaseImportData = PhaseBackupDto;
type PhaseBackupStreamDto = Omit<PhaseBackupDto, "soldiers"> & {
  soldiers: Readable;
};
type PhaseWithRelationsSoldier = PhaseWithRelations["soldiers"][number];

@Injectable()
export class PhasesService {
  constructor(
    private readonly phasesRepository: PhasesRepository,
    private readonly eventEmitter: EventEmitter2,
    private readonly prisma: PrismaService,
  ) {}

  private toResponseDto(
    phase: {
      id: number;
      name: string;
      year: string;
      status: PhaseStatus;
      expectedCount: number;
      endedAt: Date | null;
      createdAt: Date;
    },
    arrivedCount: number,
  ): PhaseResponseDto {
    return {
      id: phase.id,
      name: phase.name,
      year: phase.year,
      status: phase.status,
      expectedCount: phase.expectedCount,
      arrivedCount,
      endedAt: phase.endedAt,
      createdAt: phase.createdAt,
    };
  }

  private async getPhaseOrThrow(id: number) {
    const phase = await this.phasesRepository.findUnique({
      where: { id },
    });

    if (!phase) {
      throw new NotFoundException("Phase not found");
    }

    return phase;
  }

  async ensurePhaseActive(phaseId: number): Promise<void> {
    const phase = await this.getPhaseOrThrow(phaseId);
    if (phase.status !== PhaseStatus.ACTIVE) {
      throw new ConflictException(`لا يمكن تعديل البيانات في المرحلة "${phase.name}" لأنها غير نشطة`);
    }
  }

  async findAll(page = 1, limit = 25, search?: string): Promise<PaginatedResult<PhaseResponseDto>> {
    const where: Prisma.PhaseWhereInput = search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { year: { contains: search, mode: "insensitive" } },
          ],
        }
      : {};

    const result = await this.phasesRepository.paginate(
      {
        where: Object.keys(where).length > 0 ? where : undefined,
        orderBy: [{ status: "asc" }, { createdAt: "desc" }],
      },
      { page, limit },
    );

    const phaseIds = result.data.map((p) => p.id);
    const counts = phaseIds.length > 0
      ? await this.prisma.soldier.groupBy({
          by: ["phaseId"],
          where: { phaseId: { in: phaseIds } },
          _count: { id: true },
        })
      : [];
    const countMap = new Map(counts.map((c) => [c.phaseId, c._count.id]));

    return {
      ...result,
      data: result.data.map((phase) => this.toResponseDto(phase, countMap.get(phase.id) ?? 0)),
    };
  }

  async findOne(id: number): Promise<PhaseResponseDto> {
    const phase = await this.getPhaseOrThrow(id);
    const arrivedCount = await this.prisma.soldier.count({ where: { phaseId: id } });
    return this.toResponseDto(phase, arrivedCount);
  }

  async create(dto: CreatePhaseDto): Promise<PhaseResponseDto> {
    const existing = await this.phasesRepository.findFirst({
      where: {
        name: dto.name,
        year: dto.year,
      },
    });

    if (existing) {
      throw new ConflictException("A phase with this name and year already exists");
    }

    const activeCount = await this.phasesRepository.count({
      where: { status: PhaseStatus.ACTIVE },
    });

    if (activeCount >= 2) {
      throw new ConflictException("Only two active phases are allowed");
    }

    const phase = await this.phasesRepository.create({
      data: {
        name: dto.name,
        year: dto.year,
        expectedCount: dto.expectedCount,
      },
    });

    return this.toResponseDto(phase, 0);
  }

  async update(id: number, dto: UpdatePhaseDto): Promise<PhaseResponseDto> {
    const currentPhase = await this.getPhaseOrThrow(id);

    if (dto.status === PhaseStatus.ACTIVE && currentPhase.status !== PhaseStatus.ACTIVE) {
      const activeCount = await this.phasesRepository.count({
        where: {
          status: PhaseStatus.ACTIVE,
          NOT: { id },
        },
      });

      if (activeCount >= 2) {
        throw new ConflictException("Only two active phases are allowed");
      }
    }

    const endedAt =
      dto.status === PhaseStatus.ENDED
        ? dto.endedAt
          ? new Date(dto.endedAt)
          : new Date()
        : dto.status === PhaseStatus.ACTIVE
          ? null
          : dto.endedAt === undefined
            ? currentPhase.endedAt
            : dto.endedAt
              ? new Date(dto.endedAt)
              : null;

    const phase = await this.phasesRepository.update({
      where: { id },
      data: {
        expectedCount: dto.expectedCount,
        status: dto.status,
        endedAt,
      },
    });

    const arrivedCount = await this.prisma.soldier.count({ where: { phaseId: id } });
    return this.toResponseDto(phase, arrivedCount);
  }

  private async getArrivedCount(phaseId: number): Promise<number> {
    return this.prisma.soldier.count({ where: { phaseId } });
  }

  private toBackupPhase(phase: {
    id: number;
    name: string;
    year: string;
    status: PhaseStatus;
    expectedCount: number;
    arrivedCount: number;
    endedAt: Date | null;
    createdAt: Date;
  }): PhaseBackupDto["phase"] {
    return {
      id: phase.id,
      name: phase.name,
      year: phase.year,
      status: phase.status,
      expectedCount: phase.expectedCount,
      arrivedCount: phase.arrivedCount,
      endedAt: phase.endedAt ? phase.endedAt.toISOString() : null,
      createdAt: phase.createdAt.toISOString(),
    };
  }

  private toBackupSoldier(soldier: PhaseWithRelationsSoldier): PhaseExportSoldierDto {
    return {
      id: soldier.id,
      militaryNumber: soldier.militaryNumber,
      name: soldier.name,
      registryNumber: soldier.registryNumber,
      unitId: soldier.unitId,
      subUnitId: soldier.subUnitId,
      barracksId: soldier.barracksId,
      phaseId: soldier.phaseId,
      weaponId: soldier.weaponId,
      specializationId: soldier.specializationId,
      religion: soldier.religion,
      governorate: soldier.governorate,
      maritalStatus: soldier.maritalStatus,
      economicStatus: soldier.economicStatus,
      attendanceTypeId: soldier.attendanceTypeId,
      subAttendanceTypeId: soldier.subAttendanceTypeId,
      transferUnitId: soldier.transferUnitId,
      transferDate: soldier.transferDate ? soldier.transferDate.toISOString() : null,
      arrivalDate: soldier.arrivalDate.toISOString(),
      unit: soldier.unit ? { id: soldier.unit.id, name: soldier.unit.name } : undefined,
      subUnit: soldier.subUnit ? { id: soldier.subUnit.id, name: soldier.subUnit.name } : undefined,
      barracks: soldier.barracks
        ? { id: soldier.barracks.id, name: soldier.barracks.name }
        : undefined,
      fitnessTests: soldier.fitnessTests,
      shootingTests: soldier.shootingTests,
      medicalVisits: soldier.medicalVisits,
      punishmentRecords: soldier.punishmentRecords,
      dismissalRecords: soldier.dismissalRecords,
      securityRecord: soldier.securityRecord,
      literacyEnrollments: soldier.literacyEnrollments,
      supplyDistributions: soldier.supplyDistributions,
      bloodDonations: soldier.bloodDonations,
      serumAdministrations: soldier.serumAdministrations,
    };
  }

  private async *streamBackupSoldiers(id: number): AsyncGenerator<PhaseExportSoldierDto> {
    for await (const soldier of this.phasesRepository.streamPhaseSoldiersWithRelations(id)) {
      yield this.toBackupSoldier(soldier);
    }
  }

  async exportPhaseStream(id: number): Promise<PhaseBackupStreamDto> {
    const phase = await this.getPhaseOrThrow(id);
    const arrivedCount = await this.getArrivedCount(id);

    return {
      version: "1.0",
      exportedAt: new Date().toISOString(),
      phase: this.toBackupPhase({ ...phase, arrivedCount }),
      soldiers: Readable.from(this.streamBackupSoldiers(id), { objectMode: true }),
    };
  }

  async exportPhase(id: number): Promise<PhaseBackupDto> {
    const phase = await this.phasesRepository.findPhaseWithAllRelations(id);

    if (!phase) {
      throw new NotFoundException("Phase not found");
    }

    const arrivedCount = await this.getArrivedCount(id);

    return {
      version: "1.0",
      exportedAt: new Date().toISOString(),
      phase: this.toBackupPhase({ ...phase, arrivedCount }),
      soldiers: phase.soldiers.map((soldier) => this.toBackupSoldier(soldier)),
    };
  }

  async importPhase(backupDto: PhaseImportData): Promise<PhaseResponseDto> {
    if (backupDto.version !== "1.0") {
      throw new BadRequestException("Unsupported backup version. Expected 1.0");
    }

    const result = await this.phasesRepository.importPhaseTransaction(backupDto);
    const phase = await this.phasesRepository.findUnique({ where: { id: result.id } });
    if (!phase) {
      throw new Error("Created phase not found");
    }
    const arrivedCount = await this.prisma.soldier.count({ where: { phaseId: phase.id } });
    return this.toResponseDto(phase, arrivedCount);
  }

  async remove(id: number): Promise<SuccessWithDeletedSoldiersResponse> {
    await this.getPhaseOrThrow(id);

    const result = await this.phasesRepository.deletePhaseWithSoldiers(id);

    return {
      success: true,
      deleted_soldiers: result.deletedSoldiers,
    };
  }
}
