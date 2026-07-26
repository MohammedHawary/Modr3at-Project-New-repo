import { Injectable, BadRequestException } from "@nestjs/common";
import { PrismaClient } from "@/generated/prisma/client.js";
import { paginate, PaginateParams, PaginatedResult } from "@/common/utils/pagination.js";

type WhereArgs = {
  where: Record<string, unknown>;
};

type DataArgs = {
  data: Record<string, unknown>;
};

type UpdateArgs = WhereArgs & DataArgs;

type Delegate = {
  findUnique: (args: Record<string, unknown>) => Promise<unknown>;
  findFirst: (args: Record<string, unknown>) => Promise<unknown>;
  findMany: (args?: Record<string, unknown>) => Promise<unknown[]>;
  create: (args: Record<string, unknown>) => Promise<unknown>;
  update: (args: Record<string, unknown>) => Promise<unknown>;
  delete: (args: Record<string, unknown>) => Promise<unknown>;
  count: (args?: Record<string, unknown>) => Promise<number>;
};

@Injectable()
export class BaseRepository<T = unknown> {
  constructor(
    protected readonly prisma: PrismaClient,
    protected readonly modelName: string,
  ) {}

  private get delegate(): Delegate {
    return this.prisma[this.modelName as keyof PrismaClient] as unknown as Delegate;
  }

  private hasWhere(args: Record<string, unknown>): args is WhereArgs {
    return "where" in args;
  }

  private hasData(args: Record<string, unknown>): args is DataArgs {
    return "data" in args;
  }

  async findUnique<TResult = T>(args: Record<string, unknown>): Promise<TResult | null> {
    const query = this.hasWhere(args) ? args : { where: args };
    return this.delegate.findUnique(query) as Promise<TResult | null>;
  }

  async findFirst<TResult = T>(args: Record<string, unknown>): Promise<TResult | null> {
    const query = this.hasWhere(args) ? args : { where: args };
    return this.delegate.findFirst(query) as Promise<TResult | null>;
  }

  async findMany<TResult = T>(args?: Record<string, unknown>): Promise<TResult[]> {
    return this.delegate.findMany(args) as Promise<TResult[]>;
  }

  async paginate<TResult = T>(
    args: Record<string, unknown> | undefined,
    params: PaginateParams,
  ): Promise<PaginatedResult<TResult>> {
    const paginationQuery = {
      ...args,
      skip: (params.page - 1) * params.limit,
      take: params.limit,
    };

    const countArgs =
      args && this.hasWhere(args) ? { where: args.where as Record<string, unknown> } : undefined;

    return paginate(
      this.delegate.findMany(paginationQuery) as Promise<TResult[]>,
      countArgs ? this.delegate.count(countArgs) : this.delegate.count(),
      params,
    );
  }

  async create<TResult = T>(args: Record<string, unknown>): Promise<TResult> {
    const query = this.hasData(args) ? args : { data: args };
    try {
      return (await this.delegate.create(query)) as TResult;
    } catch (err: any) {
      if (err.code === "P2003") {
        // Prisma Foreign key constraint failed
        throw new BadRequestException("Related record not found for a relation field.");
      }
      throw err;
    }
  }

  async update<TResult = T>(
    argsOrWhere: Record<string, unknown>,
    data?: Record<string, unknown>,
  ): Promise<TResult> {
    const query: UpdateArgs =
      data !== undefined ? { where: argsOrWhere, data } : (argsOrWhere as UpdateArgs);
    try {
      return (await this.delegate.update(query)) as TResult;
    } catch (err: any) {
      if (err.code === "P2003") {
        throw new BadRequestException("Related record not found for a relation field.");
      }
      throw err;
    }
  }

  async delete<TResult = T>(args: Record<string, unknown>): Promise<TResult> {
    const query = this.hasWhere(args) ? args : { where: args };
    return this.delegate.delete(query) as Promise<TResult>;
  }

  async count(args?: Record<string, unknown>): Promise<number> {
    if (!args) {
      return this.delegate.count();
    }

    const query = this.hasWhere(args) ? args : { where: args };
    return this.delegate.count(query);
  }
}
