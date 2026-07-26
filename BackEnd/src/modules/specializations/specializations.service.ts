import { Injectable, NotFoundException } from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { Prisma } from "@/generated/prisma/client.js";
import { PaginatedResult } from "@/common/utils/pagination.js";
import { SpecializationsRepository } from "./specializations.repository.js";
import {
  CreateSpecializationDto,
  UpdateSpecializationDto,
} from "./dtos/specialization.dto.js";
import { SpecializationResponseDto } from "./dtos/specialization-response.dto.js";

@Injectable()
export class SpecializationsService {
  constructor(
    private readonly repository: SpecializationsRepository,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async create(
    dto: CreateSpecializationDto,
  ): Promise<SpecializationResponseDto> {
    const result = await this.repository.create({ name: dto.name });
    this.eventEmitter.emit("data.changed", {
      entity: "Specialization",
      entityId: result.id,
      action: "CREATE",
    });
    return result;
  }

  async findAll(
    page = 1,
    limit = 25,
    search?: string,
  ): Promise<
    PaginatedResult<SpecializationResponseDto> | SpecializationResponseDto[]
  > {
    if (search?.trim()) {
      return this.findAllNoPagination(search);
    }

    const where: Prisma.SpecializationWhereInput = search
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
  ): Promise<SpecializationResponseDto[]> {
    const where: Prisma.SpecializationWhereInput = search
      ? { name: { contains: search, mode: "insensitive" } }
      : {};

    return this.repository.findMany({
      where: Object.keys(where).length > 0 ? where : undefined,
      orderBy: { name: "asc" },
    }) as Promise<SpecializationResponseDto[]>;
  }

  async findOne(id: number): Promise<SpecializationResponseDto> {
    const result = await this.repository.findUnique({ where: { id } });
    if (!result) {
      throw new NotFoundException(`Specialization with ID ${id} not found`);
    }
    return result as SpecializationResponseDto;
  }

  async update(
    id: number,
    dto: UpdateSpecializationDto,
  ): Promise<SpecializationResponseDto> {
    await this.findOne(id);
    return this.repository.update({ where: { id } }, { name: dto.name });
  }

  async delete(id: number): Promise<void> {
    await this.findOne(id);
    await this.repository.delete({ where: { id } });
  }
}
