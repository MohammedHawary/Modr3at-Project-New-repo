import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse, ApiQuery, ApiBearerAuth } from "@nestjs/swagger";
import { JwtAuthGuard } from "@/modules/auth/guards/jwt-auth.guard.js";
import { RolesGuard } from "@/modules/auth/guards/roles.guard.js";
import { Roles } from "@/modules/auth/decorators/roles.decorator.js";
import { SuccessResponse } from "@/common/types/api-response.types.js";
import { Pagination } from "@/common/decorators/pagination.decorator.js";
import type { PaginationParams } from "@/common/decorators/pagination.decorator.js";
import { PaginatedResult } from "@/common/utils/pagination.js";
import {
  CreateSubAttendanceTypeDto,
  UpdateSubAttendanceTypeDto,
} from "./dtos/sub-attendance-type.dto.js";
import { QuerySubAttendanceTypeDto } from "./dtos/query-sub-attendance-type.dto.js";
import { SubAttendanceTypeResponseDto } from "./dtos/sub-attendance-type-response.dto.js";
import { SubAttendanceTypesService } from "./sub-attendance-types.service.js";

@ApiTags("Sub Attendance Types")
@Controller("sub-attendance-types")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
export class SubAttendanceTypesController {
  constructor(private readonly service: SubAttendanceTypesService) {}

  @Get()
  @Roles("ADMIN", "PERSONNEL", "UNIT", "LEADER")
  @ApiOperation({ summary: "Get all sub attendance types" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({ name: "search", required: false, type: String })
  @ApiResponse({
    status: 200,
    description: "Returns all sub attendance types",
    type: SubAttendanceTypeResponseDto,
  })
  async findAll(
    @Pagination() pagination: PaginationParams,
    @Query() query: QuerySubAttendanceTypeDto,
  ): Promise<PaginatedResult<SubAttendanceTypeResponseDto>> {
    return this.service.findAll(pagination.page, pagination.limit, query.search);
  }

  @Get(":id")
  @Roles("ADMIN", "PERSONNEL", "UNIT", "LEADER")
  @ApiOperation({ summary: "Get sub attendance type by ID" })
  @ApiResponse({
    status: 200,
    description: "Returns a sub attendance type",
    type: SubAttendanceTypeResponseDto,
  })
  @ApiResponse({ status: 404, description: "Sub attendance type not found" })
  async findOne(@Param("id", ParseIntPipe) id: number): Promise<SubAttendanceTypeResponseDto> {
    return this.service.findOne(id);
  }

  @Get("by-attendance-type/:attendanceTypeId")
  @Roles("ADMIN", "PERSONNEL", "UNIT", "LEADER")
  @ApiOperation({ summary: "Get sub attendance types by parent attendance type ID" })
  @ApiQuery({
    name: "attendanceTypeId",
    type: Number,
    description: "ID of the parent attendance type",
  })
  @ApiResponse({
    status: 200,
    description: "Returns all sub attendance types for the given attendance type",
    type: [SubAttendanceTypeResponseDto],
  })
  async findByAttendanceType(
    @Param("attendanceTypeId", ParseIntPipe) attendanceTypeId: number,
  ): Promise<SubAttendanceTypeResponseDto[]> {
    return this.service.findByAttendanceType(attendanceTypeId);
  }

  @Post()
  @Roles("ADMIN", "PERSONNEL", "UNIT")
  @ApiOperation({ summary: "Create a sub attendance type" })
  @ApiResponse({
    status: 201,
    description: "Sub attendance type created successfully",
    type: SubAttendanceTypeResponseDto,
  })
  @ApiResponse({ status: 400, description: "Validation error" })
  async create(@Body() dto: CreateSubAttendanceTypeDto): Promise<SubAttendanceTypeResponseDto> {
    return this.service.create(dto);
  }

  @Put(":id")
  @Patch(":id")
  @Roles("ADMIN", "PERSONNEL", "UNIT")
  @ApiOperation({ summary: "Update a sub attendance type" })
  @ApiResponse({
    status: 200,
    description: "Sub attendance type updated successfully",
    type: SubAttendanceTypeResponseDto,
  })
  @ApiResponse({ status: 404, description: "Sub attendance type not found" })
  async update(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateSubAttendanceTypeDto,
  ): Promise<SubAttendanceTypeResponseDto> {
    return this.service.update(id, dto);
  }

  @Delete(":id")
  @Roles("ADMIN", "PERSONNEL", "UNIT")
  @ApiOperation({ summary: "Delete a sub attendance type" })
  @ApiResponse({ status: 200, description: "Sub attendance type deleted successfully" })
  @ApiResponse({ status: 404, description: "Sub attendance type not found" })
  async remove(@Param("id", ParseIntPipe) id: number): Promise<SuccessResponse> {
    return this.service.remove(id);
  }
}
