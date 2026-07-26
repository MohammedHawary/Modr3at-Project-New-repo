import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { Prisma } from "@/generated/prisma/client.js";
import { PaginatedResult } from "@/common/utils/pagination.js";
import { CreatePunishmentTypeDto, UpdatePunishmentTypeDto } from "./dtos/punishment-type.dto.js";
import { PunishmentTypeResponseDto } from "./dtos/punishment-type-response.dto.js";
import { PunishmentTypesRepository } from "./punishment-types.repository.js";
import type { PunishmentTypeWithRelations } from "./types/punishment-types.types.js";
import type { SuccessResponse } from "@/common/types/api-response.types.js";

@Injectable()
export class PunishmentTypesService {
  constructor(
    private readonly punishmentTypesRepository: PunishmentTypesRepository,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  private toResponseDto(type: PunishmentTypeWithRelations): PunishmentTypeResponseDto {
    return { id: type.id, name: type.name, sortOrder: type.sortOrder, createdAt: type.createdAt };
  }

  private async getTypeOrThrow(id: number) {
    const type = await this.punishmentTypesRepository.findUnique({ where: { id } });
    if (!type) throw new NotFoundException("Punishment type not found");
    return type;
  }

  async findAll(
    page = 1,
    limit = 25,
    search?: string,
  ): Promise<PaginatedResult<PunishmentTypeResponseDto>> {
    const where: Prisma.PunishmentTypeWhereInput = search
      ? { name: { contains: search, mode: "insensitive" } }
      : {};

    const result = await this.punishmentTypesRepository.paginate(
      {
        where: Object.keys(where).length > 0 ? where : undefined,
        orderBy: { sortOrder: "asc" },
      },
      { page, limit },
    );

    return {
      ...result,
      data: result.data.map((type) => this.toResponseDto(type)),
    };
  }

  async findOne(id: number): Promise<PunishmentTypeResponseDto> {
    const type = await this.getTypeOrThrow(id);
    return this.toResponseDto(type);
  }

  async create(dto: CreatePunishmentTypeDto): Promise<PunishmentTypeResponseDto> {
    if (!dto.name) throw new BadRequestException("name is required");
    const existing = await this.punishmentTypesRepository.findByName(dto.name);
    if (existing) throw new ConflictException("Punishment type name already exists");
    const type = await this.punishmentTypesRepository.create({
      data: { name: dto.name, sortOrder: dto.sortOrder ?? 0 },
    });
    return this.toResponseDto(type);
  }

  async update(id: number, dto: UpdatePunishmentTypeDto): Promise<PunishmentTypeResponseDto> {
    await this.getTypeOrThrow(id);
    const updateData: Record<string, unknown> = {};
    if (dto.name !== undefined) updateData.name = dto.name;
    if (dto.sortOrder !== undefined) updateData.sortOrder = dto.sortOrder;
    const type = await this.punishmentTypesRepository.update({ where: { id }, data: updateData });
    return this.toResponseDto(type);
  }

  async remove(id: number): Promise<SuccessResponse> {
    await this.getTypeOrThrow(id);
    await this.punishmentTypesRepository.delete({ where: { id } });
    return { success: true };
  }
}
