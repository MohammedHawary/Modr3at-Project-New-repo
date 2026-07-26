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
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from "@nestjs/swagger";
import { JwtAuthGuard } from "@/modules/auth/guards/jwt-auth.guard.js";
import { RolesGuard } from "@/modules/auth/guards/roles.guard.js";
import { Roles } from "@/modules/auth/decorators/roles.decorator.js";
import { LiteracyCoursesService } from "./literacy-courses.service.js";
import { CreateLiteracyCourseDto, UpdateLiteracyCourseDto } from "./dtos/course.dto.js";
import { LiteracyCourseResponseDto } from "./dtos/course-response.dto.js";

@ApiTags("Literacy Courses")
@Controller("literacy-courses")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
export class LiteracyCoursesController {
  constructor(private readonly service: LiteracyCoursesService) {}

  @Get()
  @Roles("ADMIN", "LITERACY", "LEADER")
  @ApiOperation({ summary: "Get all literacy courses" })
  @ApiResponse({
    status: 200,
    description: "Returns all literacy courses",
    type: [LiteracyCourseResponseDto],
  })
  async findAll() {
    return this.service.findAll();
  }

  @Get(":id")
  @Roles("ADMIN", "LITERACY", "LEADER")
  @ApiOperation({ summary: "Get a literacy course by ID" })
  @ApiResponse({
    status: 200,
    description: "Returns a literacy course",
    type: LiteracyCourseResponseDto,
  })
  @ApiResponse({ status: 404, description: "Literacy course not found" })
  async findOne(@Param("id", ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Post()
  @Roles("ADMIN", "LITERACY")
  @ApiOperation({ summary: "Create a literacy course" })
  @ApiResponse({
    status: 201,
    description: "Literacy course created successfully",
    type: LiteracyCourseResponseDto,
  })
  @ApiResponse({ status: 400, description: "Validation error" })
  async create(@Body() dto: CreateLiteracyCourseDto) {
    return this.service.create(dto);
  }

  @Put(":id")
  @Roles("ADMIN", "LITERACY")
  @ApiOperation({ summary: "Update a literacy course" })
  @ApiResponse({
    status: 200,
    description: "Literacy course updated successfully",
    type: LiteracyCourseResponseDto,
  })
  @ApiResponse({ status: 404, description: "Literacy course not found" })
  async update(@Param("id", ParseIntPipe) id: number, @Body() dto: UpdateLiteracyCourseDto) {
    return this.service.update(id, dto);
  }

  @Delete(":id")
  @Roles("ADMIN", "LITERACY")
  @ApiOperation({ summary: "Delete a literacy course (cascade)" })
  @ApiResponse({ status: 200, description: "Literacy course deleted successfully" })
  @ApiResponse({ status: 404, description: "Literacy course not found" })
  async remove(@Param("id", ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
