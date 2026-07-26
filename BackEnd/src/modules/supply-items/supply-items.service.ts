import { Injectable, NotFoundException } from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { SupplyItemsRepository } from "./supply-items.repository.js";
import { CreateSupplyItemDto, UpdateSupplyItemDto } from "./dtos/supply-item.dto.js";
import { SupplyItemResponseDto } from "./dtos/supply-item-response.dto.js";

@Injectable()
export class SupplyItemsService {
  constructor(
    private readonly repository: SupplyItemsRepository,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async create(dto: CreateSupplyItemDto): Promise<SupplyItemResponseDto> {
    const data = {
      name: dto.name,
      sortOrder: dto.sortOrder || 0,
    };
    const result = await this.repository.create(data);
    this.eventEmitter.emit("data.changed", {
      entity: "SupplyItem",
      entityId: result.id,
      action: "CREATE",
    });
    return result;
  }

  async findAll(): Promise<SupplyItemResponseDto[]> {
    return this.repository.findMany({
      orderBy: { sortOrder: "asc" },
    });
  }

  async findOne(id: number): Promise<SupplyItemResponseDto> {
    const result = await this.repository.findUnique({ where: { id } });
    if (!result) {
      throw new NotFoundException(`Supply item with ID ${id} not found`);
    }
    return result as SupplyItemResponseDto;
  }

  async update(id: number, dto: UpdateSupplyItemDto): Promise<SupplyItemResponseDto> {
    await this.findOne(id);
    const data: Record<string, unknown> = {};
    if (dto.name) data.name = dto.name;
    if (dto.sortOrder !== undefined) data.sortOrder = dto.sortOrder;
    return this.repository.update({ where: { id } }, data);
  }

  async delete(id: number): Promise<void> {
    await this.findOne(id);
    await this.repository.delete({ where: { id } });
  }
}
