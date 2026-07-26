import { Injectable } from "@nestjs/common";
import { PrismaService } from "@/common/db/prisma.service.js";
import { BaseRepository } from "@/common/repositories/base.repository.js";
import { LiteracyProgress } from "@/generated/prisma/client.js";

@Injectable()
export class LiteracyProgressRepository extends BaseRepository<LiteracyProgress> {
  constructor(prisma: PrismaService) {
    super(prisma, "literacyProgress");
  }

  async findByEnrollmentId(enrollmentId: number) {
    return this.prisma.literacyProgress.findMany({
      where: { enrollmentId },
      orderBy: { date: "desc" },
    });
  }
}
