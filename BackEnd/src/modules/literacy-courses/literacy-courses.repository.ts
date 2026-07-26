import { Injectable } from "@nestjs/common";
import { PrismaService } from "@/common/db/prisma.service.js";
import { BaseRepository } from "@/common/repositories/base.repository.js";
import type { LiteracyCourseWithRelations } from "./types/literacy-courses.types.js";

@Injectable()
export class LiteracyCoursesRepository extends BaseRepository<LiteracyCourseWithRelations> {
  constructor(prisma: PrismaService) {
    super(prisma, "literacyCourse");
  }

  async deleteCourse(id: number): Promise<void> {
    await this.prisma.literacyCourse.delete({ where: { id } });
  }
}
