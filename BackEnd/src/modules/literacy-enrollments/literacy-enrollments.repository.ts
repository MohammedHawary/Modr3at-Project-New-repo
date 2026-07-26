import { Injectable } from "@nestjs/common";
import { PrismaService } from "@/common/db/prisma.service.js";
import { BaseRepository } from "@/common/repositories/base.repository.js";
import type {
  LiteracyEnrollmentCourseIdLookup,
  LiteracyEnrollmentSoldierIdLookup,
  LiteracyEnrollmentWithRelations,
} from "./types/literacy-enrollments.types.js";

@Injectable()
export class LiteracyEnrollmentsRepository extends BaseRepository<LiteracyEnrollmentWithRelations> {
  constructor(prisma: PrismaService) {
    super(prisma, "literacyEnrollment");
  }

  async findBySoldierId(soldierId: number) {
    return this.prisma.literacyEnrollment.findMany({ where: { soldierId } });
  }

  async findByCourseId(courseId: number) {
    return this.prisma.literacyEnrollment.findMany({ where: { courseId } });
  }

  async findByIdWithRelations(id: number): Promise<LiteracyEnrollmentWithRelations | null> {
    return this.prisma.literacyEnrollment.findUnique({
      where: { id },
      include: {
        soldier: { select: { id: true, name: true, militaryNumber: true } },
        course: { select: { id: true, name: true } },
      },
    });
  }

  async findBySoldierAndCourse(
    soldierId: number,
    courseId: number,
  ): Promise<LiteracyEnrollmentWithRelations | null> {
    return this.prisma.literacyEnrollment.findFirst({
      where: { soldierId, courseId },
    });
  }

  async findSoldierById(soldierId: number): Promise<LiteracyEnrollmentSoldierIdLookup | null> {
    return this.prisma.soldier.findUnique({
      where: { id: soldierId },
      select: { id: true },
    });
  }

  async findCourseById(courseId: number): Promise<LiteracyEnrollmentCourseIdLookup | null> {
    return this.prisma.literacyCourse.findUnique({
      where: { id: courseId },
      select: { id: true },
    });
  }
}
