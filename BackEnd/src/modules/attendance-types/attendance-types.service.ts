import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { PaginatedResult } from "@/common/utils/pagination.js";
import { CreateAttendanceTypeDto, UpdateAttendanceTypeDto } from "./dtos/attendance-type.dto.js";
import {
  AttendanceTypeResponseDto,
  SubAttendanceTypeBasicDto,
} from "./dtos/attendance-type-response.dto.js";
import { AttendanceTypesRepository } from "./attendance-types.repository.js";
import { isProtectedAttendanceTypeName } from "./protected-attendance.constants.js";
import type { AttendanceTypeWithRelations } from "./types/attendance-types.types.js";
import type { SuccessResponse } from "@/common/types/api-response.types.js";

@Injectable()
export class AttendanceTypesService {
  constructor(
    private readonly attendanceTypesRepository: AttendanceTypesRepository,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  private toSubTypeBasicDto(sub: {
    id: number;
    name: string;
    color: string;
    sortOrder: number;
  }): SubAttendanceTypeBasicDto {
    return { id: sub.id, name: sub.name, color: sub.color, sortOrder: sub.sortOrder };
  }

  private async toResponseDto(
    type: AttendanceTypeWithRelations,
  ): Promise<AttendanceTypeResponseDto> {
    const subTypes = await this.attendanceTypesRepository.findSubTypes(type.id);

    return {
      id: type.id,
      name: type.name,
      affectsStrength: type.affectsStrength,
      color: type.color,
      sortOrder: type.sortOrder,
      subTypes: subTypes.map((s) => this.toSubTypeBasicDto(s)),
      createdAt: type.createdAt,
      updatedAt: type.updatedAt,
    };
  }

  private async getTypeOrThrow(id: number) {
    const type = await this.attendanceTypesRepository.findUnique({
      where: { id },
    });

    if (!type) {
      throw new NotFoundException("Attendance type not found");
    }

    return type;
  }

  async findAll(
    page = 1,
    limit = 25,
    search?: string,
  ): Promise<PaginatedResult<AttendanceTypeResponseDto>> {
    const where: Record<string, unknown> = search
      ? { name: { contains: search, mode: "insensitive" } }
      : {};

    const result = await this.attendanceTypesRepository.paginate(
      {
        where: Object.keys(where).length > 0 ? where : undefined,
        orderBy: { sortOrder: "asc" },
      },
      { page, limit },
    );

    const data: AttendanceTypeResponseDto[] = await Promise.all(
      result.data.map((type) => this.toResponseDto(type)),
    );

    return { ...result, data };
  }

  async findOne(id: number): Promise<AttendanceTypeResponseDto> {
    const type = await this.getTypeOrThrow(id);
    return this.toResponseDto(type);
  }

  async create(dto: CreateAttendanceTypeDto): Promise<AttendanceTypeResponseDto> {
    if (!dto.name) {
      throw new BadRequestException("name is required");
    }

    const existing = await this.attendanceTypesRepository.findByName(dto.name);
    if (existing) {
      throw new ConflictException("Attendance type name already exists");
    }

    const type = await this.attendanceTypesRepository.create({
      data: {
        name: dto.name,
        affectsStrength: dto.affectsStrength ?? true,
        color: dto.color ?? "#000000",
        sortOrder: dto.sortOrder ?? 0,
      },
    });

    return this.toResponseDto(type);
  }

  async update(id: number, dto: UpdateAttendanceTypeDto): Promise<AttendanceTypeResponseDto> {
    const type = await this.getTypeOrThrow(id);

    if (dto.name !== undefined && dto.name !== type.name && isProtectedAttendanceTypeName(type.name)) {
      throw new BadRequestException(`لا يمكن تغيير اسم التمام الأساسي "${type.name}"`);
    }

    if (dto.name) {
      const existing = await this.attendanceTypesRepository.findByName(dto.name);
      if (existing && existing.id !== id) {
        throw new ConflictException("Attendance type name already exists");
      }
    }

    const updateData: Record<string, unknown> = {};
    if (dto.name !== undefined) updateData.name = dto.name;
    if (dto.affectsStrength !== undefined) updateData.affectsStrength = dto.affectsStrength;
    if (dto.color !== undefined) updateData.color = dto.color;
    if (dto.sortOrder !== undefined) updateData.sortOrder = dto.sortOrder;

    const updatedType = await this.attendanceTypesRepository.update({
      where: { id },
      data: updateData,
    });

    return this.toResponseDto(updatedType);
  }

  async remove(id: number): Promise<SuccessResponse> {
    const type = await this.getTypeOrThrow(id);
    if (isProtectedAttendanceTypeName(type.name)) {
      throw new BadRequestException(`لا يمكن حذف التمام الأساسي "${type.name}"`);
    }

    await this.attendanceTypesRepository.delete({ where: { id } });
    return { success: true };
  }
}
