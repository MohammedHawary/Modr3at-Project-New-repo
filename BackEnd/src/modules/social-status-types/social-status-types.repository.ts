import { Injectable } from "@nestjs/common";
import { PrismaService } from "@/common/db/prisma.service.js";
import { Prisma } from "@/generated/prisma/client.js";
import type { PaginatedResult } from "@/common/utils/pagination.js";

export type SocialStatusTypeWithRelations = Prisma.SocialStatusTypeGetPayload<{
  include: { records: true };
}>;

@Injectable()
export class SocialStatusTypesRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findUnique(args: Prisma.SocialStatusTypeFindUniqueArgs) {
    return this.prisma.socialStatusType.findUnique(
      args,
    ) as Promise<SocialStatusTypeWithRelations | null>;
  }

  async findMany(args: Prisma.SocialStatusTypeFindManyArgs) {
    return this.prisma.socialStatusType.findMany(args) as Promise<SocialStatusTypeWithRelations[]>;
  }

  async create(args: Prisma.SocialStatusTypeCreateArgs) {
    return this.prisma.socialStatusType.create(args);
  }

  async update(args: Prisma.SocialStatusTypeUpdateArgs) {
    return this.prisma.socialStatusType.update(args);
  }

  async delete(args: Prisma.SocialStatusTypeDeleteArgs) {
    return this.prisma.socialStatusType.delete(args);
  }

  async paginate(
    args: Prisma.SocialStatusTypeFindManyArgs,
    options: { page: number; limit: number },
  ): Promise<PaginatedResult<SocialStatusTypeWithRelations>> {
    const { page, limit } = options;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.socialStatusType.findMany({
        ...args,
        skip,
        take: limit,
      }),
      this.prisma.socialStatusType.count({ where: args.where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      data: data as SocialStatusTypeWithRelations[],
      meta: {
        total,
        page,
        limit,
        totalPages,
        hasPreviousPage: page > 1,
        hasNextPage: page < totalPages,
      },
    };
  }

  async findByName(name: string) {
    return this.prisma.socialStatusType.findUnique({ where: { name } });
  }
}
