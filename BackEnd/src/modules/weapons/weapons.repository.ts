import { Injectable } from "@nestjs/common";
import { PrismaService } from "@/common/db/prisma.service.js";
import { BaseRepository } from "@/common/repositories/base.repository.js";
import { Weapon } from "@/generated/prisma/client.js";

@Injectable()
export class WeaponsRepository extends BaseRepository<Weapon> {
  constructor(prisma: PrismaService) {
    super(prisma, "weapon");
  }
}
