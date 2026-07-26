import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { Prisma } from "@/generated/prisma/client.js";
import { PaginatedResult } from "@/common/utils/pagination.js";
import { BathroomResourceItemDto, CreateBathroomDto, UpdateBathroomDto } from "./dtos/bathroom.dto.js";
import { BathroomResponseDto } from "./dtos/bathroom-response.dto.js";
import { BathroomsRepository } from "./bathrooms.repository.js";
import type { BathroomResourceItemRecord, BathroomWithRelations } from "./types/bathrooms.types.js";
import type { SuccessResponse } from "@/common/types/api-response.types.js";

const DEFAULT_BATHROOM_RESOURCE_ITEMS = [
  "حنفية",
  "محبس زاوي",
  "سيفون صرف",
  "مراية",
  "خرطوم",
  "سلك زباب",
  "لمبة",
  "دواية",
  "خلاط حوض",
  "خلاط دش",
  "ماسورة دش",
  "سخان طاقة شمسية",
  "لي سخان",
  "باب",
  "قلب خلاط",
];

const DEFAULT_BATHROOM_RESOURCE_TOTAL = 10;

const BATHROOM_INCLUDE = {
  subUnit: { select: { id: true, name: true } },
  resourceItems: { orderBy: { sortOrder: "asc" as const } },
};

const BATHROOM_NAME_COLLATOR = new Intl.Collator("ar-EG", {
  numeric: true,
  sensitivity: "base",
});

@Injectable()
export class BathroomsService {
  constructor(
    private readonly bathroomsRepository: BathroomsRepository,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  private toResponseDto(bathroom: BathroomWithRelations): BathroomResponseDto {
    return {
      id: bathroom.id,
      subUnitId: bathroom.subUnitId,
      name: bathroom.name,
      toiletsTotal: bathroom.toiletsTotal,
      toiletsBroken: bathroom.toiletsBroken,
      urinalsTotal: bathroom.urinalsTotal,
      urinalsBroken: bathroom.urinalsBroken,
      sinksTotal: bathroom.sinksTotal,
      sinksBroken: bathroom.sinksBroken,
      items: this.normalizeResourceItems(bathroom.resourceItems),
      createdAt: bathroom.createdAt,
    };
  }

  private normalizeResourceItems(items: BathroomResourceItemRecord[] | undefined) {
    const source = items?.length
      ? items
      : this.defaultResourceItems().map((item, index) => ({
          id: 0 - index,
          bathroomId: 0,
          ...item,
        }));

    return source.map((item) => ({
      id: item.id,
      bathroomId: item.bathroomId,
      name: item.name,
      totalCount: item.workingCount + item.brokenCount,
      workingCount: item.workingCount,
      brokenCount: item.brokenCount,
      sortOrder: item.sortOrder,
    }));
  }

  private defaultResourceItems() {
    return DEFAULT_BATHROOM_RESOURCE_ITEMS.map((name, index) => ({
      name,
      totalCount: DEFAULT_BATHROOM_RESOURCE_TOTAL,
      workingCount: DEFAULT_BATHROOM_RESOURCE_TOTAL,
      brokenCount: 0,
      sortOrder: index + 1,
    }));
  }

  private prepareResourceItems(items: BathroomResourceItemDto[] | undefined) {
    const source = items?.length ? items : this.defaultResourceItems();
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

  private validateBathroomCounts(
    dto: CreateBathroomDto | UpdateBathroomDto,
    existingBathroom?: BathroomWithRelations,
  ) {
    const pairs = [
      { total: dto.toiletsTotal ?? existingBathroom?.toiletsTotal, broken: dto.toiletsBroken ?? existingBathroom?.toiletsBroken, label: "toilets" },
      { total: dto.urinalsTotal ?? existingBathroom?.urinalsTotal, broken: dto.urinalsBroken ?? existingBathroom?.urinalsBroken, label: "urinals" },
      { total: dto.sinksTotal ?? existingBathroom?.sinksTotal, broken: dto.sinksBroken ?? existingBathroom?.sinksBroken, label: "sinks" },
    ];

    for (const pair of pairs) {
      if (pair.total !== undefined && pair.broken !== undefined && pair.broken > pair.total) {
        throw new BadRequestException(`${pair.label} broken count cannot exceed total count`);
      }
    }
  }

  private async getBathroomOrThrow(id: number) {
    const bathroom = await this.bathroomsRepository.findUnique({
      where: { id },
      include: BATHROOM_INCLUDE,
    });

    if (!bathroom) {
      throw new NotFoundException("Bathroom not found");
    }

    return bathroom;
  }

  private sortBathroomsForList(bathrooms: BathroomWithRelations[]) {
    return [...bathrooms].sort((firstBathroom, secondBathroom) => {
      const subUnitOrder = BATHROOM_NAME_COLLATOR.compare(
        firstBathroom.subUnit?.name ?? "",
        secondBathroom.subUnit?.name ?? "",
      );
      if (subUnitOrder !== 0) return subUnitOrder;

      return BATHROOM_NAME_COLLATOR.compare(firstBathroom.name, secondBathroom.name);
    });
  }

  private paginateSortedBathrooms(
    bathrooms: BathroomWithRelations[],
    page: number,
    limit: number,
  ): PaginatedResult<BathroomWithRelations> {
    const total = bathrooms.length;
    const totalPages = Math.ceil(total / limit);
    const startIndex = (page - 1) * limit;

    return {
      data: bathrooms.slice(startIndex, startIndex + limit),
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
    search?: string,
  ): Promise<PaginatedResult<BathroomResponseDto>> {
    const where: Prisma.BathroomWhereInput = {};

    if (subUnitId) {
      where.subUnitId = subUnitId;
    }
    if (search) {
      where.name = { contains: search, mode: "insensitive" };
    }

    const bathrooms = await this.bathroomsRepository.findMany({
      where: Object.keys(where).length > 0 ? where : undefined,
      include: BATHROOM_INCLUDE,
    });
    const result = this.paginateSortedBathrooms(this.sortBathroomsForList(bathrooms), page, limit);

    return {
      ...result,
      data: result.data.map((bathroom) => this.toResponseDto(bathroom)),
    };
  }

  async findOne(id: number): Promise<BathroomResponseDto> {
    const bathroom = await this.getBathroomOrThrow(id);
    return this.toResponseDto(bathroom);
  }

  async create(dto: CreateBathroomDto): Promise<BathroomResponseDto> {
    if (!dto.subUnitId || !dto.name) {
      throw new BadRequestException("subUnitId, name, and toiletsTotal are required");
    }
    this.validateBathroomCounts(dto);
    const items = this.prepareResourceItems(dto.items);

    const bathroom = await this.bathroomsRepository.create({
      data: {
        subUnitId: dto.subUnitId,
        name: dto.name,
        toiletsTotal: dto.toiletsTotal ?? 0,
        toiletsBroken: dto.toiletsBroken ?? 0,
        urinalsTotal: dto.urinalsTotal ?? 0,
        urinalsBroken: dto.urinalsBroken ?? 0,
        sinksTotal: dto.sinksTotal ?? 0,
        sinksBroken: dto.sinksBroken ?? 0,
        resourceItems: { create: items },
      },
      include: BATHROOM_INCLUDE,
    });

    return this.toResponseDto(bathroom);
  }

  async update(id: number, dto: UpdateBathroomDto): Promise<BathroomResponseDto> {
    const existingBathroom = await this.getBathroomOrThrow(id);
    this.validateBathroomCounts(dto, existingBathroom);

    const updateData: Record<string, unknown> = {};
    if (dto.name !== undefined) updateData.name = dto.name;
    if (dto.toiletsTotal !== undefined) updateData.toiletsTotal = dto.toiletsTotal;
    if (dto.toiletsBroken !== undefined) updateData.toiletsBroken = dto.toiletsBroken;
    if (dto.urinalsTotal !== undefined) updateData.urinalsTotal = dto.urinalsTotal;
    if (dto.urinalsBroken !== undefined) updateData.urinalsBroken = dto.urinalsBroken;
    if (dto.sinksTotal !== undefined) updateData.sinksTotal = dto.sinksTotal;
    if (dto.sinksBroken !== undefined) updateData.sinksBroken = dto.sinksBroken;
    if (dto.subUnitId !== undefined) updateData.subUnitId = dto.subUnitId;
    if (dto.items !== undefined) {
      updateData.resourceItems = {
        deleteMany: {},
        create: this.prepareResourceItems(dto.items),
      };
    }

    const bathroom = await this.bathroomsRepository.update({
      where: { id },
      data: updateData,
      include: BATHROOM_INCLUDE,
    });

    return this.toResponseDto(bathroom);
  }

  async remove(id: number): Promise<SuccessResponse> {
    await this.getBathroomOrThrow(id);
    await this.bathroomsRepository.delete({ where: { id } });
    return { success: true };
  }
}
