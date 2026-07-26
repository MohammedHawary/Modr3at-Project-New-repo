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
import { TransferUnitResponseDto } from "./dtos/transfer-unit-response.dto.js";
import { TransferUnitsService } from "./transfer-units.service.js";
import {
  CreateTransferUnitDto,
  UpdateTransferUnitDto,
  BulkCreateTransferUnitDto,
} from "./dtos/transfer-unit.dto.js";
import { QueryTransferUnitDto } from "./dtos/query-transfer-unit.dto.js";

@ApiTags("Personnel - Transfer Units")
@Controller("personnel/transfer-units")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
export class TransferUnitsController {
  constructor(private readonly service: TransferUnitsService) {}

  @Get()
  @Roles("ADMIN", "PERSONNEL", "UNIT", "LEADER")
  @ApiOperation({ summary: "Get all transfer units" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({ name: "search", required: false, type: String })
  @ApiResponse({ status: 200, description: "Returns all transfer units" })
  findAll(
    @Pagination() pagination: PaginationParams,
    @Query() query: QueryTransferUnitDto,
  ): Promise<
    PaginatedResult<TransferUnitResponseDto> | TransferUnitResponseDto[]
  > {
    return this.service.findAll(
      pagination.page,
      pagination.limit,
      query.search,
    );
  }

  @Get("all")
  @Roles("ADMIN", "PERSONNEL", "UNIT", "LEADER")
  @ApiOperation({ summary: "Get all transfer units (no pagination)" })
  @ApiQuery({ name: "search", required: false, type: String })
  @ApiResponse({ status: 200, description: "Returns all transfer units" })
  findAllNoPagination(@Query("search") search?: string) {
    return this.service.findAllNoPagination(search);
  }

  @Get(":id")
  @Roles("ADMIN", "PERSONNEL", "UNIT", "LEADER")
  @ApiOperation({ summary: "Get a transfer unit by ID" })
  @ApiResponse({ status: 200, description: "Returns a transfer unit" })
  @ApiResponse({ status: 404, description: "Transfer unit not found" })
  findOne(@Param("id") id: number) {
    return this.service.findOne(id);
  }

  @Post()
  @Roles("ADMIN", "PERSONNEL")
  @ApiOperation({ summary: "Create a new transfer unit" })
  @ApiResponse({
    status: 201,
    description: "Transfer unit created successfully",
  })
  @ApiResponse({ status: 400, description: "Validation error" })
  create(@Body() dto: CreateTransferUnitDto) {
    return this.service.create(dto);
  }

  @Post("bulk")
  @Roles("ADMIN", "PERSONNEL")
  @ApiOperation({ summary: "Bulk create transfer units (skips duplicates)" })
  @ApiResponse({
    status: 201,
    description: "Transfer units created successfully",
  })
  @ApiResponse({ status: 400, description: "Validation error" })
  bulkCreate(@Body() dto: BulkCreateTransferUnitDto) {
    return this.service.bulkCreate(dto);
  }

  @Put(":id")
  @Roles("ADMIN", "PERSONNEL")
  @ApiOperation({ summary: "Update a transfer unit" })
  @ApiResponse({
    status: 200,
    description: "Transfer unit updated successfully",
  })
  @ApiResponse({ status: 404, description: "Transfer unit not found" })
  update(@Param("id") id: number, @Body() dto: UpdateTransferUnitDto) {
    return this.service.update(id, dto);
  }

  @Delete(":id")
  @Roles("ADMIN", "PERSONNEL")
  @ApiOperation({ summary: "Delete a transfer unit" })
  @ApiResponse({
    status: 200,
    description: "Transfer unit deleted successfully",
  })
  @ApiResponse({ status: 404, description: "Transfer unit not found" })
  delete(@Param("id") id: number) {
    return this.service.delete(id);
  }
}
