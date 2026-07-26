import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { PrismaService } from "@/common/db/prisma.service.js";
import { PaginatedResult } from "@/common/utils/pagination.js";
import { UpdateSubUnitDto } from "@/modules/sub-units/dtos/update-sub-unit.dto.js";
import { SubUnitResponseDto } from "@/modules/sub-units/dtos/sub-unit-response.dto.js";
import { SubUnitsRepository } from "@/modules/sub-units/sub-units.repository.js";
import { CreateSubUnitDto } from "./dtos/create-sub-unit.dto.js";

@Injectable()
export class SubUnitsService {
  constructor(
    private readonly subUnitsRepository: SubUnitsRepository,
    private readonly prisma: PrismaService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  private toResponseDto(subUnit: {
    id: number;
    unitId: number;
    name: string;
    type: SubUnitResponseDto["type"];
    commander: string | null;
    description: string | null;
    createdAt: Date;
  }): SubUnitResponseDto {
    return {
      id: subUnit.id,
      unitId: subUnit.unitId,
      name: subUnit.name,
      type: subUnit.type,
      commander: subUnit.commander,
      description: subUnit.description,
      createdAt: subUnit.createdAt,
    };
  }

  async findAll(
    page: number = 1,
    limit: number = 10,
    unitId?: number,
  ): Promise<PaginatedResult<SubUnitResponseDto>> {
    const skip = (page - 1) * limit;

    const where = unitId ? { unitId } : {};

    const [subUnits, total] = await Promise.all([
      this.prisma.subUnit.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ unitId: "asc" }, { name: "asc" }],
        include: { unit: { select: { id: true, name: true } } },
      }),
      this.prisma.subUnit.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      data: subUnits.map((subUnit) => ({
        ...this.toResponseDto(subUnit),
        unit: subUnit.unit,
      })),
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

  async findOne(id: number): Promise<SubUnitResponseDto> {
    const subUnit = await this.prisma.subUnit.findUnique({
      where: { id },
      include: { unit: { select: { id: true, name: true } } },
    });

    if (!subUnit) {
      throw new NotFoundException("Sub-unit not found");
    }

    return {
      ...this.toResponseDto(subUnit),
      unit: subUnit.unit,
    };
  }

  async create(dto: CreateSubUnitDto): Promise<SubUnitResponseDto> {
    const existing = await this.prisma.subUnit.findFirst({
      where: { unitId: dto.unitId, name: dto.name },
    });

    if (existing) {
      throw new ConflictException("Sub-unit with this name already exists in the unit");
    }

    const subUnit = await this.prisma.subUnit.create({
      data: {
        unitId: dto.unitId,
        name: dto.name,
        type: dto.type ?? "PLATOON",
        commander: dto.commander,
        description: dto.description,
      },
      include: { unit: { select: { id: true, name: true } } },
    });

    this.eventEmitter.emit("data.changed", {
      entity: "SubUnit",
      entityId: subUnit.id,
      action: "CREATE",
    });

    return {
      ...this.toResponseDto(subUnit),
      unit: subUnit.unit,
    };
  }

  private async getSubUnitOrThrow(id: number) {
    const subUnit = await this.subUnitsRepository.findUnique({
      where: { id },
    });

    if (!subUnit) {
      throw new NotFoundException("Sub-unit not found");
    }

    return subUnit;
  }

  async update(id: number, dto: UpdateSubUnitDto): Promise<SubUnitResponseDto> {
    const currentSubUnit = await this.getSubUnitOrThrow(id);

    if (dto.name) {
      const existing = await this.subUnitsRepository.findFirstByNameInUnit(
        dto.name,
        currentSubUnit.unitId,
        id,
      );

      if (existing) {
        throw new ConflictException("Sub-unit with this name already exists in the unit");
      }
    }

    const subUnit = await this.subUnitsRepository.update({
      where: { id },
      data: dto,
    });

    this.eventEmitter.emit("data.changed", {
      entity: "SubUnit",
      entityId: id,
      action: "UPDATE",
    });

    return this.toResponseDto(subUnit);
  }

  async remove(id: number): Promise<SubUnitResponseDto> {
    const subUnit = await this.getSubUnitOrThrow(id);

    const relations = await this.subUnitsRepository.countRelations(id);

    if (
      relations.soldiers > 0 ||
      relations.barracks > 0 ||
      relations.bathrooms > 0 ||
      relations.brokenItems > 0
    ) {
      throw new ConflictException("Cannot delete a sub-unit that still has related records");
    }

    await this.subUnitsRepository.delete({
      where: { id },
    });

    this.eventEmitter.emit("data.changed", {
      entity: "SubUnit",
      entityId: id,
      action: "DELETE",
    });

    return this.toResponseDto(subUnit);
  }
}
