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
import { BathroomsService } from "./bathrooms.service.js";
import { CreateBathroomDto, UpdateBathroomDto } from "./dtos/bathroom.dto.js";
import { BathroomResponseDto } from "./dtos/bathroom-response.dto.js";
import { QueryBathroomDto } from "./dtos/query-bathroom.dto.js";
import type { SuccessResponse } from "@/common/types/api-response.types.js";

@ApiTags("Bathrooms")
@Controller("bathrooms")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
export class BathroomsController {
  constructor(private readonly bathroomsService: BathroomsService) {}

  @Get()
  @Roles("ADMIN", "UNIT", "LEADER")
  @ApiOperation({ summary: "Get all bathrooms" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({ name: "subUnitId", required: false, type: String })
  @ApiQuery({ name: "search", required: false, type: String })
  @ApiResponse({ status: 200, description: "Returns all bathrooms" })
  async findAll(
    @Pagination() pagination: PaginationParams,
    @Query() query: QueryBathroomDto,
  ): Promise<PaginatedResult<BathroomResponseDto>> {
    return this.bathroomsService.findAll(
      pagination.page,
      pagination.limit,
      query.subUnitId,
      query.search,
    );
  }

  @Get(":id")
  @Roles("ADMIN", "UNIT", "LEADER")
  @ApiOperation({ summary: "Get a bathroom by ID" })
  @ApiResponse({ status: 200, description: "Returns a bathroom", type: BathroomResponseDto })
  @ApiResponse({ status: 404, description: "Bathroom not found" })
  async findOne(@Param("id", ParseIntPipe) id: number): Promise<BathroomResponseDto> {
    return this.bathroomsService.findOne(id);
  }

  @Post()
  @Roles("ADMIN", "UNIT")
  @ApiOperation({ summary: "Create a new bathroom" })
  @ApiResponse({
    status: 201,
    description: "Bathroom created successfully",
    type: BathroomResponseDto,
  })
  @ApiResponse({ status: 400, description: "Validation error" })
  async create(@Body() dto: CreateBathroomDto): Promise<BathroomResponseDto> {
    return this.bathroomsService.create(dto);
  }

  @Put(":id")
  @Roles("ADMIN", "UNIT")
  @ApiOperation({ summary: "Update a bathroom" })
  @ApiResponse({
    status: 200,
    description: "Bathroom updated successfully",
    type: BathroomResponseDto,
  })
  @ApiResponse({ status: 404, description: "Bathroom not found" })
  async update(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateBathroomDto,
  ): Promise<BathroomResponseDto> {
    return this.bathroomsService.update(id, dto);
  }

  @Delete(":id")
  @Roles("ADMIN", "UNIT")
  @ApiOperation({ summary: "Delete a bathroom" })
  @ApiResponse({ status: 200, description: "Bathroom deleted successfully" })
  @ApiResponse({ status: 404, description: "Bathroom not found" })
  async remove(@Param("id", ParseIntPipe) id: number): Promise<SuccessResponse> {
    return this.bathroomsService.remove(id);
  }
}
