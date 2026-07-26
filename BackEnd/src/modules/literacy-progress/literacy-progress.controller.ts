import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse, ApiQuery, ApiBearerAuth } from "@nestjs/swagger";
import { JwtAuthGuard } from "@/modules/auth/guards/jwt-auth.guard.js";
import { RolesGuard } from "@/modules/auth/guards/roles.guard.js";
import { Roles } from "@/modules/auth/decorators/roles.decorator.js";
import { LiteracyProgressService } from "./literacy-progress.service.js";
import { CreateLiteracyProgressDto, UpdateLiteracyProgressDto } from "./dtos/progress.dto.js";

@ApiTags("Literacy Progress")
@Controller("literacy-progress")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
export class LiteracyProgressController {
  constructor(private readonly service: LiteracyProgressService) {}

  @Get()
  @Roles("ADMIN", "LITERACY", "LEADER")
  @ApiOperation({ summary: "Get all literacy progress records" })
  @ApiQuery({ name: "enrollmentId", required: false, type: String })
  @ApiResponse({ status: 200, description: "Returns all literacy progress records" })
  findAll(@Query("enrollmentId") enrollmentId?: number) {
    return this.service.findAll(enrollmentId);
  }

  @Get(":id")
  @Roles("ADMIN", "LITERACY", "LEADER")
  @ApiOperation({ summary: "Get a literacy progress record by ID" })
  @ApiResponse({ status: 200, description: "Returns a literacy progress record" })
  @ApiResponse({ status: 404, description: "Literacy progress not found" })
  findOne(@Param("id") id: number) {
    return this.service.findOne(id);
  }

  @Post()
  @Roles("ADMIN", "LITERACY")
  @ApiOperation({ summary: "Create a new literacy progress record" })
  @ApiResponse({ status: 201, description: "Literacy progress created successfully" })
  @ApiResponse({ status: 400, description: "Validation error" })
  create(@Body() dto: CreateLiteracyProgressDto) {
    return this.service.create(dto);
  }

  @Put(":id")
  @Roles("ADMIN", "LITERACY")
  @ApiOperation({ summary: "Update a literacy progress record" })
  @ApiResponse({ status: 200, description: "Literacy progress updated successfully" })
  @ApiResponse({ status: 404, description: "Literacy progress not found" })
  update(@Param("id") id: number, @Body() dto: UpdateLiteracyProgressDto) {
    return this.service.update(id, dto);
  }

  @Delete(":id")
  @Roles("ADMIN", "LITERACY")
  @ApiOperation({ summary: "Delete a literacy progress record" })
  @ApiResponse({ status: 200, description: "Literacy progress deleted successfully" })
  @ApiResponse({ status: 404, description: "Literacy progress not found" })
  delete(@Param("id") id: number) {
    return this.service.delete(id);
  }
}
