import { Injectable } from "@nestjs/common";
import { PrismaService } from "@/common/db/prisma.service.js";
import { BaseRepository } from "@/common/repositories/base.repository.js";
import { Prisma, SiteImages } from "@/generated/prisma/client.js";

@Injectable()
export class SiteImagesRepository extends BaseRepository<SiteImages> {
  constructor(prisma: PrismaService) {
    super(prisma, "siteImages");
  }

  async upsert(images: Record<string, unknown>) {
    return this.prisma.siteImages.upsert({
      where: { id: 1 },
      update: { images: images as Prisma.InputJsonValue },
      create: { id: 1, images: images as Prisma.InputJsonValue },
    });
  }
}
