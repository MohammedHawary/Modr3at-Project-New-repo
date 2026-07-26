import { Injectable } from "@nestjs/common";
import { PrismaService } from "@/common/db/prisma.service.js";
import { BaseRepository } from "@/common/repositories/base.repository.js";
import { UserRecord } from "@/modules/users/types/user.types.js";

@Injectable()
export class UsersRepository extends BaseRepository<UserRecord> {
  constructor(prisma: PrismaService) {
    super(prisma, "user");
  }
}
