import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from "@nestjs/swagger";
import { JwtAuthGuard } from "@/modules/auth/guards/jwt-auth.guard.js";
import { RolesGuard } from "@/modules/auth/guards/roles.guard.js";
import { Roles } from "@/modules/auth/decorators/roles.decorator.js";
import { Pagination } from "@/common/decorators/pagination.decorator.js";
import type { PaginationParams } from "@/common/decorators/pagination.decorator.js";
import { PaginatedResult } from "@/common/utils/pagination.js";
import { SpecializationResponseDto } from "./dtos/specialization-response.dto.js";
import { SpecializationsService } from "./specializations.service.js";
import {
  CreateSpecializationDto,
  UpdateSpecializationDto,
} from "./dtos/specialization.dto.js";
import { QuerySpecializationDto } from "./dtos/query-specialization.dto.js";

@ApiTags("Personnel - Specializations")
@Controller("personnel/specializations")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
export class SpecializationsController {
  constructor(private readonly service: SpecializationsService) {}

  @Get()
  @Roles("ADMIN", "PERSONNEL", "UNIT", "LEADER")
  @ApiOperation({ summary: "Get all specializations" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({ name: "search", required: false, type: String })
  @ApiResponse({ status: 200, description: "Returns all specializations" })
  findAll(
    @Pagination() pagination: PaginationParams,
    @Query() query: QuerySpecializationDto,
  ): Promise<
    PaginatedResult<SpecializationResponseDto> | SpecializationResponseDto[]
  > {
    return this.service.findAll(
      pagination.page,
      pagination.limit,
      query.search,
    );
  }

  @Get("all")
  @Roles("ADMIN", "PERSONNEL", "UNIT", "LEADER")
  @ApiOperation({ summary: "Get all specializations (no pagination)" })
  @ApiQuery({ name: "search", required: false, type: String })
  @ApiResponse({ status: 200, description: "Returns all specializations" })
  findAllNoPagination(@Query("search") search?: string) {
    return this.service.findAllNoPagination(search);
  }

  @Get(":id")
  @Roles("ADMIN", "PERSONNEL", "UNIT", "LEADER")
  @ApiOperation({ summary: "Get a specialization by ID" })
  @ApiResponse({ status: 200, description: "Returns a specialization" })
  @ApiResponse({ status: 404, description: "Specialization not found" })
  findOne(@Param("id") id: number) {
    return this.service.findOne(id);
  }

  @Post()
  @Roles("ADMIN", "PERSONNEL", "UNIT")
  @ApiOperation({ summary: "Create a new specialization" })
  @ApiResponse({
    status: 201,
    description: "Specialization created successfully",
  })
  @ApiResponse({ status: 400, description: "Validation error" })
  create(@Body() dto: CreateSpecializationDto) {
    return this.service.create(dto);
  }

  @Put(":id")
  @Roles("ADMIN", "PERSONNEL", "UNIT")
  @ApiOperation({ summary: "Update a specialization" })
  @ApiResponse({
    status: 200,
    description: "Specialization updated successfully",
  })
  @ApiResponse({ status: 404, description: "Specialization not found" })
  update(@Param("id") id: number, @Body() dto: UpdateSpecializationDto) {
    return this.service.update(id, dto);
  }

  @Delete(":id")
  @Roles("ADMIN", "PERSONNEL", "UNIT")
  @ApiOperation({ summary: "Delete a specialization" })
  @ApiResponse({
    status: 200,
    description: "Specialization deleted successfully",
  })
  @ApiResponse({ status: 404, description: "Specialization not found" })
  delete(@Param("id") id: number) {
    return this.service.delete(id);
  }
}
