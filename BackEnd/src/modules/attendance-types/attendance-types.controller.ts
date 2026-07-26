import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  ParseIntPipe,
  UseGuards,
} from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from "@nestjs/swagger";
import { JwtAuthGuard } from "@/modules/auth/guards/jwt-auth.guard.js";
import { RolesGuard } from "@/modules/auth/guards/roles.guard.js";
import { Roles } from "@/modules/auth/decorators/roles.decorator.js";
import { Pagination } from "@/common/decorators/pagination.decorator.js";
import type { PaginationParams } from "@/common/decorators/pagination.decorator.js";
import { PaginatedResult } from "@/common/utils/pagination.js";
import { AttendanceTypesService } from "./attendance-types.service.js";
import { CreateAttendanceTypeDto, UpdateAttendanceTypeDto } from "./dtos/attendance-type.dto.js";
import { AttendanceTypeResponseDto } from "./dtos/attendance-type-response.dto.js";
import { QueryAttendanceTypeDto } from "./dtos/query-attendance-type.dto.js";
import type { SuccessResponse } from "@/common/types/api-response.types.js";

@ApiTags("Attendance Types")
@Controller("attendance-types")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
export class AttendanceTypesController {
  constructor(private readonly attendanceTypesService: AttendanceTypesService) {}

  @Get()
  @Roles("ADMIN", "PERSONNEL", "UNIT", "LEADER")
  @ApiOperation({ summary: "Get all attendance types" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({ name: "search", required: false, type: String })
  @ApiResponse({ status: 200, description: "Returns all attendance types" })
  async findAll(
    @Pagination() pagination: PaginationParams,
    @Query() query: QueryAttendanceTypeDto,
  ): Promise<PaginatedResult<AttendanceTypeResponseDto>> {
    return this.attendanceTypesService.findAll(pagination.page, pagination.limit, query.search);
  }

  @Get(":id")
  @Roles("ADMIN", "PERSONNEL", "UNIT", "LEADER")
  @ApiOperation({ summary: "Get an attendance type by ID" })
  @ApiResponse({
    status: 200,
    description: "Returns an attendance type",
    type: AttendanceTypeResponseDto,
  })
  @ApiResponse({ status: 404, description: "Attendance type not found" })
  async findOne(@Param("id", ParseIntPipe) id: number): Promise<AttendanceTypeResponseDto> {
    return this.attendanceTypesService.findOne(id);
  }

  @Post()
  @Roles("ADMIN", "PERSONNEL", "UNIT")
  @ApiOperation({ summary: "Create a new attendance type" })
  @ApiResponse({
    status: 201,
    description: "Attendance type created successfully",
    type: AttendanceTypeResponseDto,
  })
  @ApiResponse({ status: 400, description: "Validation error" })
  async create(@Body() dto: CreateAttendanceTypeDto): Promise<AttendanceTypeResponseDto> {
    return this.attendanceTypesService.create(dto);
  }

  @Put(":id")
  @Roles("ADMIN", "PERSONNEL", "UNIT")
  @ApiOperation({ summary: "Update an attendance type" })
  @ApiResponse({
    status: 200,
    description: "Attendance type updated successfully",
    type: AttendanceTypeResponseDto,
  })
  @ApiResponse({ status: 404, description: "Attendance type not found" })
  async update(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateAttendanceTypeDto,
  ): Promise<AttendanceTypeResponseDto> {
    return this.attendanceTypesService.update(id, dto);
  }

  @Delete(":id")
  @Roles("ADMIN", "PERSONNEL", "UNIT")
  @ApiOperation({ summary: "Delete an attendance type" })
  @ApiResponse({ status: 200, description: "Attendance type deleted successfully" })
  @ApiResponse({ status: 404, description: "Attendance type not found" })
  async remove(@Param("id", ParseIntPipe) id: number): Promise<SuccessResponse> {
    return this.attendanceTypesService.remove(id);
  }
}
