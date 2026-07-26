import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { Prisma } from "@/generated/prisma/client.js";
import { PrismaService } from "@/common/db/prisma.service.js";
import { PaginatedResult } from "@/common/utils/pagination.js";
import { BarracksResourceItemDto, CreateBarracksDto, UpdateBarracksDto } from "./dtos/barracks.dto.js";
import { BarracksResponseDto } from "./dtos/barracks-response.dto.js";
import { BarracksRepository } from "./barracks.repository.js";
import type { BarracksResourceItemRecord, BarracksWithRelations } from "./types/barracks.types.js";
import type { SuccessResponse } from "@/common/types/api-response.types.js";

type AuthenticatedUser = {
  id: number;
  role: string;
  userType: "SYSTEM" | "UNIT";
  unitId: number | null;
};

const DEFAULT_BARRACKS_RESOURCE_ITEMS = [
  "المراتب",
  "المخدات",
  "سلك زباب",
  "دواية",
  "لمبة",
  "مروحة",
  "صاعق نموس",
  "باب",
];

const DEFAULT_BARRACKS_RESOURCE_TOTALS: Record<string, number> = {
  "سلك زباب": 6,
  دواية: 6,
  لمبة: 6,
  مروحة: 3,
  "صاعق نموس": 2,
  باب: 1,
};

const BARRACKS_INCLUDE = {
  subUnit: { select: { id: true, name: true } },
  resourceItems: { orderBy: { sortOrder: "asc" as const } },
};

const BARRACKS_NAME_COLLATOR = new Intl.Collator("ar-EG", {
  numeric: true,
  sensitivity: "base",
});

@Injectable()
export class BarracksService {
  constructor(
    private readonly barracksRepository: BarracksRepository,
    private readonly prisma: PrismaService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  private async toResponseDto(
    barracks: BarracksWithRelations,
    phaseId?: number,
  ): Promise<BarracksResponseDto> {
    const usableCapacity = Math.max(
      0,
      barracks.capacity - Math.max(barracks.brokenBeds, barracks.brokenLockers),
    );
    const occupiedCount = await this.prisma.soldier.count({
      where: {
        barracksId: barracks.id,
        ...(phaseId ? { phaseId } : {}),
      },
    });

    return {
      id: barracks.id,
      subUnitId: barracks.subUnitId,
      name: barracks.name,
      capacity: barracks.capacity,
      brokenBeds: barracks.brokenBeds,
      brokenLockers: barracks.brokenLockers,
      usableCapacity,
      occupiedCount,
      availableCapacity: Math.max(0, usableCapacity - occupiedCount),
      items: this.normalizeResourceItems(barracks.resourceItems, barracks.capacity),
      createdAt: barracks.createdAt,
    };
  }

  private normalizeResourceItems(
    items: BarracksResourceItemRecord[] | undefined,
    capacity: number,
  ) {
    const source = items?.length
      ? items
      : this.defaultResourceItems(capacity).map((item, index) => ({
          id: 0 - index,
          barracksId: 0,
          ...item,
        }));

    return source.map((item) => ({
      id: item.id,
      barracksId: item.barracksId,
      name: item.name,
      totalCount: item.workingCount + item.brokenCount,
      workingCount: item.workingCount,
      brokenCount: item.brokenCount,
      sortOrder: item.sortOrder,
    }));
  }

  private defaultResourceItems(capacity: number) {
    return DEFAULT_BARRACKS_RESOURCE_ITEMS.map((name, index) => {
      const totalCount = DEFAULT_BARRACKS_RESOURCE_TOTALS[name] ?? capacity;
      return {
        name,
        totalCount,
        workingCount: totalCount,
        brokenCount: 0,
        sortOrder: index + 1,
      };
    });
  }

  private prepareResourceItems(
    items: BarracksResourceItemDto[] | undefined,
    capacity: number,
  ) {
    const source = items?.length ? items : this.defaultResourceItems(capacity);
    const seenNames = new Set<string>();

    return source.map((item, index) => {
      const name = item.name.trim();
      if (!name) throw new BadRequestException("Resource item name is required");
      if (seenNames.has(name)) throw new BadRequestException(`Duplicate resource item: ${name}`);
      seenNames.add(name);

      const workingCount = Number(item.workingCount);
      const brokenCount = Number(item.brokenCount);
      const totalCount = Number(item.totalCount ?? workingCount + brokenCount);
      if (workingCount + brokenCount !== totalCount) {
        throw new BadRequestException(`Resource item "${name}" total must equal working plus broken count`);
      }

      return {
        name,
        workingCount,
        brokenCount,
        sortOrder: item.sortOrder ?? index + 1,
      };
    });
  }

  private getRequiredUnitId(currentUser?: AuthenticatedUser): number | null {
    if (!currentUser || currentUser.userType !== "UNIT") {
      return null;
    }

    if (!currentUser.unitId) {
      throw new ForbiddenException("Unit access required");
    }

    return currentUser.unitId;
  }

  private async assertSubUnitAccess(
    subUnitId: number,
    currentUser?: AuthenticatedUser,
  ): Promise<void> {
    const unitId = this.getRequiredUnitId(currentUser);
    if (!unitId) {
      return;
    }

    const subUnit = await this.prisma.subUnit.findFirst({
      where: {
        id: subUnitId,
        unitId,
      },
      select: { id: true },
    });

    if (!subUnit) {
      throw new ForbiddenException("Cross-unit access is not allowed");
    }
  }

  private async getBarracksOrThrow(id: number, currentUser?: AuthenticatedUser) {
    const unitId = this.getRequiredUnitId(currentUser);

    const barracks = await this.barracksRepository.findFirst({
      where: {
        id,
        ...(unitId ? { subUnit: { unitId } } : {}),
      },
      include: BARRACKS_INCLUDE,
    });

    if (!barracks) {
      throw new NotFoundException("Barracks not found");
    }

    return barracks;
  }

  private sortBarracksForList(barracks: BarracksWithRelations[]) {
    return [...barracks].sort((firstBarracks, secondBarracks) => {
      return BARRACKS_NAME_COLLATOR.compare(firstBarracks.name, secondBarracks.name);
    });
  }

  private paginateSortedBarracks(
    barracks: BarracksWithRelations[],
    page: number,
    limit: number,
  ): PaginatedResult<BarracksWithRelations> {
    const total = barracks.length;
    const totalPages = Math.ceil(total / limit);
    const startIndex = (page - 1) * limit;

    return {
      data: barracks.slice(startIndex, startIndex + limit),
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

  async findAll(
    page = 1,
    limit = 25,
    subUnitId?: number,
    phaseId?: number,
    search?: string,
    currentUser?: AuthenticatedUser,
  ): Promise<PaginatedResult<BarracksResponseDto>> {
    const unitId = this.getRequiredUnitId(currentUser);
    const where: Prisma.BarracksWhereInput = {};

    if (subUnitId) {
      where.subUnitId = subUnitId;
    }
    if (search) {
      where.name = { contains: search, mode: "insensitive" };
    }
    if (unitId) {
      where.subUnit = { unitId };
    }

    const barracks = await this.barracksRepository.findMany({
      where: Object.keys(where).length > 0 ? where : undefined,
      include: BARRACKS_INCLUDE,
    });
    const result = this.paginateSortedBarracks(this.sortBarracksForList(barracks), page, limit);

    return {
      ...result,
      data: await Promise.all(result.data.map((barracks) => this.toResponseDto(barracks, phaseId))),
    };
  }

  async findOne(id: number, currentUser?: AuthenticatedUser): Promise<BarracksResponseDto> {
    const barracks = await this.getBarracksOrThrow(id, currentUser);
    return this.toResponseDto(barracks);
  }

  async create(
    dto: CreateBarracksDto,
    currentUser?: AuthenticatedUser,
  ): Promise<BarracksResponseDto> {
    if (!dto.subUnitId || !dto.name) {
      throw new BadRequestException("subUnitId, name, and capacity are required");
    }

    await this.assertSubUnitAccess(dto.subUnitId, currentUser);
    const capacity = dto.capacity ?? 0;
    const items = this.prepareResourceItems(dto.items, capacity);

    const barracks = await this.barracksRepository.create({
      data: {
        subUnitId: dto.subUnitId,
        name: dto.name,
        capacity,
        brokenBeds: dto.brokenBeds ?? 0,
        brokenLockers: dto.brokenLockers ?? 0,
        resourceItems: { create: items },
      },
      include: BARRACKS_INCLUDE,
    });

    return this.toResponseDto(barracks);
  }

  async update(
    id: number,
    dto: UpdateBarracksDto,
    currentUser?: AuthenticatedUser,
  ): Promise<BarracksResponseDto> {
    const existingBarracks = await this.getBarracksOrThrow(id, currentUser);

    if (dto.subUnitId !== undefined) {
      await this.assertSubUnitAccess(dto.subUnitId, currentUser);
    }

    const updateData: Record<string, unknown> = {};
    if (dto.name !== undefined) updateData.name = dto.name;
    if (dto.capacity !== undefined) updateData.capacity = dto.capacity;
    if (dto.brokenBeds !== undefined) updateData.brokenBeds = dto.brokenBeds;
    if (dto.brokenLockers !== undefined) updateData.brokenLockers = dto.brokenLockers;
    if (dto.subUnitId !== undefined) updateData.subUnitId = dto.subUnitId;
    const capacity = dto.capacity ?? existingBarracks.capacity;
    const items = dto.items ? this.prepareResourceItems(dto.items, capacity) : undefined;

    const barracks = items
      ? await this.prisma.$transaction(async (tx) => {
          await tx.barracks.update({ where: { id }, data: updateData });
          await tx.barracksResourceItem.deleteMany({ where: { barracksId: id } });
          await tx.barracksResourceItem.createMany({
            data: items.map((item) => ({ ...item, barracksId: id })),
          });
          return tx.barracks.findUniqueOrThrow({ where: { id }, include: BARRACKS_INCLUDE });
        })
      : await this.barracksRepository.update({
          where: { id },
          data: updateData,
          include: BARRACKS_INCLUDE,
        });

    return this.toResponseDto(barracks);
  }

  async remove(id: number, currentUser?: AuthenticatedUser): Promise<SuccessResponse> {
    await this.getBarracksOrThrow(id, currentUser);
    await this.barracksRepository.delete({ where: { id } });
    return { success: true };
  }
}
