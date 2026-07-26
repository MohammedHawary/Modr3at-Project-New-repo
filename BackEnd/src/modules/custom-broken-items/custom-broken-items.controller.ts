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
import { CustomBrokenItemsService } from "./custom-broken-items.service.js";
import {
  CreateCustomBrokenItemDto,
  UpdateCustomBrokenItemDto,
} from "./dtos/custom-broken-item.dto.js";
import { CustomBrokenItemResponseDto } from "./dtos/custom-broken-item-response.dto.js";
import { QueryCustomBrokenItemDto } from "./dtos/query-custom-broken-item.dto.js";
import type { SuccessResponse } from "@/common/types/api-response.types.js";

@ApiTags("Custom Broken Items")
@Controller("custom-broken-items")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
export class CustomBrokenItemsController {
  constructor(private readonly customBrokenItemsService: CustomBrokenItemsService) {}

  @Get()
  @Roles("ADMIN", "UNIT", "LEADER")
  @ApiOperation({ summary: "Get all custom broken items" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({ name: "subUnitId", required: false, type: String })
  @ApiQuery({ name: "search", required: false, type: String })
  @ApiResponse({ status: 200, description: "Returns all custom broken items" })
  async findAll(
    @Pagination() pagination: PaginationParams,
    @Query() query: QueryCustomBrokenItemDto,
  ): Promise<PaginatedResult<CustomBrokenItemResponseDto>> {
    return this.customBrokenItemsService.findAll(
      pagination.page,
      pagination.limit,
      query.subUnitId,
      query.search,
    );
  }

  @Get(":id")
  @Roles("ADMIN", "UNIT", "LEADER")
  @ApiOperation({ summary: "Get a custom broken item by ID" })
  @ApiResponse({
    status: 200,
    description: "Returns a custom broken item",
    type: CustomBrokenItemResponseDto,
  })
  @ApiResponse({ status: 404, description: "Custom broken item not found" })
  async findOne(@Param("id", ParseIntPipe) id: number): Promise<CustomBrokenItemResponseDto> {
    return this.customBrokenItemsService.findOne(id);
  }

  @Post()
  @Roles("ADMIN", "UNIT")
  @ApiOperation({ summary: "Create a new custom broken item" })
  @ApiResponse({
    status: 201,
    description: "Custom broken item created successfully",
    type: CustomBrokenItemResponseDto,
  })
  @ApiResponse({ status: 400, description: "Validation error" })
  async create(@Body() dto: CreateCustomBrokenItemDto): Promise<CustomBrokenItemResponseDto> {
    return this.customBrokenItemsService.create(dto);
  }

  @Put(":id")
  @Roles("ADMIN", "UNIT")
  @ApiOperation({ summary: "Update a custom broken item" })
  @ApiResponse({
    status: 200,
    description: "Custom broken item updated successfully",
    type: CustomBrokenItemResponseDto,
  })
  @ApiResponse({ status: 404, description: "Custom broken item not found" })
  async update(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateCustomBrokenItemDto,
  ): Promise<CustomBrokenItemResponseDto> {
    return this.customBrokenItemsService.update(id, dto);
  }

  @Delete(":id")
  @Roles("ADMIN", "UNIT")
  @ApiOperation({ summary: "Delete a custom broken item" })
  @ApiResponse({ status: 200, description: "Custom broken item deleted successfully" })
  @ApiResponse({ status: 404, description: "Custom broken item not found" })
  async remove(@Param("id", ParseIntPipe) id: number): Promise<SuccessResponse> {
    return this.customBrokenItemsService.remove(id);
  }
}
