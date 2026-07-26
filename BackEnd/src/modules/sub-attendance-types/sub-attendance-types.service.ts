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
  CreateSubAttendanceTypeDto,
  UpdateSubAttendanceTypeDto,
} from "./dtos/sub-attendance-type.dto.js";
import { SubAttendanceTypeResponseDto } from "./dtos/sub-attendance-type-response.dto.js";
import { SubAttendanceTypesRepository } from "./sub-attendance-types.repository.js";
import { isProtectedSubAttendanceType } from "@/modules/attendance-types/protected-attendance.constants.js";
import type { SubAttendanceTypeWithRelations } from "./types/sub-attendance-types.types.js";
import type { SuccessResponse } from "@/common/types/api-response.types.js";

@Injectable()
export class SubAttendanceTypesService {
  constructor(
    private readonly repository: SubAttendanceTypesRepository,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  private toResponseDto(type: SubAttendanceTypeWithRelations): SubAttendanceTypeResponseDto {
    return {
      id: type.id,
      name: type.name,
      attendanceTypeId: type.attendanceTypeId,
      color: type.color,
      sortOrder: type.sortOrder,
      createdAt: type.createdAt,
      updatedAt: type.updatedAt,
    };
  }

  private async getTypeOrThrow(id: number) {
    const type = await this.repository.findUnique({
      where: { id },
      include: { attendanceType: { select: { name: true } } },
    });
    if (!type) {
      throw new NotFoundException("Sub attendance type not found");
    }
    return type;
  }

  async findAll(
    page = 1,
    limit = 25,
    search?: string,
  ): Promise<PaginatedResult<SubAttendanceTypeResponseDto>> {
    const where: Prisma.SubAttendanceTypeWhereInput = search
      ? { name: { contains: search, mode: "insensitive" } }
      : {};

    const result = await this.repository.paginate(
      {
        where: Object.keys(where).length > 0 ? where : undefined,
        orderBy: { sortOrder: "asc" },
      },
      { page, limit },
    );

    return { ...result, data: result.data.map((t) => this.toResponseDto(t)) };
  }

  async findOne(id: number): Promise<SubAttendanceTypeResponseDto> {
    const type = await this.getTypeOrThrow(id);
    return this.toResponseDto(type);
  }

  async findByAttendanceType(attendanceTypeId: number): Promise<SubAttendanceTypeResponseDto[]> {
    const types = await this.repository.findByAttendanceType(attendanceTypeId);
    return types.map((t) => this.toResponseDto(t));
  }

  async create(dto: CreateSubAttendanceTypeDto): Promise<SubAttendanceTypeResponseDto> {
    if (!dto.name || !dto.attendanceTypeId) {
      throw new BadRequestException("name and attendanceTypeId are required");
    }

    const existing = await this.repository.findByNameAndType(dto.name, dto.attendanceTypeId);
    if (existing) {
      throw new ConflictException(
        "Sub attendance type name already exists for this attendance type",
      );
    }

    const type = await this.repository.create({
      data: {
        name: dto.name,
        attendanceTypeId: dto.attendanceTypeId,
        color: dto.color ?? "#000000",
        sortOrder: dto.sortOrder ?? 0,
      },
    });

    return this.toResponseDto(type);
  }

  async update(id: number, dto: UpdateSubAttendanceTypeDto): Promise<SubAttendanceTypeResponseDto> {
    const type = await this.getTypeOrThrow(id);
    const parentName = type.attendanceType?.name;
    const isProtected = isProtectedSubAttendanceType(type.name, parentName);

    if (isProtected && dto.name !== undefined && dto.name !== type.name) {
      throw new BadRequestException(`لا يمكن تغيير اسم التمام الفرعي "${type.name}"`);
    }
    if (isProtected && dto.attendanceTypeId !== undefined && dto.attendanceTypeId !== type.attendanceTypeId) {
      throw new BadRequestException(`لا يمكن نقل التمام الفرعي "${type.name}" إلى تمام رئيسي آخر`);
    }

    if (dto.name && dto.attendanceTypeId) {
      const existing = await this.repository.findByNameAndType(dto.name, dto.attendanceTypeId);
      if (existing && existing.id !== id) {
        throw new ConflictException(
          "Sub attendance type name already exists for this attendance type",
        );
      }
    }

    const updateData: Record<string, unknown> = {};
    if (dto.name !== undefined) updateData.name = dto.name;
    if (dto.attendanceTypeId !== undefined) updateData.attendanceTypeId = dto.attendanceTypeId;
    if (dto.color !== undefined) updateData.color = dto.color;
    if (dto.sortOrder !== undefined) updateData.sortOrder = dto.sortOrder;

    const updatedType = await this.repository.update({
      where: { id },
      data: updateData,
    });

    return this.toResponseDto(updatedType);
  }

  async remove(id: number): Promise<SuccessResponse> {
    const type = await this.getTypeOrThrow(id);
    if (isProtectedSubAttendanceType(type.name, type.attendanceType?.name)) {
      throw new BadRequestException(`لا يمكن حذف التمام الفرعي "${type.name}"`);
    }

    await this.repository.delete({ where: { id } });
    return { success: true };
  }
}
