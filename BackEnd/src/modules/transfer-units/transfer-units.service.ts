import { Injectable, NotFoundException } from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { Prisma } from "@/generated/prisma/client.js";
import { PaginatedResult } from "@/common/utils/pagination.js";
import { TransferUnitsRepository } from "./transfer-units.repository.js";
import {
  CreateTransferUnitDto,
  UpdateTransferUnitDto,
  BulkCreateTransferUnitDto,
} from "./dtos/transfer-unit.dto.js";
import { TransferUnitResponseDto } from "./dtos/transfer-unit-response.dto.js";

@Injectable()
export class TransferUnitsService {
  constructor(
    private readonly repository: TransferUnitsRepository,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async create(dto: CreateTransferUnitDto): Promise<TransferUnitResponseDto> {
    const result = await this.repository.create({ name: dto.name });
    this.eventEmitter.emit("data.changed", {
      entity: "TransferUnit",
      entityId: result.id,
      action: "CREATE",
    });
    return result;
  }

  async bulkCreate(
    dto: BulkCreateTransferUnitDto,
  ): Promise<TransferUnitResponseDto[]> {
    const results = await this.repository.createMany(dto.names);
    for (const result of results) {
      this.eventEmitter.emit("data.changed", {
        entity: "TransferUnit",
        entityId: result.id,
        action: "CREATE",
      });
    }
    return results as TransferUnitResponseDto[];
  }

  async findAll(
    page = 1,
    limit = 25,
    search?: string,
  ): Promise<
    PaginatedResult<TransferUnitResponseDto> | TransferUnitResponseDto[]
  > {
    if (search?.trim()) {
      return this.findAllNoPagination(search);
    }

    const where: Prisma.TransferUnitWhereInput = search
      ? { name: { contains: search, mode: "insensitive" } }
      : {};

    const result = await this.repository.paginate(
      {
        where: Object.keys(where).length > 0 ? where : undefined,
        orderBy: { name: "asc" },
      },
      { page, limit },
    );

    return result;
  }

  async findAllNoPagination(
    search?: string,
  ): Promise<TransferUnitResponseDto[]> {
    const where: Prisma.TransferUnitWhereInput = search
      ? { name: { contains: search, mode: "insensitive" } }
      : {};

    return this.repository.findMany({
      where: Object.keys(where).length > 0 ? where : undefined,
      orderBy: { name: "asc" },
    }) as Promise<TransferUnitResponseDto[]>;
  }

  async findOne(id: number): Promise<TransferUnitResponseDto> {
    const result = await this.repository.findUnique({ where: { id } });
    if (!result) {
      throw new NotFoundException(`Transfer unit with ID ${id} not found`);
    }
    return result as TransferUnitResponseDto;
  }

  async update(
    id: number,
    dto: UpdateTransferUnitDto,
  ): Promise<TransferUnitResponseDto> {
    await this.findOne(id);
    return this.repository.update({ where: { id } }, { name: dto.name });
  }

  async delete(id: number): Promise<void> {
    await this.findOne(id);
    await this.repository.delete({ where: { id } });
  }
}
