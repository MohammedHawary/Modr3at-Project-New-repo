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
import { ApiTags, ApiOperation, ApiResponse, ApiQuery, ApiBearerAuth } from "@nestjs/swagger";
import { JwtAuthGuard } from "@/modules/auth/guards/jwt-auth.guard.js";
import { RolesGuard } from "@/modules/auth/guards/roles.guard.js";
import { Roles } from "@/modules/auth/decorators/roles.decorator.js";
import { Pagination } from "@/common/decorators/pagination.decorator.js";
import type { PaginationParams } from "@/common/decorators/pagination.decorator.js";
import { PaginatedResult } from "@/common/utils/pagination.js";
import { DismissalRecordsService } from "./dismissal-records.service.js";
import { CreateDismissalRecordDto, QueryDismissalRecordDto, UpdateDismissalRecordDto } from "./dtos/dismissal-record.dto.js";
import { DismissalRecordResponseDto } from "./dtos/dismissal-record-response.dto.js";
import type { SuccessResponse } from "@/common/types/api-response.types.js";

@ApiTags("Dismissal Records")
@Controller("dismissal-records")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
export class DismissalRecordsController {
  constructor(private readonly dismissalRecordsService: DismissalRecordsService) {}

  @Get()
  @Roles("ADMIN", "MEDICAL", "SECURITY", "UNIT", "LEADER", "LEADER2")
  @ApiOperation({ summary: "Get all dismissal records (role-based access)" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({ name: "soldierId", required: false, type: String })
  @ApiQuery({ name: "phaseId", required: false, type: String })
  @ApiQuery({ name: "resultStatus", required: false, type: String })
  @ApiQuery({ name: "search", required: false, type: String })
  @ApiResponse({
    status: 200,
    description: "Returns all dismissal records",
  })
  async findAll(
    @Pagination() pagination: PaginationParams,
    @Query() query: QueryDismissalRecordDto,
  ): Promise<PaginatedResult<DismissalRecordResponseDto>> {
    return this.dismissalRecordsService.findAll(pagination.page, pagination.limit, query.soldierId, query.phaseId, query.resultStatus, query.search);
  }

  @Get(":id")
  @Roles("ADMIN", "MEDICAL", "SECURITY", "UNIT", "LEADER", "LEADER2")
  @ApiOperation({ summary: "Get a dismissal record by ID" })
  @ApiResponse({
    status: 200,
    description: "Returns a dismissal record",
    type: DismissalRecordResponseDto,
  })
  @ApiResponse({ status: 404, description: "Dismissal record not found" })
  async findOne(@Param("id", ParseIntPipe) id: number): Promise<DismissalRecordResponseDto> {
    return this.dismissalRecordsService.findOne(id);
  }

  @Post()
  @Roles("ADMIN", "MEDICAL")
  @ApiOperation({
    summary: "Create a new dismissal record (ADMIN, MEDICAL only)",
  })
  @ApiResponse({
    status: 201,
    description: "Dismissal record created successfully",
    type: DismissalRecordResponseDto,
  })
  @ApiResponse({ status: 400, description: "Validation error" })
  @ApiResponse({ status: 403, description: "Forbidden" })
  async create(@Body() dto: CreateDismissalRecordDto): Promise<DismissalRecordResponseDto> {
    return this.dismissalRecordsService.create(dto);
  }

  @Put(":id")
  @Roles("ADMIN", "MEDICAL")
  @ApiOperation({ summary: "Update a dismissal record (ADMIN, MEDICAL only)" })
  @ApiResponse({
    status: 200,
    description: "Dismissal record updated successfully",
    type: DismissalRecordResponseDto,
  })
  @ApiResponse({ status: 404, description: "Dismissal record not found" })
  @ApiResponse({ status: 403, description: "Forbidden" })
  async update(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateDismissalRecordDto,
  ): Promise<DismissalRecordResponseDto> {
    return this.dismissalRecordsService.update(id, dto);
  }

  @Delete(":id")
  @Roles("ADMIN", "MEDICAL")
  @ApiOperation({ summary: "Delete a dismissal record (ADMIN, MEDICAL only)" })
  @ApiResponse({
    status: 200,
    description: "Dismissal record deleted successfully",
  })
  @ApiResponse({ status: 404, description: "Dismissal record not found" })
  @ApiResponse({ status: 403, description: "Forbidden" })
  async remove(@Param("id", ParseIntPipe) id: number): Promise<SuccessResponse> {
    return this.dismissalRecordsService.remove(id);
  }
}
