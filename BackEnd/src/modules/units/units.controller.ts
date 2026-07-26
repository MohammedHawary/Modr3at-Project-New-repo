import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
  ApiQuery,
} from "@nestjs/swagger";
import { JwtAuthGuard } from "@/modules/auth/guards/jwt-auth.guard.js";
import { RolesGuard } from "@/modules/auth/guards/roles.guard.js";
// import { UserTypeGuard } from "@/modules/auth/guards/user-type.guard.js";
import { Roles } from "@/modules/auth/decorators/roles.decorator.js";
import { UserTypes } from "@/modules/auth/decorators/user-type.decorator.js";
import { Pagination } from "@/common/decorators/pagination.decorator.js";
import type { PaginationParams } from "@/common/decorators/pagination.decorator.js";
import { PaginatedResult } from "@/common/utils/pagination.js";
import { CreateUnitSubUnitDto } from "@/modules/units/dtos/create-sub-unit.dto.js";
import { CreateUnitDto } from "@/modules/units/dtos/create-unit.dto.js";
import {
  UnitResponseDto,
  UnitSubUnitResponseDto,
} from "@/modules/units/dtos/unit-response.dto.js";
import { UpdateUnitDto } from "@/modules/units/dtos/update-unit.dto.js";
import { QueryUnitDto } from "@/modules/units/dtos/query-unit.dto.js";
import { UnitsService } from "@/modules/units/units.service.js";

@ApiTags("Units")
@Controller("units")
@ApiBearerAuth()
// @UseGuards(JwtAuthGuard, R`olesGuard, UserTypeGuard)
@UseGuards(JwtAuthGuard, RolesGuard)
export class UnitsController {
  constructor(private readonly unitsService: UnitsService) {}

  @Get()
  @Roles("ADMIN", "VIEWER", "LEADER", "PERSONNEL", "MEDICAL", "SECURITY")
  @ApiOperation({ summary: "Get all units with nested sub-units" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({ name: "search", required: false, type: String })
  @ApiResponse({ status: 200, description: "List of all units" })
  async findAll(
    @Pagination() pagination: PaginationParams,
    @Query() query: QueryUnitDto,
  ): Promise<PaginatedResult<UnitResponseDto>> {
    return this.unitsService.findAll(
      pagination.page,
      pagination.limit,
      query.search,
    );
  }

  @Get(":id/sub-units")
  @Roles("ADMIN", "VIEWER", "LEADER", "PERSONNEL", "UNIT", "SECURITY")
  @ApiOperation({ summary: "Get all sub-units for a unit" })
  @ApiResponse({
    status: 200,
    description: "List of sub-units for the unit",
    type: [UnitSubUnitResponseDto],
  })
  @ApiResponse({ status: 404, description: "Unit not found" })
  async findSubUnits(@Param("id") id: number): Promise<UnitSubUnitResponseDto[]> {
    return this.unitsService.findSubUnits(id);
  }

  @Get(":id")
  @Roles("ADMIN", "VIEWER", "LEADER", "PERSONNEL", "MEDICAL", "SECURITY")
  @ApiOperation({ summary: "Get a unit by ID with nested sub-units" })
  @ApiResponse({
    status: 200,
    description: "Unit details",
    type: UnitResponseDto,
  })
  @ApiResponse({ status: 404, description: "Unit not found" })
  async findOne(@Param("id") id: number): Promise<UnitResponseDto> {
    return this.unitsService.findOne(id);
  }

  @Post()
  @Roles("ADMIN")
  @UserTypes("SYSTEM")
  @ApiOperation({ summary: "Create a new unit (Admin only)" })
  @ApiResponse({
    status: 201,
    description: "Unit created successfully",
    type: UnitResponseDto,
  })
  @ApiResponse({ status: 400, description: "Validation error" })
  async create(@Body() dto: CreateUnitDto): Promise<UnitResponseDto> {
    return this.unitsService.create(dto);
  }

  @Put(":id")
  @Roles("ADMIN")
  @UserTypes("SYSTEM")
  @ApiOperation({ summary: "Update a unit (Admin only)" })
  @ApiResponse({
    status: 200,
    description: "Unit updated successfully",
    type: UnitResponseDto,
  })
  @ApiResponse({ status: 404, description: "Unit not found" })
  async update(
    @Param("id") id: number,
    @Body() dto: UpdateUnitDto,
  ): Promise<UnitResponseDto> {
    return this.unitsService.update(id, dto);
  }

  @Delete(":id")
  @Roles("ADMIN")
  @UserTypes("SYSTEM")
  @ApiOperation({ summary: "Delete a unit (Admin only)" })
  @ApiResponse({ status: 200, description: "Unit deleted successfully" })
  @ApiResponse({ status: 404, description: "Unit not found" })
  async remove(@Param("id") id: number): Promise<UnitResponseDto> {
    return this.unitsService.remove(id);
  }

  @Post(":id/sub-units")
  @Roles("ADMIN")
  @UserTypes("SYSTEM")
  @ApiOperation({ summary: "Create a sub-unit under a unit (Admin only)" })
  @ApiResponse({ status: 201, description: "Sub-unit created successfully" })
  @ApiResponse({ status: 404, description: "Unit not found" })
  async createSubUnit(
    @Param("id") unitId: number,
    @Body() dto: CreateUnitSubUnitDto,
  ): Promise<UnitResponseDto> {
    return this.unitsService.createSubUnit(unitId, dto);
  }
}
