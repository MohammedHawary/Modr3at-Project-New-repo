import { Injectable } from "@nestjs/common";
import { PrismaService } from "@/common/db/prisma.service.js";
import { BaseRepository } from "@/common/repositories/base.repository.js";
import { UserThemePreference } from "@/generated/prisma/client.js";

@Injectable()
export class UserThemePreferenceRepository extends BaseRepository<UserThemePreference> {
  constructor(prisma: PrismaService) {
    super(prisma, "userThemePreference");
  }

  async upsert(
    userId: number,
    data: {
      colors?: Record<string, unknown>;
      designTokens?: Record<string, unknown>;
    },
  ): Promise<UserThemePreference> {
    return this.prisma.userThemePreference.upsert({
      where: { userId },
      update: {
        ...(data.colors !== undefined && { colors: JSON.parse(JSON.stringify(data.colors)) }),
        ...(data.designTokens !== undefined && {
          designTokens: JSON.parse(JSON.stringify(data.designTokens)),
        }),
      },
      create: {
        userId,
        ...(data.colors !== undefined && { colors: JSON.parse(JSON.stringify(data.colors)) }),
        ...(data.designTokens !== undefined && {
          designTokens: JSON.parse(JSON.stringify(data.designTokens)),
        }),
      },
    });
  }
}
