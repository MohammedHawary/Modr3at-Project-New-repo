import { Controller, Get, Param, Query, ParseIntPipe, UseGuards } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse, ApiQuery, ApiBearerAuth } from "@nestjs/swagger";
import { JwtAuthGuard } from "@/modules/auth/guards/jwt-auth.guard.js";
import { RolesGuard } from "@/modules/auth/guards/roles.guard.js";
import { Roles } from "@/modules/auth/decorators/roles.decorator.js";
import { Pagination } from "@/common/decorators/pagination.decorator.js";
import type { PaginationParams } from "@/common/decorators/pagination.decorator.js";
import { PaginatedResult } from "@/common/utils/pagination.js";
import { MedicalVisitsService } from "@/modules/medical-visits/medical-visits.service.js";
import { MedicalVisitResponseDto } from "@/modules/medical-visits/dtos/medical-visit-response.dto.js";

@ApiTags("Unit - Medical Visits")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller("unit/medical-visits")
export class UnitMedicalVisitsController {
  constructor(private readonly medicalVisitsService: MedicalVisitsService) {}

  @Get()
  @Roles("ADMIN", "UNIT")
  @ApiOperation({ summary: "Get medical visits (read-only)" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({ name: "soldierId", required: false, type: String })
  @ApiResponse({
    status: 200,
    description: "Returns medical visits",
  })
  async findAll(
    @Pagination() pagination: PaginationParams,
    @Query("soldierId") soldierId?: number,
  ): Promise<PaginatedResult<MedicalVisitResponseDto>> {
    return this.medicalVisitsService.findAll(pagination.page, pagination.limit, soldierId);
  }

  @Get(":id")
  @Roles("ADMIN", "UNIT")
  @ApiOperation({ summary: "Get a medical visit by ID (read-only)" })
  @ApiResponse({
    status: 200,
    description: "Returns a medical visit",
    type: MedicalVisitResponseDto,
  })
  @ApiResponse({ status: 404, description: "Medical visit not found" })
  async findOne(@Param("id", ParseIntPipe) id: number): Promise<MedicalVisitResponseDto> {
    return this.medicalVisitsService.findOne(id);
  }
}
