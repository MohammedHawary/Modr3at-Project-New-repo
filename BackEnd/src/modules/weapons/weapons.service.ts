import { Injectable, NotFoundException } from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { Prisma } from "@/generated/prisma/client.js";
import { PaginatedResult } from "@/common/utils/pagination.js";
import { WeaponsRepository } from "./weapons.repository.js";
import { CreateWeaponDto, UpdateWeaponDto } from "./dtos/weapon.dto.js";
import { WeaponResponseDto } from "./dtos/weapon-response.dto.js";

@Injectable()
export class WeaponsService {
  constructor(
    private readonly repository: WeaponsRepository,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async create(dto: CreateWeaponDto): Promise<WeaponResponseDto> {
    const result = await this.repository.create({ name: dto.name });
    this.eventEmitter.emit("data.changed", {
      entity: "Weapon",
      entityId: result.id,
      action: "CREATE",
    });
    return result;
  }

  async findAll(
    page = 1,
    limit = 25,
    search?: string,
  ): Promise<PaginatedResult<WeaponResponseDto> | WeaponResponseDto[]> {
    if (search?.trim()) {
      return this.findAllNoPagination(search);
    }

    const where: Prisma.WeaponWhereInput = search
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

  async findAllNoPagination(search?: string): Promise<WeaponResponseDto[]> {
    const where: Prisma.WeaponWhereInput = search
      ? { name: { contains: search, mode: "insensitive" } }
      : {};

    return this.repository.findMany({
      where: Object.keys(where).length > 0 ? where : undefined,
      orderBy: { name: "asc" },
    }) as Promise<WeaponResponseDto[]>;
  }

  async findOne(id: number): Promise<WeaponResponseDto> {
    const result = await this.repository.findUnique({ where: { id } });
    if (!result) {
      throw new NotFoundException(`Weapon with ID ${id} not found`);
    }
    return result as WeaponResponseDto;
  }

  async update(id: number, dto: UpdateWeaponDto): Promise<WeaponResponseDto> {
    await this.findOne(id);
    return this.repository.update({ where: { id } }, { name: dto.name });
  }

  async delete(id: number): Promise<void> {
    await this.findOne(id);
    await this.repository.delete({ where: { id } });
  }
}
