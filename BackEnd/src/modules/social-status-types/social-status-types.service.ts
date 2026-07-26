import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { Prisma } from "@/generated/prisma/client.js";
import { PaginatedResult } from "@/common/utils/pagination.js";
import {
  CreateSocialStatusTypeDto,
  UpdateSocialStatusTypeDto,
} from "./dtos/social-status-type.dto.js";
import { SocialStatusTypeResponseDto } from "./dtos/social-status-type-response.dto.js";
import {
  SocialStatusTypesRepository,
  type SocialStatusTypeWithRelations,
} from "./social-status-types.repository.js";
import type { SuccessResponse } from "@/common/types/api-response.types.js";

@Injectable()
export class SocialStatusTypesService {
  constructor(
    private readonly repository: SocialStatusTypesRepository,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  private toResponseDto(type: SocialStatusTypeWithRelations): SocialStatusTypeResponseDto {
    return {
      id: type.id,
      name: type.name,
      description: type.description ?? null,
      isCritical: type.isCritical,
      sortOrder: type.sortOrder,
      createdAt: type.createdAt,
      updatedAt: type.updatedAt,
    };
  }

  private async getTypeOrThrow(id: number) {
    const type = await this.repository.findUnique({ where: { id } });
    if (!type) throw new NotFoundException("Social status type not found");
    return type;
  }

  async findAll(
    page = 1,
    limit = 25,
    search?: string,
  ): Promise<PaginatedResult<SocialStatusTypeResponseDto>> {
    const where: Prisma.SocialStatusTypeWhereInput = search
      ? { name: { contains: search, mode: "insensitive" } }
      : {};

    const result = await this.repository.paginate(
      {
        where: Object.keys(where).length > 0 ? where : undefined,
        orderBy: { sortOrder: "asc" },
      },
      { page, limit },
    );

    return {
      data: result.data.map((type) => this.toResponseDto(type)),
      meta: result.meta,
    };
  }

  async findOne(id: number): Promise<SocialStatusTypeResponseDto> {
    const type = await this.getTypeOrThrow(id);
    return this.toResponseDto(type);
  }

  async create(dto: CreateSocialStatusTypeDto): Promise<SocialStatusTypeResponseDto> {
    if (!dto.name) throw new BadRequestException("name is required");
    const existing = await this.repository.findByName(dto.name);
    if (existing) throw new ConflictException("Social status type name already exists");
    const type = await this.repository.create({
      data: {
        name: dto.name,
        description: dto.description,
        isCritical: dto.isCritical ?? false,
        sortOrder: dto.sortOrder ?? 0,
      },
    });
    return this.toResponseDto(type as SocialStatusTypeWithRelations);
  }

  async update(id: number, dto: UpdateSocialStatusTypeDto): Promise<SocialStatusTypeResponseDto> {
    await this.getTypeOrThrow(id);
    const updateData: Prisma.SocialStatusTypeUpdateInput = {};
    if (dto.name !== undefined) updateData.name = dto.name;
    if (dto.description !== undefined) updateData.description = dto.description;
    if (dto.isCritical !== undefined) updateData.isCritical = dto.isCritical;
    if (dto.sortOrder !== undefined) updateData.sortOrder = dto.sortOrder;
    const type = await this.repository.update({ where: { id }, data: updateData });
    return this.toResponseDto(type as SocialStatusTypeWithRelations);
  }

  async remove(id: number): Promise<SuccessResponse> {
    await this.getTypeOrThrow(id);
    await this.repository.delete({ where: { id } });
    return { success: true };
  }
}
