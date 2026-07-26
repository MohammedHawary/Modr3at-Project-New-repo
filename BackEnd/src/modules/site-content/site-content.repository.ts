import { Injectable } from "@nestjs/common";
import { PrismaService } from "@/common/db/prisma.service.js";
import { BaseRepository } from "@/common/repositories/base.repository.js";
import { Prisma, SiteContent } from "@/generated/prisma/client.js";

@Injectable()
export class SiteContentRepository extends BaseRepository<SiteContent> {
  constructor(prisma: PrismaService) {
    super(prisma, "siteContent");
  }

  async upsert(content: Record<string, unknown>) {
    return this.prisma.siteContent.upsert({
      where: { id: 1 },
      update: { content: content as Prisma.InputJsonValue },
      create: { id: 1, content: content as Prisma.InputJsonValue },
    });
  }
}
