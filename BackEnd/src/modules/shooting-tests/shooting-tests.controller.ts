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
import { CurrentUser } from "@/modules/auth/decorators/current-user.decorator.js";
import { ApiTags, ApiOperation, ApiResponse, ApiQuery, ApiBearerAuth } from "@nestjs/swagger";
import { JwtAuthGuard } from "@/modules/auth/guards/jwt-auth.guard.js";
import { RolesGuard } from "@/modules/auth/guards/roles.guard.js";
import { Roles } from "@/modules/auth/decorators/roles.decorator.js";
import { Pagination } from "@/common/decorators/pagination.decorator.js";
import type { PaginationParams } from "@/common/decorators/pagination.decorator.js";
import { ShootingTestsService } from "./shooting-tests.service.js";
import { BulkShootingTestDto, CreateShootingTestDto, UpdateShootingTestDto } from "./dtos/shooting-test.dto.js";
import { ShootingTestResponseDto } from "./dtos/shooting-test-response.dto.js";
import { QueryShootingTestDto } from "./dtos/query-shooting-test.dto.js";
import type { BulkShootingUpdateResult, DeleteShootingTestResult, SoldierHistoryResponse } from "./types/shooting-tests.types.js";

type AuthenticatedUser = {
  userType: "SYSTEM" | "UNIT";
  unitId: number | null;
};

@ApiTags("Shooting Tests")
@Controller("shooting-tests")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
export class ShootingTestsController {
  constructor(private readonly shootingTestsService: ShootingTestsService) {}

  @Get()
  @Roles("ADMIN", "SHOOTING", "LEADER")
  @ApiOperation({ summary: "Get soldier shooting summary" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({ name: "unitId", required: false, type: Number })
  @ApiQuery({ name: "subUnitId", required: false, type: Number })
  @ApiQuery({ name: "shootingTypeId", required: false, type: Number })
  @ApiQuery({ name: "grade", required: false, type: String })
  @ApiQuery({ name: "testedOnly", required: false, type: Boolean })
  @ApiQuery({ name: "testedStatus", required: false, enum: ["tested", "untested"] })
  @ApiQuery({ name: "search", required: false, type: String })
  @ApiQuery({ name: "phaseId", required: false, type: Number })
  async getSoldierSummary(
    @Pagination() pagination: PaginationParams,
    @Query() query: QueryShootingTestDto,
    @CurrentUser() currentUser?: AuthenticatedUser,
  ) {
    return this.shootingTestsService.getSoldierSummary({
      page: pagination.page,
      limit: pagination.limit,
      unitId: query.unitId,
      subUnitId: query.subUnitId,
      shootingTypeId: query.shootingTypeId,
      grade: query.grade,
      testedOnly: query.testedOnly,
      testedStatus: query.testedStatus,
      search: query.search,
      phaseId: query.phaseId,
    }, currentUser);
  }

  @Get("soldiers/:soldierId/history")
  @Roles("ADMIN", "SHOOTING", "LEADER")
  @ApiOperation({ summary: "Get full shooting test history for a soldier" })
  @ApiResponse({
    status: 200,
    description: "Returns soldier shooting history grouped by shooting type",
  })
  @ApiResponse({ status: 404, description: "Soldier not found" })
  async getSoldierHistory(
    @Param("soldierId", ParseIntPipe) soldierId: number,
    @CurrentUser() currentUser?: AuthenticatedUser,
  ): Promise<SoldierHistoryResponse> {
    return this.shootingTestsService.getSoldierHistory(soldierId, currentUser);
  }

  @Get("statistics")
  @Roles("ADMIN", "SHOOTING", "LEADER")
  @ApiOperation({ summary: "Get shooting statistics only" })
  @ApiQuery({ name: "unitId", required: false, type: Number })
  @ApiQuery({ name: "shootingTypeId", required: false, type: Number })
  @ApiQuery({ name: "grade", required: false, type: String })
  @ApiQuery({ name: "phaseId", required: false, type: Number })
  async getStatistics(
    @Query() query: QueryShootingTestDto,
    @CurrentUser() currentUser?: AuthenticatedUser,
  ) {
    return this.shootingTestsService.getStatistics({
      unitId: query.unitId,
      shootingTypeId: query.shootingTypeId,
      grade: query.grade,
      phaseId: query.phaseId,
    }, currentUser);
  }

  @Get(":id")
  @Roles("ADMIN", "SHOOTING", "LEADER")
  @ApiOperation({ summary: "Get a shooting test by ID" })
  @ApiResponse({
    status: 200,
    description: "Returns a shooting test",
    type: ShootingTestResponseDto,
  })
  @ApiResponse({ status: 404, description: "Shooting test not found" })
  async findOne(@Param("id", ParseIntPipe) id: number): Promise<ShootingTestResponseDto> {
    return this.shootingTestsService.findOne(id);
  }

  @Post()
  @Roles("ADMIN", "SHOOTING")
  @ApiOperation({ summary: "Create a new shooting test" })
  @ApiResponse({
    status: 201,
    description: "Shooting test created successfully",
    type: ShootingTestResponseDto,
  })
  @ApiResponse({ status: 400, description: "Validation error" })
  async create(
    @Body() dto: CreateShootingTestDto,
    @CurrentUser() currentUser?: AuthenticatedUser,
  ): Promise<ShootingTestResponseDto> {
    return this.shootingTestsService.create(dto, currentUser);
  }

  @Post("bulk-update")
  @Roles("ADMIN", "SHOOTING")
  @ApiOperation({ summary: "Bulk create/update shooting tests from imported rows" })
  async bulkUpdate(
    @Body() dto: BulkShootingTestDto,
    @CurrentUser() currentUser?: AuthenticatedUser,
  ): Promise<BulkShootingUpdateResult> {
    return this.shootingTestsService.bulkUpdate(dto, currentUser);
  }

  @Delete(":id")
  @Roles("ADMIN", "SHOOTING")
  @ApiOperation({ summary: "Delete a shooting test" })
  @ApiResponse({
    status: 200,
    description: "Shooting test deleted successfully",
  })
  @ApiResponse({ status: 404, description: "Shooting test not found" })
  async remove(
    @Param("id", ParseIntPipe) id: number,
    @CurrentUser() currentUser?: AuthenticatedUser,
  ): Promise<DeleteShootingTestResult> {
    return this.shootingTestsService.remove(id, currentUser);
  }

  @Put(":id")
  @Roles("ADMIN", "SHOOTING")
  @ApiOperation({ summary: "Update a shooting test" })
  @ApiResponse({
    status: 200,
    description: "Shooting test updated successfully",
    type: ShootingTestResponseDto,
  })
  @ApiResponse({ status: 404, description: "Shooting test not found" })
  async update(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateShootingTestDto,
    @CurrentUser() currentUser?: AuthenticatedUser,
  ): Promise<ShootingTestResponseDto> {
    return this.shootingTestsService.update(id, dto, currentUser);
  }
}
