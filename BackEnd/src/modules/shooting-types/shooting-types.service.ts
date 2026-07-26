import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { CreateShootingTypeDto, UpdateShootingTypeDto } from "./dtos/shooting-type.dto.js";
import { ShootingTypeResponseDto } from "./dtos/shooting-type-response.dto.js";
import { ShootingTypesRepository } from "./shooting-types.repository.js";
import type { ShootingTypeWithRelations } from "./types/shooting-types.types.js";
import type { SuccessResponse } from "@/common/types/api-response.types.js";

@Injectable()
export class ShootingTypesService {
  constructor(
    private readonly shootingTypesRepository: ShootingTypesRepository,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  private normalizeScoreRanges(
    raw: unknown,
  ): { from: number; to: number; label: string }[] {
    if (Array.isArray(raw)) {
      const valid = raw.filter(
        (item): item is { from: number; to: number; label: string } =>
          typeof item === "object" &&
          item !== null &&
          typeof (item as Record<string, unknown>).from === "number" &&
          typeof (item as Record<string, unknown>).to === "number" &&
          typeof (item as Record<string, unknown>).label === "string",
      );
      if (valid.length > 0) return valid;
    }
    return [];
  }

  private toResponseDto(type: ShootingTypeWithRelations): ShootingTypeResponseDto {
    return {
      id: type.id,
      name: type.name,
      isTrainingAuthority: type.isTrainingAuthority,
      maxScore: type.maxScore,
      scoreRanges: this.normalizeScoreRanges(type.scoreRanges),
      sortOrder: type.sortOrder,
      createdAt: type.createdAt,
    };
  }

  private async getTypeOrThrow(id: number) {
    const type = await this.shootingTypesRepository.findUnique({ where: { id } });
    if (!type) {
      throw new NotFoundException("Shooting type not found");
    }
    return type;
  }

  private validateScoreRanges(maxScore: number, scoreRanges: CreateShootingTypeDto["scoreRanges"]): void {
    for (const range of scoreRanges ?? []) {
      if (range.from > range.to) {
        throw new BadRequestException(`النطاق "${range.label}": من أكبر من إلى`);
      }

      if (range.to > maxScore) {
        throw new BadRequestException(`النطاق "${range.label}": إلى أكبر من أقصى درجة`);
      }
    }
  }

  async findAll(): Promise<ShootingTypeResponseDto[]> {
    const types = await this.shootingTypesRepository.findMany({
      orderBy: { sortOrder: "asc" },
    });
    return types.map((type) => this.toResponseDto(type));
  }

  async findOne(id: number): Promise<ShootingTypeResponseDto> {
    const type = await this.getTypeOrThrow(id);
    return this.toResponseDto(type);
  }

  async create(dto: CreateShootingTypeDto): Promise<ShootingTypeResponseDto> {
    if (!dto.name || dto.maxScore === undefined) {
      throw new BadRequestException("name, maxScore, and scoreRanges are required");
    }

    this.validateScoreRanges(dto.maxScore, dto.scoreRanges);

    const type = await this.shootingTypesRepository.create({
      data: {
        name: dto.name,
        isTrainingAuthority: dto.isTrainingAuthority ?? false,
        maxScore: dto.maxScore ?? 4,
        scoreRanges: dto.scoreRanges ?? [],
        sortOrder: dto.sortOrder ?? 0,
      },
    });

    return this.toResponseDto(type);
  }

  async update(id: number, dto: UpdateShootingTypeDto): Promise<ShootingTypeResponseDto> {
    await this.getTypeOrThrow(id);

    const updateData: Record<string, unknown> = {};
    if (dto.name !== undefined) updateData.name = dto.name;
    if (dto.isTrainingAuthority !== undefined)
      updateData.isTrainingAuthority = dto.isTrainingAuthority;
    if (dto.maxScore !== undefined) updateData.maxScore = dto.maxScore;
    if (dto.scoreRanges !== undefined) updateData.scoreRanges = dto.scoreRanges;
    if (dto.sortOrder !== undefined) updateData.sortOrder = dto.sortOrder;

    if (dto.maxScore !== undefined || dto.scoreRanges !== undefined) {
      const current = await this.getTypeOrThrow(id);
      this.validateScoreRanges(dto.maxScore ?? current.maxScore, dto.scoreRanges ?? this.normalizeScoreRanges(current.scoreRanges));
    }

    const type = await this.shootingTypesRepository.update({
      where: { id },
      data: updateData,
    });

    return this.toResponseDto(type);
  }

  async remove(id: number): Promise<SuccessResponse> {
    await this.getTypeOrThrow(id);
    const linkedTestsCount = await this.shootingTypesRepository.countShootingTestsByTypeId(id);
    if (linkedTestsCount > 0) {
      throw new ConflictException(
        "لا يمكن حذف نوع الرماية لأنه مستخدم في سجلات رماية. احذف سجلات الرماية المرتبطة أولاً ثم احذف النوع",
      );
    }

    await this.shootingTypesRepository.delete({ where: { id } });
    return { success: true };
  }
}
