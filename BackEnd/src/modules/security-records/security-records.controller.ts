import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Put,
  Query,
  ParseIntPipe,
  UseGuards,
} from "@nestjs/common";
import { Government } from "@/generated/prisma/enums.js";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiQuery,
  ApiParam,
  ApiBearerAuth,
} from "@nestjs/swagger";
import { JwtAuthGuard } from "@/modules/auth/guards/jwt-auth.guard.js";
import { RolesGuard } from "@/modules/auth/guards/roles.guard.js";
import { Roles } from "@/modules/auth/decorators/roles.decorator.js";
import { Pagination } from "@/common/decorators/pagination.decorator.js";
import type { PaginationParams } from "@/common/decorators/pagination.decorator.js";
import { PaginatedResult } from "@/common/utils/pagination.js";
import { SecurityRecordsService } from "./security-records.service.js";
import { UpdateSecurityRecordDto } from "./dtos/security-record.dto.js";
import { SecurityRecordResponseDto } from "./dtos/security-record-response.dto.js";
import { QuerySecuritySoldiersSummaryDto } from "./dtos/query-security-soldiers-summary.dto.js";
import { SecuritySoldiersSummaryResponseDto } from "./dtos/security-soldiers-summary-response.dto.js";
import { SecurityStatus } from "@/generated/prisma/client.js";
import type { SuccessResponse } from "@/common/types/api-response.types.js";

@ApiTags("Security - Records")
@Controller("security/records")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
export class SecurityRecordsController {
  constructor(private readonly securityRecordsService: SecurityRecordsService) {}

  @Get()
  @Roles("ADMIN", "SECURITY", "LEADER")
  @ApiOperation({ summary: "Get all security records" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({ name: "soldierId", required: false, type: String })
  @ApiQuery({ name: "status", required: false, enum: SecurityStatus, enumName: "SecurityStatus" })
  @ApiQuery({ name: "unitId", required: false, type: String })
  @ApiQuery({ name: "governorate", required: false, enum: Government, enumName: "Government" })
  @ApiResponse({
    status: 200,
    description: "Returns all security records",
  })
  async findAll(
    @Pagination() pagination: PaginationParams,
    @Query("soldierId") soldierId?: number,
    @Query("status") status?: SecurityStatus,
    @Query("unitId") unitId?: number,
    @Query("governorate") governorate?: Government,
  ): Promise<PaginatedResult<SecurityRecordResponseDto>> {
    return this.securityRecordsService.findAll(
      pagination.page,
      pagination.limit,
      soldierId,
      status,
      unitId,
      governorate,
    );
  }

  @Get("soldiers-summary")
  @Roles("ADMIN", "SECURITY", "LEADER")
  @ApiOperation({ summary: "Get paginated security soldiers summary for a phase" })
  @ApiQuery({ name: "phaseId", required: true, type: Number })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({ name: "search", required: false, type: String })
  @ApiQuery({ name: "unitId", required: false, type: Number })
  @ApiQuery({ name: "status", required: false, enum: SecurityStatus, enumName: "SecurityStatus" })
  @ApiQuery({ name: "governorate", required: false, enum: Government, enumName: "Government" })
  @ApiResponse({
    status: 200,
    description: "Returns phase-wide security stats and paginated soldier summary rows",
    type: SecuritySoldiersSummaryResponseDto,
  })
  async getSoldiersSummary(
    @Query() query: QuerySecuritySoldiersSummaryDto,
  ): Promise<SecuritySoldiersSummaryResponseDto> {
    return this.securityRecordsService.getSoldiersSummary(query);
  }

  @Get(":soldierId")
  @Roles("ADMIN", "SECURITY", "LEADER")
  @ApiOperation({ summary: "Get a security record by soldier ID" })
  @ApiParam({ name: "soldierId", type: String })
  @ApiResponse({
    status: 200,
    description: "Returns a security record",
    type: SecurityRecordResponseDto,
  })
  @ApiResponse({ status: 404, description: "Security record not found" })
  async findOne(
    @Param("soldierId", ParseIntPipe) soldierId: number,
  ): Promise<SecurityRecordResponseDto> {
    return this.securityRecordsService.findOne(soldierId);
  }

  @Put(":soldierId")
  @Roles("ADMIN", "SECURITY")
  @ApiOperation({ summary: "Update a security record (upsert status)" })
  @ApiParam({ name: "soldierId", type: String })
  @ApiResponse({
    status: 200,
    description: "Security record updated successfully",
    type: SecurityRecordResponseDto,
  })
  @ApiResponse({
    status: 201,
    description: "Security record created successfully",
    type: SecurityRecordResponseDto,
  })
  @ApiResponse({ status: 404, description: "Soldier not found" })
  async update(
    @Param("soldierId", ParseIntPipe) soldierId: number,
    @Body() dto: UpdateSecurityRecordDto,
  ): Promise<SecurityRecordResponseDto> {
    return this.securityRecordsService.update(soldierId, dto, "current-user");
  }

  @Delete(":soldierId")
  @Roles("ADMIN")
  @ApiOperation({ summary: "Delete a security record" })
  @ApiParam({ name: "soldierId", type: String })
  @ApiResponse({
    status: 200,
    description: "Security record deleted successfully",
  })
  @ApiResponse({ status: 404, description: "Security record not found" })
  async remove(@Param("soldierId", ParseIntPipe) soldierId: number): Promise<SuccessResponse> {
    return this.securityRecordsService.remove(soldierId);
  }
}
