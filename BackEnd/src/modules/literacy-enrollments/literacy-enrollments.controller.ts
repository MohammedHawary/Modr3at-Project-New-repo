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
import { LiteracyEnrollmentsService } from "./literacy-enrollments.service.js";
import {
  CreateLiteracyEnrollmentDto,
  UpdateEnrollmentStatusDto,
  UpdateEnrollmentLevelsDto,
} from "./dtos/enrollment.dto.js";

@ApiTags("Literacy Enrollments")
@Controller("literacy-enrollments")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
export class LiteracyEnrollmentsController {
  constructor(private readonly service: LiteracyEnrollmentsService) {}

  @Get()
  @Roles("ADMIN", "LITERACY", "LEADER")
  @ApiOperation({ summary: "Get all enrollments" })
  @ApiQuery({ name: "soldierId", required: false, type: String })
  @ApiQuery({ name: "courseId", required: false, type: String })
  @ApiQuery({ name: "status", required: false, type: String })
  async findAll(
    @Query("soldierId") soldierId?: number,
    @Query("courseId") courseId?: number,
    @Query("status") status?: string,
  ) {
    return this.service.findAll(soldierId, courseId, status);
  }

  @Get(":id")
  @Roles("ADMIN", "LITERACY", "LEADER")
  @ApiOperation({ summary: "Get an enrollment by ID" })
  @ApiResponse({ status: 200, description: "Returns an enrollment" })
  @ApiResponse({ status: 404, description: "Enrollment not found" })
  async findOne(@Param("id", ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Post()
  @Roles("ADMIN", "LITERACY")
  @ApiOperation({ summary: "Enroll a soldier in a literacy course" })
  @ApiResponse({ status: 201, description: "Enrollment created successfully" })
  @ApiResponse({ status: 400, description: "Validation error" })
  @ApiResponse({ status: 409, description: "Soldier already enrolled in this course" })
  async create(@Body() dto: CreateLiteracyEnrollmentDto) {
    return this.service.create(dto);
  }

  @Put(":id/status")
  @Roles("ADMIN", "LITERACY")
  @ApiOperation({ summary: "Update enrollment status" })
  @ApiResponse({ status: 200, description: "Enrollment status updated successfully" })
  @ApiResponse({ status: 400, description: "Validation error" })
  @ApiResponse({ status: 404, description: "Enrollment not found" })
  async updateStatus(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateEnrollmentStatusDto,
  ) {
    return this.service.updateStatus(id, dto);
  }

  @Put(":id/levels")
  @Roles("ADMIN", "LITERACY")
  @ApiOperation({ summary: "Update enrollment levels" })
  @ApiResponse({ status: 200, description: "Enrollment levels updated successfully" })
  @ApiResponse({ status: 404, description: "Enrollment not found" })
  async updateLevels(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateEnrollmentLevelsDto,
  ) {
    return this.service.updateLevels(id, dto);
  }

  @Delete(":id")
  @Roles("ADMIN", "LITERACY")
  @ApiOperation({ summary: "Delete an enrollment (cascade)" })
  @ApiResponse({ status: 200, description: "Enrollment deleted successfully" })
  @ApiResponse({ status: 404, description: "Enrollment not found" })
  async remove(@Param("id", ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
