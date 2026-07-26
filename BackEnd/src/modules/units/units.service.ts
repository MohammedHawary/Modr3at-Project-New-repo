import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { Prisma } from "@/generated/prisma/client.js";
import { PaginatedResult } from "@/common/utils/pagination.js";
import { CreateUnitSubUnitDto } from "@/modules/units/dtos/create-sub-unit.dto.js";
import { CreateUnitDto } from "@/modules/units/dtos/create-unit.dto.js";
import {
  UnitResponseDto,
  UnitSubUnitResponseDto,
} from "@/modules/units/dtos/unit-response.dto.js";
import { UpdateUnitDto } from "@/modules/units/dtos/update-unit.dto.js";
import { UnitsRepository } from "@/modules/units/units.repository.js";
import { CacheService } from "@/common/cache/cache.service.js";
import { InvalidationService, CACHE_KEYS } from "@/common/cache/invalidation.service.js";
import type { UnitWithSubUnits } from "@/modules/units/types/units.types.js";

@Injectable()
export class UnitsService {
  constructor(
    private readonly unitsRepository: UnitsRepository,
    private readonly cacheService: CacheService,
    private readonly invalidationService: InvalidationService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  private toResponseDto(unit: UnitWithSubUnits): UnitResponseDto {
    return {
      id: unit.id,
      name: unit.name,
      commander: unit.commander,
      description: unit.description,
      createdAt: unit.createdAt,
      subUnits: unit.subUnits.map((subUnit) => ({
        id: subUnit.id,
        unitId: subUnit.unitId,
        name: subUnit.name,
        type: subUnit.type,
        commander: subUnit.commander,
        description: subUnit.description,
        createdAt: subUnit.createdAt,
      })),
    };
  }

  private toSubUnitResponseDto(unit: UnitWithSubUnits): UnitSubUnitResponseDto[] {
    return unit.subUnits.map((subUnit) => ({
      id: subUnit.id,
      unitId: subUnit.unitId,
      name: subUnit.name,
      type: subUnit.type,
      commander: subUnit.commander,
      description: subUnit.description,
      createdAt: subUnit.createdAt,
    }));
  }

  private async getUnitOrThrow(id: number): Promise<UnitWithSubUnits> {
    const unit = await this.unitsRepository.findUnique({
      where: { id },
      include: { subUnits: { orderBy: { name: "asc" } } },
    });

    if (!unit) {
      throw new NotFoundException("Unit not found");
    }

    return unit;
  }

  async findAll(page = 1, limit = 25, search?: string): Promise<PaginatedResult<UnitResponseDto>> {
    const cacheKey = `${CACHE_KEYS.UNITS}:list:${page}:${limit}:${search || ""}`;
    const cached = await this.cacheService.get<PaginatedResult<UnitResponseDto>>(cacheKey);
    if (cached) {
      return cached;
    }

    const where: Prisma.UnitWhereInput = search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { commander: { contains: search, mode: "insensitive" } },
          ],
        }
      : {};

    const result = await this.unitsRepository.paginate(
      {
        where,
        include: { subUnits: { orderBy: { name: "asc" } } },
        orderBy: { createdAt: "desc" },
      },
      { page, limit },
    );

    const response = {
      ...result,
      data: result.data.map((unit) => this.toResponseDto(unit)),
    };

    await this.cacheService.set(cacheKey, response, { ttl: 86400 });
    return response;
  }

  async findOne(id: number): Promise<UnitResponseDto> {
    const cacheKey = `${CACHE_KEYS.UNITS}:${id}`;
    const cached = await this.cacheService.get<UnitResponseDto>(cacheKey);
    if (cached) {
      return cached;
    }

    const unit = await this.getUnitOrThrow(id);
    const response = this.toResponseDto(unit);

    await this.cacheService.set(cacheKey, response, { ttl: 86400 });
    return response;
  }

  async findSubUnits(id: number): Promise<UnitSubUnitResponseDto[]> {
    const unit = await this.getUnitOrThrow(id);
    return this.toSubUnitResponseDto(unit);
  }

  async create(dto: CreateUnitDto): Promise<UnitResponseDto> {
    const existing = await this.unitsRepository.findByUniqueName(dto.name);

    if (existing) {
      throw new ConflictException("Unit with this name already exists");
    }

    const unit = await this.unitsRepository.create({
      data: {
        name: dto.name,
        commander: dto.commander,
        description: dto.description,
      },
      include: { subUnits: true },
    });

    await this.invalidationService.invalidateUnits();
    this.eventEmitter.emit("data.changed", {
      entity: "Unit",
      entityId: unit.id,
      action: "CREATE",
    });
    return this.toResponseDto(unit);
  }

  async update(id: number, dto: UpdateUnitDto): Promise<UnitResponseDto> {
    await this.getUnitOrThrow(id);

    if (dto.name) {
      const existing = await this.unitsRepository.findFirstByNameExcludingId(dto.name, id);

      if (existing) {
        throw new ConflictException("Unit with this name already exists");
      }
    }

    const unit = await this.unitsRepository.update({
      where: { id },
      data: dto,
      include: { subUnits: true },
    });

    await this.cacheService.del(`${CACHE_KEYS.UNITS}:${id}`);
    await this.invalidationService.invalidateUnits();
    this.eventEmitter.emit("data.changed", {
      entity: "Unit",
      entityId: id,
      action: "UPDATE",
    });
    return this.toResponseDto(unit);
  }

  async remove(id: number): Promise<UnitResponseDto> {
    const unit = await this.getUnitOrThrow(id);

    const relations = await this.unitsRepository.countRelations(id);

    if (relations.subUnits > 0 || relations.soldiers > 0 || relations.users > 0) {
      throw new ConflictException(
        "Cannot delete a unit that still has sub-units, soldiers, or users",
      );
    }

    await this.unitsRepository.delete({
      where: { id },
    });

    await this.cacheService.del(`${CACHE_KEYS.UNITS}:${id}`);
    await this.invalidationService.invalidateUnits();
    this.eventEmitter.emit("data.changed", {
      entity: "Unit",
      entityId: id,
      action: "DELETE",
    });
    return unit;
  }

  async createSubUnit(unitId: number, dto: CreateUnitSubUnitDto): Promise<UnitResponseDto> {
    await this.getUnitOrThrow(unitId);

    const existing = await this.unitsRepository.findSubUnitByNameAndUnitId(unitId, dto.name);

    if (existing) {
      throw new ConflictException("Sub-unit with this name already exists in the unit");
    }

    await this.unitsRepository.createSubUnit({
      unitId,
      name: dto.name,
      type: dto.type,
      commander: dto.commander ?? null,
      description: dto.description ?? null,
    });

    await this.cacheService.del(`${CACHE_KEYS.UNITS}:${unitId}`);
    await this.invalidationService.invalidateSubUnits();
    return this.findOne(unitId);
  }
}
