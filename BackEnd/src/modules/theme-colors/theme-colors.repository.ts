import { Injectable } from "@nestjs/common";
import { PrismaService } from "@/common/db/prisma.service.js";
import { BaseRepository } from "@/common/repositories/base.repository.js";
import { Prisma, ThemeColor } from "@/generated/prisma/client.js";

@Injectable()
export class ThemeColorsRepository extends BaseRepository<ThemeColor> {
  constructor(prisma: PrismaService) {
    super(prisma, "themeColor");
  }

  async upsertRecord(data: Record<string, unknown>) {
    return this.prisma.themeColor.upsert({
      where: { id: 1 },
      update: { colors: data as Prisma.InputJsonValue },
      create: { id: 1, colors: data as Prisma.InputJsonValue },
    });
  }
}
