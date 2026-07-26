import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { Prisma } from "@/generated/prisma/client.js";
import { PaginatedResult } from "@/common/utils/pagination.js";
import {
  CreateCustomBrokenItemDto,
  UpdateCustomBrokenItemDto,
} from "./dtos/custom-broken-item.dto.js";
import { CustomBrokenItemResponseDto } from "./dtos/custom-broken-item-response.dto.js";
import { CustomBrokenItemsRepository } from "./custom-broken-items.repository.js";
import type { CustomBrokenItemWithRelations } from "./types/custom-broken-items.types.js";
import type { SuccessResponse } from "@/common/types/api-response.types.js";

@Injectable()
export class CustomBrokenItemsService {
  constructor(
    private readonly customBrokenItemsRepository: CustomBrokenItemsRepository,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  private toResponseDto(item: CustomBrokenItemWithRelations): CustomBrokenItemResponseDto {
    return {
      id: item.id,
      subUnitId: item.subUnitId,
      name: item.name,
      total: item.total,
      broken: item.broken,
      createdAt: item.createdAt,
    };
  }

  private async getItemOrThrow(id: number) {
    const item = await this.customBrokenItemsRepository.findUnique({
      where: { id },
      include: { subUnit: true },
    });

    if (!item) {
      throw new NotFoundException("Custom broken item not found");
    }

    return item;
  }

  async findAll(
    page = 1,
    limit = 25,
    subUnitId?: number,
    search?: string,
  ): Promise<PaginatedResult<CustomBrokenItemResponseDto>> {
    const where: Prisma.CustomBrokenItemWhereInput = {};

    if (subUnitId) {
      where.subUnitId = subUnitId;
    }
    if (search) {
      where.name = { contains: search, mode: "insensitive" };
    }

    const result = await this.customBrokenItemsRepository.paginate(
      {
        where: Object.keys(where).length > 0 ? where : undefined,
        include: { subUnit: { select: { id: true, name: true } } },
        orderBy: { createdAt: "desc" },
      },
      { page, limit },
    );

    return {
      ...result,
      data: result.data.map((item) => this.toResponseDto(item)),
    };
  }

  async findOne(id: number): Promise<CustomBrokenItemResponseDto> {
    const item = await this.getItemOrThrow(id);
    return this.toResponseDto(item);
  }

  async create(dto: CreateCustomBrokenItemDto): Promise<CustomBrokenItemResponseDto> {
    if (!dto.subUnitId || !dto.name || dto.total === undefined) {
      throw new BadRequestException("subUnitId, name, and total are required");
    }

    const item = await this.customBrokenItemsRepository.create({
      data: {
        subUnitId: dto.subUnitId,
        name: dto.name,
        total: dto.total ?? 0,
        broken: dto.broken ?? 0,
      },
      include: { subUnit: { select: { id: true, name: true } } },
    });

    return this.toResponseDto(item);
  }

  async update(id: number, dto: UpdateCustomBrokenItemDto): Promise<CustomBrokenItemResponseDto> {
    await this.getItemOrThrow(id);

    const updateData: Record<string, unknown> = {};
    if (dto.name !== undefined) updateData.name = dto.name;
    if (dto.total !== undefined) updateData.total = dto.total;
    if (dto.broken !== undefined) updateData.broken = dto.broken;
    if (dto.subUnitId !== undefined) updateData.subUnitId = dto.subUnitId;

    const item = await this.customBrokenItemsRepository.update({
      where: { id },
      data: updateData,
      include: { subUnit: { select: { id: true, name: true } } },
    });

    return this.toResponseDto(item);
  }

  async remove(id: number): Promise<SuccessResponse> {
    await this.getItemOrThrow(id);
    await this.customBrokenItemsRepository.delete({ where: { id } });
    return { success: true };
  }
}
