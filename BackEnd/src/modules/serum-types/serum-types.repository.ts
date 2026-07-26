import { Injectable } from "@nestjs/common";
import { PrismaService } from "@/common/db/prisma.service.js";
import { BaseRepository } from "@/common/repositories/base.repository.js";
import type { SerumTypeWithRelations } from "./types/serum-types.types.js";

@Injectable()
export class SerumTypesRepository extends BaseRepository<SerumTypeWithRelations> {
  constructor(prisma: PrismaService) {
    super(prisma, "serumType");
  }
}
