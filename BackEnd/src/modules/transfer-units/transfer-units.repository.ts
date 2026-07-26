import { Injectable } from "@nestjs/common";
import { PrismaService } from "@/common/db/prisma.service.js";
import { BaseRepository } from "@/common/repositories/base.repository.js";
import { TransferUnit } from "@/generated/prisma/client.js";

@Injectable()
export class TransferUnitsRepository extends BaseRepository<TransferUnit> {
  constructor(prisma: PrismaService) {
    super(prisma, "transferUnit");
  }

  async createMany(names: string[]): Promise<TransferUnit[]> {
    const data = names.map((name) => ({ name }));
    return this.prisma.transferUnit.createManyAndReturn({
      data,
      skipDuplicates: true,
    }) as Promise<TransferUnit[]>;
  }
}
