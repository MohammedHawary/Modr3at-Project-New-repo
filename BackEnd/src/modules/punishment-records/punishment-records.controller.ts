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
import { PunishmentRecordsService } from "./punishment-records.service.js";
import {
  CreatePunishmentRecordDto,
  UpdatePunishmentRecordDto,
} from "./dtos/punishment-record.dto.js";
import { QueryPunishmentRecordDto } from "./dtos/query-punishment-record.dto.js";
import { PunishmentRecordResponseDto } from "./dtos/punishment-record-response.dto.js";

@ApiTags("Punishment Records")
@Controller("punishment-records")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
export class PunishmentRecordsController {
  constructor(private readonly service: PunishmentRecordsService) {}

  @Get()
  @Roles("ADMIN", "UNIT", "LEADER")
  @ApiOperation({ summary: "Get all punishment records" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({ name: "soldierId", required: false })
  @ApiQuery({ name: "unitId", required: false, type: Number })
  @ApiQuery({ name: "phaseId", required: false, type: Number })
  @ApiQuery({ name: "punishmentTypeId", required: false, type: Number })
  @ApiQuery({ name: "search", required: false, type: String })
  @ApiResponse({ status: 200, description: "Returns all punishment records" })
  async findAll(
    @Pagination() pagination: PaginationParams,
    @Query() query: QueryPunishmentRecordDto,
  ): Promise<PaginatedResult<PunishmentRecordResponseDto> & { stats: { uniqueSoldiers: number } }> {
    return this.service.findAll(pagination.page, pagination.limit, query);
  }

  @Get(":id")
  @Roles("ADMIN", "UNIT", "LEADER")
  @ApiOperation({ summary: "Get a punishment record by ID" })
  @ApiResponse({
    status: 200,
    description: "Returns a punishment record",
    type: PunishmentRecordResponseDto,
  })
  @ApiResponse({ status: 404, description: "Punishment record not found" })
  async findOne(@Param("id", ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Post()
  @Roles("ADMIN", "UNIT")
  @ApiOperation({ summary: "Create a punishment record" })
  @ApiResponse({
    status: 201,
    description: "Punishment record created successfully",
    type: PunishmentRecordResponseDto,
  })
  @ApiResponse({ status: 400, description: "Validation error" })
  async create(@Body() dto: CreatePunishmentRecordDto) {
    return this.service.create(dto);
  }

  @Put(":id")
  @Roles("ADMIN", "UNIT")
  @ApiOperation({ summary: "Update a punishment record" })
  @ApiResponse({
    status: 200,
    description: "Punishment record updated successfully",
    type: PunishmentRecordResponseDto,
  })
  @ApiResponse({ status: 404, description: "Punishment record not found" })
  async update(@Param("id", ParseIntPipe) id: number, @Body() dto: UpdatePunishmentRecordDto) {
    return this.service.update(id, dto);
  }

  @Delete(":id")
  @Roles("ADMIN", "UNIT")
  @ApiOperation({ summary: "Delete a punishment record" })
  @ApiResponse({ status: 200, description: "Punishment record deleted successfully" })
  @ApiResponse({ status: 404, description: "Punishment record not found" })
  async remove(@Param("id", ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
