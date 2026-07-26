import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  ParseIntPipe,
  UseGuards,
} from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from "@nestjs/swagger";
import { JwtAuthGuard } from "@/modules/auth/guards/jwt-auth.guard.js";
import { RolesGuard } from "@/modules/auth/guards/roles.guard.js";
import { Roles } from "@/modules/auth/decorators/roles.decorator.js";
import { Pagination } from "@/common/decorators/pagination.decorator.js";
import type { PaginationParams } from "@/common/decorators/pagination.decorator.js";
import { PaginatedResult } from "@/common/utils/pagination.js";
import { SerumRecordsService } from "./serum-records.service.js";
import { CreateSerumRecordDto, UpdateSerumRecordDto } from "./dtos/serum-record.dto.js";
import { SerumRecordResponseDto } from "./dtos/serum-record-response.dto.js";
import type { SuccessResponse } from "@/common/types/api-response.types.js";

@ApiTags("Medical - Serum")
@Controller("medical/serum")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
export class SerumRecordsController {
  constructor(private readonly serumRecordsService: SerumRecordsService) {}

  @Get()
  @Roles("ADMIN", "MEDICAL", "LEADER")
  @ApiOperation({ summary: "Get all serum records" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiResponse({ status: 200, description: "Returns all serum records" })
  async findAll(
    @Pagination() pagination: PaginationParams,
  ): Promise<PaginatedResult<SerumRecordResponseDto>> {
    return this.serumRecordsService.findAll(pagination.page, pagination.limit);
  }

  @Get(":id")
  @Roles("ADMIN", "MEDICAL", "LEADER")
  @ApiOperation({ summary: "Get a serum record by ID" })
  @ApiResponse({ status: 200, description: "Returns a serum record", type: SerumRecordResponseDto })
  @ApiResponse({ status: 404, description: "Serum record not found" })
  async findOne(@Param("id", ParseIntPipe) id: number): Promise<SerumRecordResponseDto> {
    return this.serumRecordsService.findOne(id);
  }

  @Post()
  @Roles("ADMIN", "MEDICAL")
  @ApiOperation({ summary: "Create a new serum record" })
  @ApiResponse({
    status: 201,
    description: "Serum record created successfully",
    type: SerumRecordResponseDto,
  })
  @ApiResponse({ status: 400, description: "Validation error" })
  async create(@Body() dto: CreateSerumRecordDto): Promise<SerumRecordResponseDto> {
    return this.serumRecordsService.create(dto);
  }

  @Put(":id")
  @Roles("ADMIN", "MEDICAL")
  @ApiOperation({ summary: "Update a serum record" })
  @ApiResponse({
    status: 200,
    description: "Serum record updated successfully",
    type: SerumRecordResponseDto,
  })
  @ApiResponse({ status: 404, description: "Serum record not found" })
  async update(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateSerumRecordDto,
  ): Promise<SerumRecordResponseDto> {
    return this.serumRecordsService.update(id, dto);
  }

  @Delete(":id")
  @Roles("ADMIN", "MEDICAL")
  @ApiOperation({ summary: "Delete a serum record" })
  @ApiResponse({ status: 200, description: "Serum record deleted successfully" })
  @ApiResponse({ status: 404, description: "Serum record not found" })
  async remove(@Param("id", ParseIntPipe) id: number): Promise<SuccessResponse> {
    return this.serumRecordsService.remove(id);
  }
}
