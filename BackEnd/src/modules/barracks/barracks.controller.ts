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
import { UnitScopeGuard } from "@/modules/auth/guards/unit-scope.guard.js";
import { Roles } from "@/modules/auth/decorators/roles.decorator.js";
import { CurrentUser } from "@/modules/auth/decorators/current-user.decorator.js";
import { Pagination } from "@/common/decorators/pagination.decorator.js";
import type { PaginationParams } from "@/common/decorators/pagination.decorator.js";
import { PaginatedResult } from "@/common/utils/pagination.js";
import { BarracksService } from "./barracks.service.js";
import { CreateBarracksDto, UpdateBarracksDto } from "./dtos/barracks.dto.js";
import { BarracksResponseDto } from "./dtos/barracks-response.dto.js";
import { QueryBarracksDto } from "./dtos/query-barracks.dto.js";
import type { SuccessResponse } from "@/common/types/api-response.types.js";

type AuthenticatedUser = {
  id: number;
  role: string;
  userType: "SYSTEM" | "UNIT";
  unitId: number | null;
};

@ApiTags("Barracks")
@Controller("barracks")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, UnitScopeGuard)
export class BarracksController {
  constructor(private readonly barracksService: BarracksService) {}

  @Get()
  @Roles("ADMIN", "UNIT", "VIEWER", "LEADER")
  @ApiOperation({ summary: "Get all barracks" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({ name: "subUnitId", required: false, type: String })
  @ApiQuery({ name: "phaseId", required: false, type: Number })
  @ApiQuery({ name: "search", required: false, type: String })
  @ApiResponse({ status: 200, description: "Returns all barracks" })
  async findAll(
    @Pagination() pagination: PaginationParams,
    @Query() query: QueryBarracksDto,
    @CurrentUser() currentUser?: AuthenticatedUser,
  ): Promise<PaginatedResult<BarracksResponseDto>> {
    return this.barracksService.findAll(
      pagination.page,
      pagination.limit,
      query.subUnitId,
      query.phaseId,
      query.search,
      currentUser,
    );
  }

  @Get(":id")
  @Roles("ADMIN", "UNIT", "VIEWER", "LEADER")
  @ApiOperation({ summary: "Get a barracks by ID" })
  @ApiResponse({ status: 200, description: "Returns a barracks", type: BarracksResponseDto })
  @ApiResponse({ status: 404, description: "Barracks not found" })
  async findOne(
    @Param("id", ParseIntPipe) id: number,
    @CurrentUser() currentUser?: AuthenticatedUser,
  ): Promise<BarracksResponseDto> {
    return this.barracksService.findOne(id, currentUser);
  }

  @Post()
  @Roles("ADMIN", "UNIT")
  @ApiOperation({ summary: "Create a new barracks" })
  @ApiResponse({
    status: 201,
    description: "Barracks created successfully",
    type: BarracksResponseDto,
  })
  @ApiResponse({ status: 400, description: "Validation error" })
  async create(
    @Body() dto: CreateBarracksDto,
    @CurrentUser() currentUser?: AuthenticatedUser,
  ): Promise<BarracksResponseDto> {
    return this.barracksService.create(dto, currentUser);
  }

  @Put(":id")
  @Roles("ADMIN", "UNIT")
  @ApiOperation({ summary: "Update a barracks" })
  @ApiResponse({
    status: 200,
    description: "Barracks updated successfully",
    type: BarracksResponseDto,
  })
  @ApiResponse({ status: 404, description: "Barracks not found" })
  async update(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateBarracksDto,
    @CurrentUser() currentUser?: AuthenticatedUser,
  ): Promise<BarracksResponseDto> {
    return this.barracksService.update(id, dto, currentUser);
  }

  @Delete(":id")
  @Roles("ADMIN", "UNIT")
  @ApiOperation({ summary: "Delete a barracks" })
  @ApiResponse({ status: 200, description: "Barracks deleted successfully" })
  @ApiResponse({ status: 404, description: "Barracks not found" })
  async remove(
    @Param("id", ParseIntPipe) id: number,
    @CurrentUser() currentUser?: AuthenticatedUser,
  ): Promise<SuccessResponse> {
    return this.barracksService.remove(id, currentUser);
  }
}
