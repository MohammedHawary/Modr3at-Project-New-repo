import { Controller, Get, Param, Query, ParseIntPipe, UseGuards } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse, ApiQuery, ApiBearerAuth } from "@nestjs/swagger";
import { JwtAuthGuard } from "@/modules/auth/guards/jwt-auth.guard.js";
import { RolesGuard } from "@/modules/auth/guards/roles.guard.js";
import { ReadonlyGuard } from "@/modules/auth/guards/readonly.guard.js";
import { Roles } from "@/modules/auth/decorators/roles.decorator.js";
import { Pagination } from "@/common/decorators/pagination.decorator.js";
import type { PaginationParams } from "@/common/decorators/pagination.decorator.js";
import { PaginatedResult } from "@/common/utils/pagination.js";
import { SoldiersService } from "@/modules/soldiers/soldiers.service.js";
import { SoldierResponseDto } from "@/modules/soldiers/dtos/soldier-response.dto.js";
import { UnitsService } from "@/modules/units/units.service.js";
import { UnitResponseDto } from "@/modules/units/dtos/unit-response.dto.js";
import { MedicalVisitsService } from "@/modules/medical-visits/medical-visits.service.js";
import { MedicalVisitResponseDto } from "@/modules/medical-visits/dtos/medical-visit-response.dto.js";
import { DismissalRecordsService } from "@/modules/dismissal-records/dismissal-records.service.js";
import { DismissalRecordResponseDto } from "@/modules/dismissal-records/dtos/dismissal-record-response.dto.js";
import { SerumRecordsService } from "@/modules/serum-records/serum-records.service.js";
import { SerumRecordResponseDto } from "@/modules/serum-records/dtos/serum-record-response.dto.js";
import { BloodDonationRecordsService } from "@/modules/blood-donation-records/blood-donation-records.service.js";
import { BloodDonationRecordResponseDto } from "@/modules/blood-donation-records/dtos/blood-donation-record-response.dto.js";
import { SecurityRecordsService } from "@/modules/security-records/security-records.service.js";
import { SecurityRecordResponseDto } from "@/modules/security-records/dtos/security-record-response.dto.js";
import { FitnessTestsService } from "@/modules/fitness-tests/fitness-tests.service.js";
import { FitnessTestResponseDto } from "@/modules/fitness-tests/dtos/fitness-test-response.dto.js";
import { ShootingTestsService } from "@/modules/shooting-tests/shooting-tests.service.js";
import { ShootingTestResponseDto } from "@/modules/shooting-tests/dtos/shooting-test-response.dto.js";
import { ShootingTypesService } from "@/modules/shooting-types/shooting-types.service.js";
import { ShootingTypeResponseDto } from "@/modules/shooting-types/dtos/shooting-type-response.dto.js";
import { BarracksService } from "@/modules/barracks/barracks.service.js";
import { BarracksResponseDto } from "@/modules/barracks/dtos/barracks-response.dto.js";
import { BathroomsService } from "@/modules/bathrooms/bathrooms.service.js";
import { BathroomResponseDto } from "@/modules/bathrooms/dtos/bathroom-response.dto.js";
import { CustomBrokenItemsService } from "@/modules/custom-broken-items/custom-broken-items.service.js";
import { CustomBrokenItemResponseDto } from "@/modules/custom-broken-items/dtos/custom-broken-item-response.dto.js";
import { PunishmentRecordsService } from "@/modules/punishment-records/punishment-records.service.js";
import { PunishmentRecordResponseDto } from "@/modules/punishment-records/dtos/punishment-record-response.dto.js";
import { PunishmentTypesService } from "@/modules/punishment-types/punishment-types.service.js";
import { PunishmentTypeResponseDto } from "@/modules/punishment-types/dtos/punishment-type-response.dto.js";
import { AttendanceTypesService } from "@/modules/attendance-types/attendance-types.service.js";
import { AttendanceTypeResponseDto } from "@/modules/attendance-types/dtos/attendance-type-response.dto.js";
import { LiteracyCoursesService } from "@/modules/literacy-courses/literacy-courses.service.js";
import { LiteracyCourseResponseDto } from "@/modules/literacy-courses/dtos/course-response.dto.js";
import { LiteracyEnrollmentsService } from "@/modules/literacy-enrollments/literacy-enrollments.service.js";
import { LiteracyProgressService } from "@/modules/literacy-progress/literacy-progress.service.js";
import { PrismaService } from "@/common/db/prisma.service.js";
import { DashboardMedicalService } from "./dashboard-medical.service.js";
import { QueryDashboardMedicalHistoryDto, QueryDashboardMedicalSummaryDto } from "./dtos/query-dashboard-medical.dto.js";
import { DashboardMedicalHistoryDto, DashboardMedicalSummaryRowDto } from "./dtos/dashboard-medical-response.dto.js";

@ApiTags("Dashboard")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, ReadonlyGuard)
@Controller("dashboard")
export class DashboardController {
  constructor(
    private readonly soldiersService: SoldiersService,
    private readonly unitsService: UnitsService,
    private readonly medicalVisitsService: MedicalVisitsService,
    private readonly dismissalRecordsService: DismissalRecordsService,
    private readonly serumRecordsService: SerumRecordsService,
    private readonly bloodDonationRecordsService: BloodDonationRecordsService,
    private readonly securityRecordsService: SecurityRecordsService,
    private readonly fitnessTestsService: FitnessTestsService,
    private readonly shootingTestsService: ShootingTestsService,
    private readonly shootingTypesService: ShootingTypesService,
    private readonly barracksService: BarracksService,
    private readonly bathroomsService: BathroomsService,
    private readonly customBrokenItemsService: CustomBrokenItemsService,
    private readonly punishmentRecordsService: PunishmentRecordsService,
    private readonly punishmentTypesService: PunishmentTypesService,
    private readonly attendanceTypesService: AttendanceTypesService,
    private readonly literacyCoursesService: LiteracyCoursesService,
    private readonly literacyEnrollmentsService: LiteracyEnrollmentsService,
    private readonly literacyProgressService: LiteracyProgressService,
    private readonly prisma: PrismaService,
    private readonly dashboardMedicalService: DashboardMedicalService,
  ) {}

  @Get()
  @Roles("LEADER", "LEADER2")
  @ApiOperation({ summary: "Get dashboard overview (LEADER, LEADER2)" })
  @ApiResponse({ status: 200, description: "Returns dashboard summary" })
  async getDashboard() {
    return { message: "Dashboard endpoint - use specific endpoints for data" };
  }

  @Get("soldiers")
  @Roles("LEADER", "LEADER2")
  @ApiOperation({ summary: "Get all soldiers (read-only)" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiResponse({ status: 200, description: "Returns all soldiers" })
  async findAllSoldiers(
    @Pagination() pagination: PaginationParams,
  ): Promise<PaginatedResult<SoldierResponseDto>> {
    return this.soldiersService.findAll({
      page: pagination.page,
      limit: pagination.limit,
    });
  }

  @Get("soldiers/:id")
  @Roles("LEADER", "LEADER2")
  @ApiOperation({ summary: "Get a soldier by ID (read-only)" })
  @ApiResponse({
    status: 200,
    description: "Returns a soldier",
    type: SoldierResponseDto,
  })
  @ApiResponse({ status: 404, description: "Soldier not found" })
  async findOneSoldier(@Param("id", ParseIntPipe) id: number): Promise<SoldierResponseDto> {
    return this.soldiersService.findOne(id);
  }

  @Get("units")
  @Roles("LEADER", "LEADER2")
  @ApiOperation({ summary: "Get all units (read-only)" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiResponse({ status: 200, description: "Returns all units" })
  async findAllUnits(
    @Pagination() pagination: PaginationParams,
  ): Promise<PaginatedResult<UnitResponseDto>> {
    return this.unitsService.findAll(pagination.page, pagination.limit);
  }

  @Get("medical-visits")
  @Roles("LEADER", "LEADER2")
  @ApiOperation({ summary: "Get all medical visits (read-only)" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({ name: "soldierId", required: false, type: String })
  @ApiResponse({ status: 200, description: "Returns all medical visits" })
  async findAllMedicalVisits(
    @Pagination() pagination: PaginationParams,
    @Query("soldierId") soldierId?: number,
  ): Promise<PaginatedResult<MedicalVisitResponseDto>> {
    return this.medicalVisitsService.findAll(pagination.page, pagination.limit, soldierId);
  }

  @Get("medical-summary")
  @Roles("LEADER", "LEADER2", "MEDICAL")
  @ApiOperation({ summary: "Get aggregated medical summary per soldier" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({ name: "phaseId", required: false, type: Number })
  @ApiQuery({ name: "unitId", required: false, type: Number })
  @ApiQuery({ name: "clinic", required: false, enum: ["داخلية", "خارجية", "طوارئ", "لجنة عليا"] })
  @ApiQuery({ name: "specialty", required: false, type: String })
  @ApiQuery({ name: "hospital", required: false, type: String })
  @ApiQuery({ name: "resultStatus", required: false, enum: ["done", "pending"] })
  @ApiQuery({ name: "pendingClinic", required: false, enum: ["committee", "external"] })
  @ApiQuery({ name: "search", required: false, type: String })
  @ApiQuery({ name: "sortBy", required: false, enum: ["totalVisits", "name", "militaryNumber"] })
  @ApiQuery({ name: "sortOrder", required: false, enum: ["asc", "desc"] })
  @ApiResponse({ status: 200, description: "Returns aggregated medical summary" })
  async getMedicalSummary(
    @Pagination() pagination: PaginationParams,
    @Query() query: QueryDashboardMedicalSummaryDto,
  ): Promise<PaginatedResult<DashboardMedicalSummaryRowDto> & { stats: unknown }> {
    return this.dashboardMedicalService.getMedicalSummary(query, pagination);
  }

  @Get("medical-history/:soldierId")
  @Roles("LEADER", "LEADER2")
  @ApiOperation({ summary: "Get medical history for one soldier" })
  @ApiQuery({ name: "phaseId", required: false, type: Number })
  @ApiResponse({ status: 200, description: "Returns soldier medical history", type: DashboardMedicalHistoryDto })
  async getMedicalHistory(
    @Param("soldierId", ParseIntPipe) soldierId: number,
    @Query() query: QueryDashboardMedicalHistoryDto,
  ): Promise<DashboardMedicalHistoryDto> {
    return this.dashboardMedicalService.getMedicalHistory(soldierId, query);
  }

  @Get("dismissal-records")
  @Roles("LEADER", "LEADER2")
  @ApiOperation({ summary: "Get all dismissal records (read-only)" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({ name: "soldierId", required: false, type: String })
  @ApiResponse({ status: 200, description: "Returns all dismissal records" })
  async findAllDismissals(
    @Pagination() pagination: PaginationParams,
    @Query("soldierId") soldierId?: number,
  ): Promise<PaginatedResult<DismissalRecordResponseDto>> {
    return this.dismissalRecordsService.findAll(pagination.page, pagination.limit, soldierId);
  }

  @Get("serum-records")
  @Roles("LEADER", "LEADER2")
  @ApiOperation({ summary: "Get all serum records (read-only)" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiResponse({ status: 200, description: "Returns all serum records" })
  async findAllSerum(
    @Pagination() pagination: PaginationParams,
  ): Promise<PaginatedResult<SerumRecordResponseDto>> {
    return this.serumRecordsService.findAll(pagination.page, pagination.limit);
  }

  @Get("blood-donation-records")
  @Roles("LEADER", "LEADER2")
  @ApiOperation({ summary: "Get all blood donation records (read-only)" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiResponse({
    status: 200,
    description: "Returns all blood donation records",
  })
  async findAllBloodDonation(
    @Pagination() pagination: PaginationParams,
  ): Promise<PaginatedResult<BloodDonationRecordResponseDto>> {
    return this.bloodDonationRecordsService.findAll(pagination.page, pagination.limit);
  }

  @Get("security-records")
  @Roles("LEADER", "LEADER2")
  @ApiOperation({ summary: "Get all security records (read-only)" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({ name: "soldierId", required: false, type: String })
  @ApiResponse({ status: 200, description: "Returns all security records" })
  async findAllSecurityRecords(
    @Pagination() pagination: PaginationParams,
    @Query("soldierId") soldierId?: number,
  ): Promise<PaginatedResult<SecurityRecordResponseDto>> {
    return this.securityRecordsService.findAll(pagination.page, pagination.limit, soldierId);
  }

  @Get("fitness-tests")
  @Roles("LEADER", "LEADER2", "FITNESS")
  @ApiOperation({ summary: "Get all fitness tests (read-only)" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({ name: "soldierId", required: false, type: String })
  @ApiResponse({ status: 200, description: "Returns all fitness tests" })
  async findAllFitnessTests(
    @Pagination() pagination: PaginationParams,
    @Query("soldierId") soldierId?: number,
  ): Promise<PaginatedResult<FitnessTestResponseDto>> {
    return this.fitnessTestsService.findAll(
      pagination.page,
      pagination.limit,
      soldierId,
      false,
    ) as Promise<PaginatedResult<FitnessTestResponseDto>>;
  }

  @Get("shooting-tests")
  @Roles("LEADER", "LEADER2")
  @ApiOperation({ summary: "Get all shooting tests (read-only)" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({ name: "soldierId", required: false, type: String })
  @ApiQuery({ name: "shootingTypeId", required: false, type: String })
  @ApiQuery({ name: "search", required: false, type: String })
  @ApiQuery({ name: "dateFrom", required: false, type: String })
  @ApiQuery({ name: "dateTo", required: false, type: String })
  @ApiQuery({ name: "minScore", required: false, type: Number })
  @ApiQuery({ name: "maxScore", required: false, type: Number })
  @ApiQuery({
    name: "sortBy",
    required: false,
    enum: ["date", "score", "createdAt"],
  })
  @ApiQuery({ name: "sortOrder", required: false, enum: ["asc", "desc"] })
  @ApiResponse({
    status: 200,
    description: "Returns all shooting tests",
    type: [ShootingTestResponseDto],
  })
  async findAllShootingTests(
    @Pagination() pagination: PaginationParams,
    @Query("soldierId") soldierId?: number,
    @Query("shootingTypeId") shootingTypeId?: number,
    @Query("search") search?: string,
    @Query("dateFrom") dateFrom?: string,
    @Query("dateTo") dateTo?: string,
    @Query("minScore") minScore?: number,
    @Query("maxScore") maxScore?: number,
    @Query("sortBy") sortBy?: "date" | "score" | "createdAt",
    @Query("sortOrder") sortOrder?: "asc" | "desc",
  ): Promise<PaginatedResult<ShootingTestResponseDto>> {
    return this.shootingTestsService.findAll({
      page: pagination.page,
      limit: pagination.limit,
      soldierId,
      shootingTypeId,
      search,
      dateFrom,
      dateTo,
      minScore,
      maxScore,
      sortBy,
      sortOrder,
    });
  }

  @Get("shooting-types")
  @Roles("LEADER", "LEADER2")
  @ApiOperation({ summary: "Get all shooting types (read-only)" })
  @ApiResponse({
    status: 200,
    description: "Returns all shooting types",
    type: [ShootingTypeResponseDto],
  })
  async findAllShootingTypes(): Promise<ShootingTypeResponseDto[]> {
    return this.shootingTypesService.findAll();
  }

  @Get("barracks")
  @Roles("LEADER", "LEADER2")
  @ApiOperation({ summary: "Get all barracks (read-only)" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({ name: "subUnitId", required: false, type: String })
  @ApiResponse({ status: 200, description: "Returns all barracks" })
  async findAllBarracks(
    @Pagination() pagination: PaginationParams,
    @Query("subUnitId") subUnitId?: number,
  ): Promise<PaginatedResult<BarracksResponseDto>> {
    return this.barracksService.findAll(pagination.page, pagination.limit, subUnitId);
  }

  @Get("bathrooms")
  @Roles("LEADER", "LEADER2")
  @ApiOperation({ summary: "Get all bathrooms (read-only)" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({ name: "subUnitId", required: false, type: String })
  @ApiResponse({ status: 200, description: "Returns all bathrooms" })
  async findAllBathrooms(
    @Pagination() pagination: PaginationParams,
    @Query("subUnitId") subUnitId?: number,
  ): Promise<PaginatedResult<BathroomResponseDto>> {
    return this.bathroomsService.findAll(pagination.page, pagination.limit, subUnitId);
  }

  @Get("custom-broken-items")
  @Roles("LEADER", "LEADER2")
  @ApiOperation({ summary: "Get all custom broken items (read-only)" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({ name: "subUnitId", required: false, type: String })
  @ApiResponse({ status: 200, description: "Returns all custom broken items" })
  async findAllCustomBrokenItems(
    @Pagination() pagination: PaginationParams,
    @Query("subUnitId") subUnitId?: number,
  ): Promise<PaginatedResult<CustomBrokenItemResponseDto>> {
    return this.customBrokenItemsService.findAll(pagination.page, pagination.limit, subUnitId);
  }

  @Get("punishment-records")
  @Roles("LEADER", "LEADER2")
  @ApiOperation({ summary: "Get all punishment records (read-only)" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({ name: "soldierId", required: false, type: String })
  @ApiResponse({ status: 200, description: "Returns all punishment records" })
  async findAllPunishmentRecords(
    @Pagination() pagination: PaginationParams,
    @Query("soldierId") soldierId?: number,
  ): Promise<PaginatedResult<PunishmentRecordResponseDto>> {
    return this.punishmentRecordsService.findAll(pagination.page, pagination.limit, { soldierId });
  }

  @Get("punishment-types")
  @Roles("LEADER", "LEADER2")
  @ApiOperation({ summary: "Get all punishment types (read-only)" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiResponse({ status: 200, description: "Returns all punishment types" })
  async findAllPunishmentTypes(
    @Pagination() pagination: PaginationParams,
  ): Promise<PaginatedResult<PunishmentTypeResponseDto>> {
    return this.punishmentTypesService.findAll(pagination.page, pagination.limit);
  }

  @Get("attendance-types")
  @Roles("LEADER", "LEADER2")
  @ApiOperation({ summary: "Get all attendance types (read-only)" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiResponse({ status: 200, description: "Returns all attendance types" })
  async findAllAttendanceTypes(
    @Pagination() pagination: PaginationParams,
  ): Promise<PaginatedResult<AttendanceTypeResponseDto>> {
    return this.attendanceTypesService.findAll(pagination.page, pagination.limit);
  }

  @Get("literacy-courses")
  @Roles("LEADER", "LEADER2")
  @ApiOperation({ summary: "Get all literacy courses (read-only)" })
  @ApiResponse({
    status: 200,
    description: "Returns all literacy courses",
    type: [LiteracyCourseResponseDto],
  })
  async findAllLiteracyCourses(): Promise<LiteracyCourseResponseDto[]> {
    return this.literacyCoursesService.findAll();
  }

  @Get("literacy-enrollments")
  @Roles("LEADER", "LEADER2")
  @ApiOperation({ summary: "Get all literacy enrollments (read-only)" })
  @ApiQuery({ name: "soldierId", required: false, type: String })
  @ApiQuery({ name: "courseId", required: false, type: String })
  @ApiResponse({ status: 200, description: "Returns all literacy enrollments" })
  async findAllLiteracyEnrollments(
    @Query("soldierId") soldierId?: number,
    @Query("courseId") courseId?: number,
  ) {
    return this.literacyEnrollmentsService.findAll(soldierId, courseId);
  }

  @Get("literacy-progress")
  @Roles("LEADER", "LEADER2")
  @ApiOperation({ summary: "Get all literacy progress (read-only)" })
  @ApiQuery({ name: "enrollmentId", required: false, type: String })
  @ApiResponse({ status: 200, description: "Returns all literacy progress" })
  async findAllLiteracyProgress(@Query("enrollmentId") enrollmentId?: number) {
    return this.literacyProgressService.findAll(enrollmentId);
  }

  @Get("stats")
  @Roles("LEADER", "LEADER2")
  @ApiOperation({ summary: "Get aggregated dashboard statistics" })
  @ApiResponse({ status: 200, description: "Returns aggregated statistics" })
  async getStats() {
    const [
      totalSoldiers,
      totalUnits,
      totalMedicalVisits,
      totalFitnessTests,
      totalShootingTests,
      totalSecurityRecords,
      totalPunishmentRecords,
      totalLiteracyEnrollments,
      soldiersByAttendance,
      soldiersByUnit,
    ] = await Promise.all([
      this.prisma.soldier.count(),
      this.prisma.unit.count(),
      this.prisma.medicalVisit.count(),
      this.prisma.fitnessTest.count(),
      this.prisma.shootingTest.count(),
      this.prisma.securityRecord.count(),
      this.prisma.punishmentRecord.count(),
      this.prisma.literacyEnrollment.count(),
      this.prisma.soldier.groupBy({
        by: ["attendanceTypeId"],
        _count: true,
      }),
      this.prisma.soldier.groupBy({
        by: ["unitId"],
        _count: true,
      }),
    ]);

    return {
      totals: {
        soldiers: totalSoldiers,
        units: totalUnits,
        medicalVisits: totalMedicalVisits,
        fitnessTests: totalFitnessTests,
        shootingTests: totalShootingTests,
        securityRecords: totalSecurityRecords,
        punishmentRecords: totalPunishmentRecords,
        literacyEnrollments: totalLiteracyEnrollments,
      },
      soldiersByAttendance: soldiersByAttendance.map((g) => ({
        status: g.attendanceTypeId,
        count: g._count,
      })),
      soldiersByUnit: soldiersByUnit.map((g) => ({
        unitId: g.unitId,
        count: g._count,
      })),
    };
  }
}
