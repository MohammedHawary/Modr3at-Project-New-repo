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
import { CurrentUser } from "@/modules/auth/decorators/current-user.decorator.js";
import { Pagination } from "@/common/decorators/pagination.decorator.js";
import type { PaginationParams } from "@/common/decorators/pagination.decorator.js";
import { PaginatedResult } from "@/common/utils/pagination.js";
import { FitnessTestsService } from "./fitness-tests.service.js";
import { BulkFitnessTestDto, CreateFitnessTestDto, UpdateFitnessTestDto } from "./dtos/fitness-test.dto.js";
import { FitnessTestResponseDto } from "./dtos/fitness-test-response.dto.js";
import { FitnessTestGroupedResponseDto } from "./dtos/fitness-test-grouped.dto.js";
import { QueryFitnessTestDto } from "./dtos/query-fitness-test.dto.js";
import { QueryFitnessSoldiersSummaryDto } from "./dtos/query-fitness-soldiers-summary.dto.js";
import { QueryFitnessStatsDto } from "./dtos/query-fitness-stats.dto.js";
import { FitnessSoldierSummaryStatsDto, FitnessSoldiersSummaryResponseDto } from "./dtos/fitness-soldier-summary-response.dto.js";
import type { SuccessResponse } from "@/common/types/api-response.types.js";
import type { BulkFitnessUpdateResult } from "./types/fitness-tests.types.js";

type AuthenticatedUser = {
  id: number;
  role: string;
  userType: "SYSTEM" | "UNIT";
  unitId: number | null;
};

@ApiTags("Fitness Tests")
@Controller("fitness-tests")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
export class FitnessTestsController {
  constructor(private readonly fitnessTestsService: FitnessTestsService) {}

  @Get()
  @Roles("ADMIN", "FITNESS", "LEADER")
  @ApiOperation({ summary: "Get all fitness tests (use ?grouped=true for grouped response)" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({ name: "soldierId", required: false, type: String })
  @ApiQuery({
    name: "grouped",
    required: false,
    type: Boolean,
    description: "Group tests by soldier",
  })
  @ApiQuery({ name: "unitId", required: false, type: String })
  @ApiQuery({ name: "search", required: false, type: String })
  @ApiQuery({ name: "minPercent", required: false, type: Number })
  @ApiQuery({ name: "maxPercent", required: false, type: Number })
  @ApiResponse({ status: 200, description: "Returns fitness tests (flat or grouped)" })
  async findAll(
    @Pagination() pagination: PaginationParams,
    @Query() query: QueryFitnessTestDto,
  ): Promise<PaginatedResult<FitnessTestResponseDto | FitnessTestGroupedResponseDto>> {
    return this.fitnessTestsService.findAll(
      pagination.page,
      pagination.limit,
      query.soldierId,
      query.grouped,
      query.unitId,
      query.search,
      query.minPercent,
      query.maxPercent,
    );
  }

  @Get("soldiers-summary")
  @Roles("ADMIN", "FITNESS", "LEADER")
  @ApiOperation({ summary: "Get paginated fitness soldiers summary for a phase" })
  @ApiQuery({ name: "phaseId", required: true, type: Number })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({ name: "search", required: false, type: String })
  @ApiQuery({ name: "unitId", required: false, type: Number })
  @ApiQuery({ name: "level", required: false, enum: ["أ", "ب", "ج"] })
  @ApiQuery({ name: "testedStatus", required: false, enum: ["tested", "untested"] })
  @ApiQuery({ name: "minPercent", required: false, type: Number })
  @ApiQuery({ name: "maxPercent", required: false, type: Number })
  @ApiResponse({
    status: 200,
    description: "Returns phase-wide fitness stats and paginated soldier summary rows",
    type: FitnessSoldiersSummaryResponseDto,
  })
  async getSoldiersSummary(
    @Query() query: QueryFitnessSoldiersSummaryDto,
    @CurrentUser() currentUser?: AuthenticatedUser,
  ): Promise<FitnessSoldiersSummaryResponseDto> {
    return this.fitnessTestsService.getSoldiersSummary(query, currentUser);
  }

  @Get("stats")
  @Roles("ADMIN", "FITNESS", "LEADER")
  @ApiOperation({ summary: "Get fitness statistics for a phase" })
  @ApiQuery({ name: "phaseId", required: true, type: Number })
  @ApiResponse({
    status: 200,
    description: "Returns phase-wide fitness stats without soldier rows",
    type: FitnessSoldierSummaryStatsDto,
  })
  async getStats(
    @Query() query: QueryFitnessStatsDto,
    @CurrentUser() currentUser?: AuthenticatedUser,
  ): Promise<FitnessSoldierSummaryStatsDto> {
    return this.fitnessTestsService.getStats(query, currentUser);
  }

  @Get(":id")
  @Roles("ADMIN", "FITNESS", "LEADER")
  @ApiOperation({ summary: "Get a fitness test by ID" })
  @ApiResponse({ status: 200, description: "Returns a fitness test", type: FitnessTestResponseDto })
  @ApiResponse({ status: 404, description: "Fitness test not found" })
  async findOne(@Param("id", ParseIntPipe) id: number): Promise<FitnessTestResponseDto> {
    return this.fitnessTestsService.findOne(id);
  }

  @Post()
  @Roles("ADMIN", "FITNESS")
  @ApiOperation({ summary: "Create a new fitness test" })
  @ApiResponse({
    status: 201,
    description: "Fitness test created successfully",
    type: FitnessTestResponseDto,
  })
  @ApiResponse({ status: 400, description: "Validation error" })
  async create(@Body() dto: CreateFitnessTestDto): Promise<FitnessTestResponseDto> {
    return this.fitnessTestsService.create(dto);
  }

  @Post("bulk-insert")
  @Roles("ADMIN", "FITNESS")
  @ApiOperation({ summary: "Bulk create/update fitness tests from imported rows" })
  async bulkInsert(
    @Body() dto: BulkFitnessTestDto,
    @CurrentUser() currentUser?: AuthenticatedUser,
  ): Promise<BulkFitnessUpdateResult> {
    return this.fitnessTestsService.bulkInsert(dto, currentUser);
  }

  @Put(":id")
  @Roles("ADMIN", "FITNESS")
  @ApiOperation({ summary: "Update a fitness test" })
  @ApiResponse({
    status: 200,
    description: "Fitness test updated successfully",
    type: FitnessTestResponseDto,
  })
  @ApiResponse({ status: 404, description: "Fitness test not found" })
  async update(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateFitnessTestDto,
  ): Promise<FitnessTestResponseDto> {
    return this.fitnessTestsService.update(id, dto);
  }

  @Delete(":id")
  @Roles("ADMIN", "FITNESS")
  @ApiOperation({ summary: "Delete a fitness test" })
  @ApiResponse({ status: 200, description: "Fitness test deleted successfully" })
  @ApiResponse({ status: 404, description: "Fitness test not found" })
  async remove(@Param("id", ParseIntPipe) id: number): Promise<SuccessResponse> {
    return this.fitnessTestsService.remove(id);
  }
}
