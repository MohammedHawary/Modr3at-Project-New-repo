import { Controller, Get, Param, Query, ParseIntPipe, UseGuards } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse, ApiQuery, ApiBearerAuth } from "@nestjs/swagger";
import { JwtAuthGuard } from "@/modules/auth/guards/jwt-auth.guard.js";
import { RolesGuard } from "@/modules/auth/guards/roles.guard.js";
import { Roles } from "@/modules/auth/decorators/roles.decorator.js";
import { Pagination } from "@/common/decorators/pagination.decorator.js";
import type { PaginationParams } from "@/common/decorators/pagination.decorator.js";
import { PaginatedResult } from "@/common/utils/pagination.js";
import { SoldiersService } from "@/modules/soldiers/soldiers.service.js";
import { SoldierResponseDto } from "@/modules/soldiers/dtos/soldier-response.dto.js";
import { UnitsService } from "@/modules/units/units.service.js";
import { UnitResponseDto } from "@/modules/units/dtos/unit-response.dto.js";
import { BarracksService } from "@/modules/barracks/barracks.service.js";
import { BarracksResponseDto } from "@/modules/barracks/dtos/barracks-response.dto.js";

@ApiTags("Search")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller("search")
export class SearchController {
  constructor(
    private readonly soldiersService: SoldiersService,
    private readonly unitsService: UnitsService,
    private readonly barracksService: BarracksService,
  ) {}

  @Get("soldiers")
  @Roles("VIEWER")
  @ApiOperation({ summary: "Search soldiers (read-only)" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({ name: "name", required: false, type: String })
  @ApiQuery({ name: "militaryNumber", required: false, type: String })
  @ApiQuery({ name: "unitId", required: false, type: String })
  @ApiResponse({ status: 200, description: "Returns matching soldiers" })
  async searchSoldiers(
    @Pagination() pagination: PaginationParams,
    @Query("name") name?: string,
    @Query("militaryNumber") militaryNumber?: string,
    @Query("unitId") unitId?: number,
  ): Promise<PaginatedResult<SoldierResponseDto>> {
    const search = name || militaryNumber;
    return this.soldiersService.findAll({
      page: pagination.page,
      limit: pagination.limit,
      search,
      unitId: unitId || undefined,
    });
  }

  @Get("soldiers/:id")
  @Roles("VIEWER")
  @ApiOperation({ summary: "Get a soldier by ID (read-only)" })
  @ApiResponse({
    status: 200,
    description: "Returns a soldier",
    type: SoldierResponseDto,
  })
  @ApiResponse({ status: 404, description: "Soldier not found" })
  async getSoldier(@Param("id", ParseIntPipe) id: number): Promise<SoldierResponseDto> {
    return this.soldiersService.findOne(id);
  }

  @Get("units")
  @Roles("VIEWER")
  @ApiOperation({ summary: "Get all units (read-only)" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiResponse({ status: 200, description: "Returns all units" })
  async getUnits(
    @Pagination() pagination: PaginationParams,
  ): Promise<PaginatedResult<UnitResponseDto>> {
    return this.unitsService.findAll(pagination.page, pagination.limit);
  }

  @Get("barracks")
  @Roles("VIEWER")
  @ApiOperation({ summary: "Get all barracks (read-only)" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({ name: "unitId", required: false, type: String })
  @ApiResponse({ status: 200, description: "Returns all barracks" })
  async getBarracks(
    @Pagination() pagination: PaginationParams,
    @Query("unitId") unitId?: number,
  ): Promise<PaginatedResult<BarracksResponseDto>> {
    return this.barracksService.findAll(pagination.page, pagination.limit, unitId);
  }
}
