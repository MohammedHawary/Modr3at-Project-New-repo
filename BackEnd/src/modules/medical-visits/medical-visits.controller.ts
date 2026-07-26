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
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from "@nestjs/swagger";
import { JwtAuthGuard } from "@/modules/auth/guards/jwt-auth.guard.js";
import { RolesGuard } from "@/modules/auth/guards/roles.guard.js";
import { Roles } from "@/modules/auth/decorators/roles.decorator.js";
import { Pagination } from "@/common/decorators/pagination.decorator.js";
import type { PaginationParams } from "@/common/decorators/pagination.decorator.js";
import { PaginatedResult } from "@/common/utils/pagination.js";
import { MedicalVisitsService } from "./medical-visits.service.js";
import { CreateMedicalVisitDto, QueryMedicalStatisticsDto, QueryMedicalVisitDto, UpdateMedicalVisitDto } from "./dtos/medical-visit.dto.js";
import { MedicalVisitResponseDto } from "./dtos/medical-visit-response.dto.js";
import { MedicalStatisticsResponseDto } from "./dtos/medical-statistics-response.dto.js";
import type { SuccessResponse } from "@/common/types/api-response.types.js";

@ApiTags("Medical Visits")
@Controller("medical-visits")
@UseGuards(JwtAuthGuard, RolesGuard)
export class MedicalVisitsController {
  constructor(private readonly medicalVisitsService: MedicalVisitsService) {}

  @Get()
  @Roles("ADMIN", "MEDICAL", "SECURITY", "UNIT", "LEADER", "LEADER2", "PERSONNEL")
  @ApiOperation({ summary: "Get all medical visits (role-based access)" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({ name: "soldierId", required: false, type: String })
  @ApiQuery({ name: "startDate", required: false, type: String })
  @ApiQuery({ name: "endDate", required: false, type: String })
  @ApiQuery({ name: "unitId", required: false, type: String })
  @ApiQuery({ name: "phaseId", required: false, type: String })
  @ApiQuery({ name: "clinic", required: false, type: String })
  @ApiQuery({ name: "resultStatus", required: false, type: String })
  @ApiQuery({ name: "search", required: false, type: String })
  @ApiResponse({
    status: 200,
    description: "Returns medical visits filtered by role and query params",
  })
  async findAll(
    @Pagination() pagination: PaginationParams,
    @Query() query: QueryMedicalVisitDto,
  ): Promise<PaginatedResult<MedicalVisitResponseDto>> {
    return this.medicalVisitsService.findAll(
      pagination.page,
      pagination.limit,
      query.soldierId,
      query.startDate,
      query.endDate,
      query.unitId,
      query.phaseId,
      query.clinic,
      query.resultStatus,
      query.search,
    );
  }

  @Get("statistics")
  @Roles("ADMIN", "MEDICAL", "SECURITY", "UNIT", "LEADER", "LEADER2", "PERSONNEL")
  @ApiOperation({ summary: "Get medical statistics for the selected phase" })
  @ApiQuery({ name: "phaseId", required: false, type: Number })
  @ApiResponse({
    status: 200,
    description: "Returns medical statistics",
    type: MedicalStatisticsResponseDto,
  })
  async statistics(@Query() query: QueryMedicalStatisticsDto): Promise<MedicalStatisticsResponseDto> {
    return this.medicalVisitsService.getStatistics(query.phaseId);
  }

  @Get(":id")
  @Roles("ADMIN", "MEDICAL", "SECURITY", "UNIT", "LEADER", "LEADER2", "PERSONNEL")
  @ApiOperation({ summary: "Get a medical visit by ID" })
  @ApiResponse({
    status: 200,
    description: "Returns a medical visit",
    type: MedicalVisitResponseDto,
  })
  @ApiResponse({ status: 404, description: "Medical visit not found" })
  async findOne(@Param("id", ParseIntPipe) id: number): Promise<MedicalVisitResponseDto> {
    return this.medicalVisitsService.findOne(id);
  }

  @Post()
  @Roles("ADMIN", "MEDICAL")
  @ApiOperation({ summary: "Create a new medical visit (ADMIN, MEDICAL only)" })
  @ApiResponse({
    status: 201,
    description: "Medical visit created successfully",
    type: MedicalVisitResponseDto,
  })
  @ApiResponse({ status: 400, description: "Validation error" })
  @ApiResponse({ status: 403, description: "Forbidden" })
  async create(@Body() dto: CreateMedicalVisitDto): Promise<MedicalVisitResponseDto> {
    return this.medicalVisitsService.create(dto);
  }

  @Put(":id")
  @Roles("ADMIN", "MEDICAL")
  @ApiOperation({ summary: "Update a medical visit (ADMIN, MEDICAL only)" })
  @ApiResponse({
    status: 200,
    description: "Medical visit updated successfully",
    type: MedicalVisitResponseDto,
  })
  @ApiResponse({ status: 404, description: "Medical visit not found" })
  @ApiResponse({ status: 403, description: "Forbidden" })
  async update(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateMedicalVisitDto,
  ): Promise<MedicalVisitResponseDto> {
    return this.medicalVisitsService.update(id, dto);
  }

  @Delete(":id")
  @Roles("ADMIN", "MEDICAL")
  @ApiOperation({ summary: "Delete a medical visit (ADMIN, MEDICAL only)" })
  @ApiResponse({
    status: 200,
    description: "Medical visit deleted successfully",
  })
  @ApiResponse({ status: 404, description: "Medical visit not found" })
  @ApiResponse({ status: 403, description: "Forbidden" })
  async remove(@Param("id", ParseIntPipe) id: number): Promise<SuccessResponse> {
    return this.medicalVisitsService.remove(id);
  }
}
