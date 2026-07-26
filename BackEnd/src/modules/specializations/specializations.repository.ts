import { Injectable } from "@nestjs/common";
import { PrismaService } from "@/common/db/prisma.service.js";
import { BaseRepository } from "@/common/repositories/base.repository.js";
import { Specialization } from "@/generated/prisma/client.js";

@Injectable()
export class SpecializationsRepository extends BaseRepository<Specialization> {
  constructor(prisma: PrismaService) {
    super(prisma, "specialization");
  }
}
