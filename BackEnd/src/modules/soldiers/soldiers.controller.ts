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
  ParseArrayPipe,
  Req,
  UseGuards,
} from "@nestjs/common";
import type { Request } from "express";
import {
  ApiTags,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiBearerAuth,
} from "@nestjs/swagger";
import { JwtAuthGuard } from "@/modules/auth/guards/jwt-auth.guard.js";
import { RolesGuard } from "@/modules/auth/guards/roles.guard.js";
import { UnitScopeGuard } from "@/modules/auth/guards/unit-scope.guard.js";
import { Roles } from "@/modules/auth/decorators/roles.decorator.js";
import { CurrentUser } from "@/modules/auth/decorators/current-user.decorator.js";
import { Pagination } from "@/common/decorators/pagination.decorator.js";
import type { PaginationParams } from "@/common/decorators/pagination.decorator.js";
import { SoldiersService } from "./soldiers.service.js";
import type { SoldierFilters } from "./types/soldiers.types.js";
import {
  CreateSoldierDto,
  UpdateSoldierDto,
  BulkCreateSoldierEntryDto,
  BulkUpdateSoldierDto,
  BulkHousingDto,
  BulkUpdateResponseDto,
} from "./dtos/soldier.dto.js";
import { SoldierResponseDto } from "./dtos/soldier-response.dto.js";
import { BulkAttendanceDto } from "./dtos/bulk-attendance.dto.js";
import type {
  SuccessResponse,
  SuccessWithUpdatedCountResponse,
  SuccessWithUpdatedResponse,
} from "@/common/types/api-response.types.js";
import {
  Religion,
  MaritalStatus,
  EconomicStatus,
  Qualification,
  Government,
} from "@/generated/prisma/enums.js";

type AuthenticatedUser = {
  id: number;
  role: string;
  userType: "SYSTEM" | "UNIT";
  unitId: number | null;
};

@ApiTags("Soldiers")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, UnitScopeGuard)
@Controller("soldiers")
export class SoldiersController {
  constructor(private readonly soldiersService: SoldiersService) {}

  @Get()
  @ApiOperation({ summary: "Get all soldiers (role-based filtering)" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({ name: "search", required: false, type: String })
  @ApiQuery({ name: "unitId", required: false, type: String })
  @ApiQuery({ name: "subUnitId", required: false, type: String })
  @ApiQuery({ name: "barracksId", required: false, type: String })
  @ApiQuery({ name: "housingStatus", required: false, enum: ["housed", "unhoused"] })
  @ApiQuery({ name: "phaseId", required: false, type: String })
  @ApiQuery({
    name: "attendanceTypeId",
    required: false,
    type: Number,
  })
  @ApiQuery({
    name: "subAttendanceTypeId",
    required: false,
    type: Number,
  })
  @ApiQuery({
    name: "religion",
    required: false,
    enum: Religion,
    enumName: "Religion",
  })
  @ApiQuery({
    name: "maritalStatus",
    required: false,
    enum: MaritalStatus,
    enumName: "MaritalStatus",
  })
  @ApiQuery({
    name: "economicStatus",
    required: false,
    enum: EconomicStatus,
    enumName: "EconomicStatus",
  })
  @ApiQuery({ name: "governorate", required: false, enum: Government, enumName: "Government" })
  @ApiQuery({ name: "qualification", required: false, enum: Qualification, enumName: "Qualification" })
  @ApiQuery({ name: "weapon", required: false, type: String })
  @ApiQuery({ name: "transferUnit", required: false, type: String })
  @ApiQuery({ name: "serumType", required: false, type: String })
  @ApiQuery({ name: "serumStatus", required: false, enum: ["taken", "not_taken", "all"] })
  @ApiQuery({ name: "bloodDonationStatus", required: false, enum: ["donated", "not_donated", "all"] })
  @ApiQuery({ name: "sortBy", required: false })
  @ApiQuery({ name: "sortOrder", required: false })
  @ApiResponse({
    status: 200,
    description: "Returns soldiers filtered by role and query params",
    type: [SoldierResponseDto],
  })
  async findAll(
    @Req() req: Request & { user?: AuthenticatedUser },
    @Pagination() pagination: PaginationParams,
    @Query("search") search?: string,
    @Query("unitId") unitId?: number,
    @Query("subUnitId") subUnitId?: number,
    @Query("barracksId") barracksId?: number,
    @Query("housingStatus") housingStatus?: "housed" | "unhoused",
    @Query("phaseId") phaseId?: number,
    @Query("attendanceTypeId") attendanceTypeId?: number,
    @Query("subAttendanceTypeId") subAttendanceTypeId?: number,
    @Query("religion") religion?: Religion,
    @Query("maritalStatus") maritalStatus?: MaritalStatus,
    @Query("economicStatus") economicStatus?: EconomicStatus,
    @Query("governorate") governorate?: Government,
    @Query("qualification") qualification?: Qualification,
    @Query("weapon") weapon?: string,
    @Query("transferUnit") transferUnit?: string,
    @Query("serumType") serumType?: string,
    @Query("serumStatus") serumStatus?: "taken" | "not_taken" | "all",
    @Query("bloodDonationStatus") bloodDonationStatus?: "donated" | "not_donated" | "all",
    @Query("sortBy") sortBy?: "createdAt" | "name" | "militaryNumber",
    @Query("sortOrder") sortOrder?: "asc" | "desc",
    @CurrentUser() currentUser?: AuthenticatedUser,
  ) {
    const filters: SoldierFilters = {
      page: pagination.page,
      limit: pagination.limit,
      search,
      unitId,
      subUnitId,
      barracksId,
      housingStatus,
      phaseId,
      attendanceTypeId,
      subAttendanceTypeId,
      religion,
      maritalStatus,
      economicStatus,
      qualification,
      governorate,
      weapon,
      transferUnit,
      serumType,
      serumStatus,
      bloodDonationStatus,
      sortBy,
      sortOrder,
    };
    return this.soldiersService.findAll(filters, currentUser);
  }

  @Get("stats")
  @Roles("ADMIN", "UNIT", "VIEWER", "LEADER")
  @ApiOperation({ summary: "Get soldier statistics" })
  @ApiResponse({ status: 200, description: "Returns soldier statistics" })
  async getStats(@CurrentUser() currentUser?: AuthenticatedUser) {
    return this.soldiersService.getStats(currentUser);
  }

  @Get("unhoused")
  @ApiOperation({ summary: "Get all unhoused soldiers for housing flows" })
  @ApiQuery({ name: "search", required: false, type: String })
  @ApiQuery({ name: "unitId", required: false, type: String })
  @ApiQuery({ name: "phaseId", required: false, type: String })
  @ApiResponse({
    status: 200,
    description: "Returns all soldiers without barracks assignment",
    type: [SoldierResponseDto],
  })
  async findUnhoused(
    @Query("search") search?: string,
    @Query("unitId") unitId?: number,
    @Query("phaseId") phaseId?: number,
    @CurrentUser() currentUser?: AuthenticatedUser,
  ): Promise<SoldierResponseDto[]> {
    return this.soldiersService.findUnhoused({ search, unitId, phaseId }, currentUser);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get a soldier by ID" })
  @ApiResponse({
    status: 200,
    description: "Returns a soldier",
    type: SoldierResponseDto,
  })
  @ApiResponse({ status: 404, description: "Soldier not found" })
  async findOne(
    @Param("id", ParseIntPipe) id: number,
    @CurrentUser() currentUser?: AuthenticatedUser,
  ): Promise<SoldierResponseDto> {
    return this.soldiersService.findOne(id, currentUser);
  }

  @Post()
  @Roles("ADMIN", "PERSONNEL")
  @ApiOperation({ summary: "Create a new soldier (ADMIN, PERSONNEL only)" })
  @ApiResponse({
    status: 201,
    description: "Soldier created successfully",
  })
  @ApiResponse({ status: 400, description: "Validation error" })
  @ApiResponse({ status: 403, description: "Forbidden" })
  async create(@Body() dto: CreateSoldierDto) {
    return this.soldiersService.create(dto);
  }

  @Post("bulk")
  @Roles("ADMIN", "PERSONNEL")
  @ApiOperation({ summary: "Bulk create soldiers (ADMIN, PERSONNEL only)" })
  @ApiResponse({ status: 201, description: "Soldiers created successfully" })
  @ApiResponse({ status: 400, description: "Validation error or duplicate data" })
  @ApiResponse({ status: 403, description: "Forbidden" })
  async bulkCreate(@Body(new ParseArrayPipe({ items: BulkCreateSoldierEntryDto })) dtos: BulkCreateSoldierEntryDto[]) {
    return this.soldiersService.bulkCreate(dtos);
  }

  @Put(":id")
  @Roles("ADMIN", "PERSONNEL", "UNIT")
  @ApiOperation({ summary: "Update a soldier (ADMIN, PERSONNEL, UNIT only)" })
  @ApiResponse({
    status: 200,
    description: "Soldier updated successfully",
    type: SoldierResponseDto,
  })
  @ApiResponse({ status: 404, description: "Soldier not found" })
  @ApiResponse({ status: 400, description: "Military number already exists" })
  @ApiResponse({ status: 403, description: "Forbidden" })
  async update(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateSoldierDto,
    @CurrentUser() currentUser?: AuthenticatedUser,
  ): Promise<SoldierResponseDto> {
    return this.soldiersService.update(id, dto, currentUser);
  }

  @Delete(":id")
  @Roles("ADMIN", "PERSONNEL")
  @ApiOperation({ summary: "Delete a soldier (ADMIN, PERSONNEL only)" })
  @ApiResponse({ status: 200, description: "Soldier deleted successfully" })
  @ApiResponse({ status: 404, description: "Soldier not found" })
  @ApiResponse({ status: 403, description: "Forbidden" })
  async remove(
    @Param("id", ParseIntPipe) id: number,
    @CurrentUser() currentUser?: AuthenticatedUser,
  ): Promise<SuccessResponse> {
    await this.soldiersService.remove(id, currentUser);
    return { success: true };
  }

  @Post("bulk-update")
  @Roles("ADMIN", "PERSONNEL", "UNIT")
  @ApiOperation({
    summary: "Bulk update soldiers by registry number",
    description:
      "Each entry identifies a soldier by registryNumber and updates only the provided fields. Entries with no updatable fields or unknown registry numbers are silently skipped.",
  })
  @ApiResponse({
    status: 200,
    description: "Soldiers updated successfully",
    type: BulkUpdateResponseDto,
  })
  @ApiResponse({ status: 400, description: "Validation error" })
  @ApiResponse({ status: 403, description: "Forbidden" })
  async bulkUpdate(
    @Body() dto: BulkUpdateSoldierDto,
    @CurrentUser() currentUser?: AuthenticatedUser,
  ): Promise<SuccessWithUpdatedCountResponse> {
    return this.soldiersService.bulkUpdate(dto, currentUser);
  }

  @Post("bulk-housing")
  @Roles("ADMIN", "PERSONNEL", "UNIT")
  @ApiOperation({
    summary: "Bulk assign or clear housing for soldiers by IDs",
    description:
      "Assigns the same sub-unit and barracks to many soldiers at once. Send both fields as null to clear housing.",
  })
  @ApiResponse({
    status: 200,
    description: "Housing updated successfully",
    type: BulkUpdateResponseDto,
  })
  @ApiResponse({ status: 400, description: "Validation error or capacity exceeded" })
  @ApiResponse({ status: 403, description: "Forbidden" })
  async bulkHousing(
    @Body() dto: BulkHousingDto,
    @CurrentUser() currentUser?: AuthenticatedUser,
  ): Promise<SuccessWithUpdatedCountResponse> {
    return this.soldiersService.bulkHousing(dto, currentUser);
  }

  @Post("bulk-attendance")
  @Roles("ADMIN", "PERSONNEL")
  @ApiOperation({
    summary: "Bulk update attendance for soldiers (ADMIN, PERSONNEL only)",
  })
  @ApiResponse({ status: 200, description: "Attendance updated successfully" })
  @ApiResponse({ status: 400, description: "Soldier IDs array is required" })
  @ApiResponse({ status: 403, description: "Forbidden" })
  async bulkAttendance(
    @Body() dto: BulkAttendanceDto,
  ): Promise<SuccessWithUpdatedResponse> {
    return this.soldiersService.bulkAttendance(dto);
  }

}
