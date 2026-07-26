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
import { SerumTypesService } from "./serum-types.service.js";
import { CreateSerumTypeDto, UpdateSerumTypeDto } from "./dtos/serum-type.dto.js";
import { SerumTypeResponseDto } from "./dtos/serum-type-response.dto.js";
import type { SuccessResponse } from "@/common/types/api-response.types.js";

@ApiTags("Serum Types")
@Controller("serum-types")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
export class SerumTypesController {
  constructor(private readonly serumTypesService: SerumTypesService) {}

  @Get()
  @Roles("ADMIN", "MEDICAL", "LEADER")
  @ApiOperation({ summary: "Get all serum types" })
  @ApiResponse({
    status: 200,
    description: "Returns all serum types",
    type: [SerumTypeResponseDto],
  })
  async findAll(): Promise<SerumTypeResponseDto[]> {
    return this.serumTypesService.findAll();
  }

  @Get(":id")
  @Roles("ADMIN", "MEDICAL", "LEADER")
  @ApiOperation({ summary: "Get a serum type by ID" })
  @ApiResponse({
    status: 200,
    description: "Returns a serum type",
    type: SerumTypeResponseDto,
  })
  @ApiResponse({ status: 404, description: "Serum type not found" })
  async findOne(@Param("id", ParseIntPipe) id: number): Promise<SerumTypeResponseDto> {
    return this.serumTypesService.findOne(id);
  }

  @Post()
  @Roles("ADMIN", "MEDICAL")
  @ApiOperation({ summary: "Create a new serum type" })
  @ApiResponse({
    status: 201,
    description: "Serum type created successfully",
    type: SerumTypeResponseDto,
  })
  @ApiResponse({ status: 400, description: "Validation error" })
  async create(@Body() dto: CreateSerumTypeDto): Promise<SerumTypeResponseDto> {
    return this.serumTypesService.create(dto);
  }

  @Put(":id")
  @Roles("ADMIN", "MEDICAL")
  @ApiOperation({ summary: "Update a serum type" })
  @ApiResponse({
    status: 200,
    description: "Serum type updated successfully",
    type: SerumTypeResponseDto,
  })
  @ApiResponse({ status: 404, description: "Serum type not found" })
  async update(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateSerumTypeDto,
  ): Promise<SerumTypeResponseDto> {
    return this.serumTypesService.update(id, dto);
  }

  @Delete(":id")
  @Roles("ADMIN", "MEDICAL")
  @ApiOperation({ summary: "Delete a serum type" })
  @ApiResponse({ status: 200, description: "Serum type deleted successfully" })
  @ApiResponse({ status: 404, description: "Serum type not found" })
  async remove(@Param("id", ParseIntPipe) id: number): Promise<SuccessResponse> {
    return this.serumTypesService.remove(id);
  }
}
