import { Injectable, NotFoundException } from "@nestjs/common";
import { LiteracyProgressRepository } from "./literacy-progress.repository.js";
import { CreateLiteracyProgressDto, UpdateLiteracyProgressDto } from "./dtos/progress.dto.js";
import { LiteracyProgressResponseDto } from "./dtos/progress-response.dto.js";
import { PhasesService } from "@/modules/phases/phases.service.js";
import { PrismaService } from "@/common/db/prisma.service.js";

@Injectable()
export class LiteracyProgressService {
  constructor(
    private readonly repository: LiteracyProgressRepository,
    private readonly phasesService: PhasesService,
    private readonly prisma: PrismaService,
  ) {}

  async create(dto: CreateLiteracyProgressDto): Promise<LiteracyProgressResponseDto> {
    const enrollment = await this.prisma.literacyEnrollment.findUnique({
      where: { id: dto.enrollmentId },
      select: { soldierId: true },
    });
    if (!enrollment) throw new NotFoundException("Enrollment not found");
    const soldier = await this.prisma.soldier.findUnique({
      where: { id: enrollment.soldierId },
      select: { phaseId: true },
    });
    if (soldier?.phaseId) await this.phasesService.ensurePhaseActive(soldier.phaseId);

    const data = {
      enrollmentId: dto.enrollmentId,
      date: new Date(dto.date),
      step: dto.step || "READING_BASICS",
      score: dto.score || 0,
      maxScore: dto.maxScore || 100,
      notes: dto.notes || null,
    };
    return this.repository.create(data);
  }

  async findAll(enrollmentId?: number): Promise<LiteracyProgressResponseDto[]> {
    if (enrollmentId) {
      return this.repository.findByEnrollmentId(enrollmentId);
    }
    return this.repository.findMany();
  }

  async findOne(id: number): Promise<LiteracyProgressResponseDto> {
    const result = await this.repository.findUnique({ where: { id } });
    if (!result) {
      throw new NotFoundException(`Progress with ID ${id} not found`);
    }
    return result as LiteracyProgressResponseDto;
  }

  async update(id: number, dto: UpdateLiteracyProgressDto): Promise<LiteracyProgressResponseDto> {
    await this.findOne(id);
    const progress = await this.prisma.literacyProgress.findUnique({
      where: { id },
      select: { enrollment: { select: { soldierId: true } } },
    });
    if (progress) {
      const soldier = await this.prisma.soldier.findUnique({
        where: { id: progress.enrollment.soldierId },
        select: { phaseId: true },
      });
      if (soldier?.phaseId) await this.phasesService.ensurePhaseActive(soldier.phaseId);
    }
    const data: Record<string, unknown> = {};
    if (dto.date) data.date = new Date(dto.date);
    if (dto.step) data.step = dto.step as never;
    if (dto.score !== undefined) data.score = dto.score;
    if (dto.maxScore !== undefined) data.maxScore = dto.maxScore;
    if (dto.notes !== undefined) data.notes = dto.notes;
    return this.repository.update({ where: { id } }, data);
  }

  async delete(id: number): Promise<void> {
    await this.findOne(id);
    const progress = await this.prisma.literacyProgress.findUnique({
      where: { id },
      select: { enrollment: { select: { soldierId: true } } },
    });
    if (progress) {
      const soldier = await this.prisma.soldier.findUnique({
        where: { id: progress.enrollment.soldierId },
        select: { phaseId: true },
      });
      if (soldier?.phaseId) await this.phasesService.ensurePhaseActive(soldier.phaseId);
    }
    await this.repository.delete({ where: { id } });
  }
}
