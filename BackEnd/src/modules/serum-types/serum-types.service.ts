import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { CreateSerumTypeDto, UpdateSerumTypeDto } from "./dtos/serum-type.dto.js";
import { SerumTypeResponseDto } from "./dtos/serum-type-response.dto.js";
import { SerumTypesRepository } from "./serum-types.repository.js";
import type { SerumTypeWithRelations } from "./types/serum-types.types.js";
import type { SuccessResponse } from "@/common/types/api-response.types.js";

@Injectable()
export class SerumTypesService {
  constructor(private readonly serumTypesRepository: SerumTypesRepository) {}

  private toResponseDto(type: SerumTypeWithRelations): SerumTypeResponseDto {
    return {
      id: type.id,
      name: type.name,
      sortOrder: type.sortOrder,
      createdAt: type.createdAt,
    };
  }

  private async getTypeOrThrow(id: number) {
    const type = await this.serumTypesRepository.findUnique({ where: { id } });
    if (!type) {
      throw new NotFoundException("Serum type not found");
    }
    return type;
  }

  async findAll(): Promise<SerumTypeResponseDto[]> {
    const types = await this.serumTypesRepository.findMany({
      orderBy: { sortOrder: "asc" },
    });
    return types.map((type) => this.toResponseDto(type));
  }

  async findOne(id: number): Promise<SerumTypeResponseDto> {
    const type = await this.getTypeOrThrow(id);
    return this.toResponseDto(type);
  }

  async create(dto: CreateSerumTypeDto): Promise<SerumTypeResponseDto> {
    if (!dto.name) {
      throw new BadRequestException("name is required");
    }

    const type = await this.serumTypesRepository.create({
      data: {
        name: dto.name,
        sortOrder: dto.sortOrder ?? 0,
      },
    });

    return this.toResponseDto(type);
  }

  async update(id: number, dto: UpdateSerumTypeDto): Promise<SerumTypeResponseDto> {
    await this.getTypeOrThrow(id);

    const updateData: Record<string, unknown> = {};
    if (dto.name !== undefined) updateData.name = dto.name;
    if (dto.sortOrder !== undefined) updateData.sortOrder = dto.sortOrder;

    const type = await this.serumTypesRepository.update({
      where: { id },
      data: updateData,
    });

    return this.toResponseDto(type);
  }

  async remove(id: number): Promise<SuccessResponse> {
    await this.getTypeOrThrow(id);
    await this.serumTypesRepository.delete({ where: { id } });
    return { success: true };
  }
}
