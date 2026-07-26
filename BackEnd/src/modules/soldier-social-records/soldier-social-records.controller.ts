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
import { SoldierSocialRecordsService } from "./soldier-social-records.service.js";
import type {
  LeaderSocialRecordsResponse,
  SoldierSocialStatsResponse,
} from "./soldier-social-records.service.js";
import {
  CreateSoldierSocialRecordDto,
  UpdateSoldierSocialRecordDto,
} from "./dtos/soldier-social-record.dto.js";
import { SoldierSocialRecordResponseDto } from "./dtos/soldier-social-record-response.dto.js";
import { QuerySoldierSocialRecordDto } from "./dtos/query-soldier-social-record.dto.js";

@ApiTags("Soldier Social Records")
@Controller("soldier-social-records")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
export class SoldierSocialRecordsController {
  constructor(private readonly service: SoldierSocialRecordsService) {}

  @Get()
  @Roles("ADMIN", "SOCIAL", "LEADER", "LEADER2")
  @ApiOperation({ summary: "Get all soldier social records" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({ name: "soldierId", required: false, type: String })
  @ApiQuery({ name: "socialStatusTypeId", required: false, type: String })
  @ApiQuery({ name: "phaseId", required: false, type: String })
  @ApiQuery({ name: "unitId", required: false, type: String })
  @ApiQuery({ name: "search", required: false, type: String })
  @ApiQuery({ name: "religion", required: false, type: String })
  @ApiQuery({ name: "governorate", required: false, type: String })
  @ApiResponse({
    status: 200,
    description: "Returns all soldier social records",
  })
  async findAll(
    @Pagination() pagination: PaginationParams,
    @Query() query: QuerySoldierSocialRecordDto,
  ): Promise<PaginatedResult<SoldierSocialRecordResponseDto>> {
    return this.service.findAll(pagination.page, pagination.limit, {
      soldierId: query.soldierId,
      socialStatusTypeId: query.socialStatusTypeId,
      phaseId: query.phaseId,
      unitId: query.unitId,
      search: query.search,
      religion: query.religion,
      governorate: query.governorate,
    });
  }

  @Get("stats")
  @Roles("ADMIN", "SOCIAL", "LEADER", "LEADER2")
  @ApiOperation({ summary: "Get soldier social records statistics" })
  @ApiQuery({ name: "phaseId", required: false, type: String })
  @ApiQuery({ name: "unitId", required: false, type: String })
  async getStats(@Query() query: QuerySoldierSocialRecordDto): Promise<SoldierSocialStatsResponse> {
    return this.service.getStats({
      phaseId: query.phaseId,
      unitId: query.unitId,
    });
  }

  @Get("leader")
  @Roles("ADMIN", "SOCIAL", "LEADER", "LEADER2")
  @ApiOperation({ summary: "Get leader social records page" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({ name: "phaseId", required: false, type: String })
  @ApiQuery({ name: "unitId", required: false, type: String })
  @ApiQuery({ name: "socialStatusTypeId", required: false, type: String })
  @ApiQuery({ name: "search", required: false, type: String })
  async findLeaderRecords(
    @Pagination() pagination: PaginationParams,
    @Query() query: QuerySoldierSocialRecordDto,
  ): Promise<LeaderSocialRecordsResponse> {
    return this.service.findLeaderRecords(pagination.page, pagination.limit, {
      phaseId: query.phaseId,
      unitId: query.unitId,
      socialStatusTypeId: query.socialStatusTypeId,
      search: query.search,
    });
  }

  @Get(":id")
  @Roles("ADMIN", "SOCIAL", "LEADER")
  @ApiOperation({ summary: "Get a soldier social record by ID" })
  @ApiResponse({
    status: 200,
    description: "Returns a soldier social record",
    type: SoldierSocialRecordResponseDto,
  })
  @ApiResponse({ status: 404, description: "Soldier social record not found" })
  async findOne(@Param("id", ParseIntPipe) id: number): Promise<SoldierSocialRecordResponseDto> {
    return this.service.findOne(id);
  }

  @Post()
  @Roles("ADMIN", "SOCIAL")
  @ApiOperation({ summary: "Create a soldier social record" })
  @ApiResponse({
    status: 201,
    description: "Soldier social record created successfully",
    type: SoldierSocialRecordResponseDto,
  })
  @ApiResponse({ status: 400, description: "Validation error" })
  async create(@Body() dto: CreateSoldierSocialRecordDto): Promise<SoldierSocialRecordResponseDto> {
    return this.service.create(dto);
  }

  @Put(":id")
  @Roles("ADMIN", "SOCIAL")
  @ApiOperation({ summary: "Update a soldier social record" })
  @ApiResponse({
    status: 200,
    description: "Soldier social record updated successfully",
    type: SoldierSocialRecordResponseDto,
  })
  @ApiResponse({ status: 404, description: "Soldier social record not found" })
  async update(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateSoldierSocialRecordDto,
  ): Promise<SoldierSocialRecordResponseDto> {
    return this.service.update(id, dto);
  }

  @Delete(":id")
  @Roles("ADMIN", "SOCIAL")
  @ApiOperation({ summary: "Delete a soldier social record" })
  @ApiResponse({ status: 200, description: "Soldier social record deleted successfully" })
  @ApiResponse({ status: 404, description: "Soldier social record not found" })
  async remove(@Param("id", ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
