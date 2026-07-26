import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import {
  CreateLiteracyEnrollmentDto,
  UpdateEnrollmentStatusDto,
  UpdateEnrollmentLevelsDto,
} from "./dtos/enrollment.dto.js";
import { LiteracyEnrollmentsRepository } from "./literacy-enrollments.repository.js";
import { PhasesService } from "@/modules/phases/phases.service.js";
import { PrismaService } from "@/common/db/prisma.service.js";
import type { LiteracyEnrollmentWithRelations } from "./types/literacy-enrollments.types.js";
import type { SuccessResponse } from "@/common/types/api-response.types.js";
import {
  LiteracyEnrollmentUpdateInput,
  LiteracyEnrollmentWhereInput,
} from "@/generated/prisma/models.js";

@Injectable()
export class LiteracyEnrollmentsService {
  constructor(
    private readonly repo: LiteracyEnrollmentsRepository,
    private readonly phasesService: PhasesService,
    private readonly prisma: PrismaService,
  ) {}

  private toDto(e: LiteracyEnrollmentWithRelations) {
    return {
      id: e.id,
      soldierId: e.soldierId,
      soldier: e.soldier
        ? {
            id: e.soldier.id,
            name: e.soldier.name,
            militaryNumber: e.soldier.militaryNumber,
          }
        : null,
      courseId: e.courseId,
      course: e.course
        ? {
            id: e.course.id,
            name: e.course.name,
          }
        : null,
      status: e.status,
      readingLevel: e.readingLevel,
      writingLevel: e.writingLevel,
      readingWritingLevel: e.readingWritingLevel,
      enrolledAt: e.enrolledAt,
    };
  }

  private async getOrThrow(id: number) {
    const e = await this.repo.findByIdWithRelations(id);
    if (!e) throw new NotFoundException("Enrollment not found");
    return e;
  }

  async findAll(soldierId?: number, courseId?: number, status?: string) {
    const where: LiteracyEnrollmentWhereInput = {};
    if (soldierId) where.soldierId = soldierId;
    if (courseId) where.courseId = courseId;
    if (status) where.status = status as never;
    return (
      await this.repo.findMany({
        where,
        include: {
          soldier: { select: { id: true, name: true, militaryNumber: true } },
          course: { select: { id: true, name: true } },
        },
      })
    ).map((e) => this.toDto(e));
  }

  async findOne(id: number) {
    return this.toDto(await this.getOrThrow(id));
  }

  async create(dto: CreateLiteracyEnrollmentDto) {
    if (!dto.soldierId || !dto.courseId)
      throw new BadRequestException("soldierId and courseId are required");

    const soldier = await this.prisma.soldier.findUnique({
      where: { id: dto.soldierId },
      select: { id: true, phaseId: true },
    });
    if (!soldier) throw new NotFoundException("Soldier not found");
    if (soldier.phaseId) await this.phasesService.ensurePhaseActive(soldier.phaseId);

    const course = await this.repo.findCourseById(dto.courseId);
    if (!course) throw new NotFoundException("Course not found");

    const existing = await this.repo.findBySoldierAndCourse(dto.soldierId, dto.courseId);
    if (existing) throw new ConflictException("Soldier is already enrolled in this course");

    return this.toDto(
      await this.repo.create({
        data: { soldierId: dto.soldierId, courseId: dto.courseId },
        include: {
          soldier: { select: { id: true, name: true, militaryNumber: true } },
          course: { select: { id: true, name: true } },
        },
      }),
    );
  }

  async updateStatus(id: number, dto: UpdateEnrollmentStatusDto) {
    const enrollment = await this.getOrThrow(id);
    if (enrollment.soldierId) {
      const soldier = await this.prisma.soldier.findUnique({
        where: { id: enrollment.soldierId },
        select: { phaseId: true },
      });
      if (soldier?.phaseId) await this.phasesService.ensurePhaseActive(soldier.phaseId);
    }
    if (!dto.status) throw new BadRequestException("status is required");
    return this.toDto(
      await this.repo.update({
        where: { id },
        data: { status: dto.status },
        include: {
          soldier: { select: { id: true, name: true, militaryNumber: true } },
          course: { select: { id: true, name: true } },
        },
      }),
    );
  }

  async updateLevels(id: number, dto: UpdateEnrollmentLevelsDto) {
    const enrollment = await this.getOrThrow(id);
    if (enrollment.soldierId) {
      const soldier = await this.prisma.soldier.findUnique({
        where: { id: enrollment.soldierId },
        select: { phaseId: true },
      });
      if (soldier?.phaseId) await this.phasesService.ensurePhaseActive(soldier.phaseId);
    }
    const data: LiteracyEnrollmentUpdateInput = {};
    if (dto.readingLevel) data.readingLevel = dto.readingLevel as never;
    if (dto.writingLevel) data.writingLevel = dto.writingLevel as never;
    if (dto.readingWritingLevel) data.readingWritingLevel = dto.readingWritingLevel as never;
    return this.toDto(
      await this.repo.update({
        where: { id },
        data,
        include: {
          soldier: { select: { id: true, name: true, militaryNumber: true } },
          course: { select: { id: true, name: true } },
        },
      }),
    );
  }

  async remove(id: number): Promise<SuccessResponse> {
    const enrollment = await this.getOrThrow(id);
    if (enrollment.soldierId) {
      const soldier = await this.prisma.soldier.findUnique({
        where: { id: enrollment.soldierId },
        select: { phaseId: true },
      });
      if (soldier?.phaseId) await this.phasesService.ensurePhaseActive(soldier.phaseId);
    }
    await this.repo.delete({ where: { id } });
    return { success: true };
  }
}
