import { Injectable } from "@nestjs/common";
import { PrismaService } from "@/common/db/prisma.service.js";
import { BaseRepository } from "@/common/repositories/base.repository.js";
import { SupplyItem } from "@/generated/prisma/client.js";

@Injectable()
export class SupplyItemsRepository extends BaseRepository<SupplyItem> {
  constructor(prisma: PrismaService) {
    super(prisma, "supplyItem");
  }
}
