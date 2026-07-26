import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse, ApiQuery, ApiBearerAuth } from "@nestjs/swagger";
import { JwtAuthGuard } from "@/modules/auth/guards/jwt-auth.guard.js";
import { RolesGuard } from "@/modules/auth/guards/roles.guard.js";
import { Roles } from "@/modules/auth/decorators/roles.decorator.js";
import { Pagination } from "@/common/decorators/pagination.decorator.js";
import type { PaginationParams } from "@/common/decorators/pagination.decorator.js";
import { PaginatedResult } from "@/common/utils/pagination.js";
import { SupplyDistributionsService } from "./supply-distributions.service.js";
import {
  CreateSupplyDistributionDto,
  UpdateSupplyDistributionDto,
} from "./dtos/distribution.dto.js";
import { SupplyDistributionResponseDto } from "./dtos/distribution-response.dto.js";
import { BulkUpdateDistributionDto } from "./dtos/bulk-distribution.dto.js";
import { QuerySupplyDistributionDto } from "./dtos/query-supply-distribution.dto.js";

@ApiTags("Supply Distributions")
@Controller("supply-distributions")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
export class SupplyDistributionsController {
  constructor(private readonly service: SupplyDistributionsService) {}

  @Get()
  @Roles("ADMIN", "SUPPLIES")
  @ApiOperation({ summary: "Get all supply distributions" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({ name: "soldierId", required: false, type: String })
  @ApiQuery({ name: "supplyItemId", required: false, type: String })
  @ApiQuery({ name: "unitId", required: false, type: String })
  @ApiQuery({ name: "distributed", required: false, enum: ["true", "false"] })
  @ApiQuery({ name: "search", required: false, type: String })
  @ApiQuery({ name: "distributedFrom", required: false, type: String })
  @ApiQuery({ name: "distributedTo", required: false, type: String })
  @ApiQuery({ name: "sortBy", required: false, enum: ["createdAt", "distributedAt"] })
  @ApiQuery({ name: "sortOrder", required: false, enum: ["asc", "desc"] })
  @ApiResponse({ status: 200, description: "Returns all supply distributions" })
  findAll(
    @Pagination() pagination: PaginationParams,
    @Query() query: QuerySupplyDistributionDto,
  ): Promise<PaginatedResult<SupplyDistributionResponseDto>> {
    return this.service.findAll({
      page: pagination.page,
      limit: pagination.limit,
      soldierId: query.soldierId,
      supplyItemId: query.supplyItemId,
      unitId: query.unitId,
      distributed: query.distributed === undefined ? undefined : query.distributed === "true",
      search: query.search,
      distributedFrom: query.distributedFrom,
      distributedTo: query.distributedTo,
      sortBy: query.sortBy,
      sortOrder: query.sortOrder,
    });
  }

  @Get("undistributed")
  @Roles("ADMIN", "SUPPLIES")
  @ApiOperation({ summary: "Get undistributed supply items" })
  @ApiResponse({ status: 200, description: "Returns undistributed items" })
  findUndistributed() {
    return this.service.findUndistributed();
  }

  @Get(":id")
  @Roles("ADMIN", "SUPPLIES")
  @ApiOperation({ summary: "Get a supply distribution by ID" })
  @ApiResponse({ status: 200, description: "Returns a supply distribution" })
  @ApiResponse({ status: 404, description: "Supply distribution not found" })
  findOne(@Param("id") id: number) {
    return this.service.findOne(id);
  }

  @Post()
  @Roles("ADMIN", "SUPPLIES")
  @ApiOperation({ summary: "Create a new supply distribution (distribute supplies)" })
  @ApiResponse({ status: 201, description: "Supply distribution created successfully" })
  @ApiResponse({ status: 400, description: "Validation error" })
  create(@Body() dto: CreateSupplyDistributionDto) {
    return this.service.create(dto);
  }

  @Put(":id")
  @Roles("ADMIN", "SUPPLIES")
  @ApiOperation({ summary: "Update a supply distribution (upsert)" })
  @ApiResponse({ status: 200, description: "Supply distribution updated successfully" })
  @ApiResponse({ status: 404, description: "Supply distribution not found" })
  update(@Param("id") id: number, @Body() dto: UpdateSupplyDistributionDto) {
    return this.service.update(id, dto);
  }

  @Delete(":id")
  @Roles("ADMIN", "SUPPLIES")
  @ApiOperation({ summary: "Delete a supply distribution" })
  @ApiResponse({ status: 200, description: "Supply distribution deleted successfully" })
  @ApiResponse({ status: 404, description: "Supply distribution not found" })
  delete(@Param("id") id: number) {
    return this.service.delete(id);
  }

  @Put("bulk")
  @Roles("ADMIN", "SUPPLIES")
  @ApiOperation({ summary: "Bulk update supply distributions" })
  @ApiResponse({ status: 200, description: "Supply distributions updated successfully" })
  bulkUpdate(@Body() dto: BulkUpdateDistributionDto) {
    return this.service.bulkUpdate(dto.updates);
  }
}
