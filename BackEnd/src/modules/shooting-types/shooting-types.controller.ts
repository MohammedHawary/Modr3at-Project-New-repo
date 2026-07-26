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
import { ShootingTypesService } from "./shooting-types.service.js";
import { CreateShootingTypeDto, UpdateShootingTypeDto } from "./dtos/shooting-type.dto.js";
import { ShootingTypeResponseDto } from "./dtos/shooting-type-response.dto.js";
import type { SuccessResponse } from "@/common/types/api-response.types.js";

@ApiTags("Shooting Types")
@Controller("shooting-types")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
export class ShootingTypesController {
  constructor(private readonly shootingTypesService: ShootingTypesService) {}

  @Get()
  @Roles("ADMIN", "SHOOTING", "LEADER")
  @ApiOperation({ summary: "Get all shooting types" })
  @ApiResponse({
    status: 200,
    description: "Returns all shooting types",
    type: [ShootingTypeResponseDto],
  })
  async findAll(): Promise<ShootingTypeResponseDto[]> {
    return this.shootingTypesService.findAll();
  }

  @Get(":id")
  @Roles("ADMIN", "SHOOTING", "LEADER")
  @ApiOperation({ summary: "Get a shooting type by ID" })
  @ApiResponse({
    status: 200,
    description: "Returns a shooting type",
    type: ShootingTypeResponseDto,
  })
  @ApiResponse({ status: 404, description: "Shooting type not found" })
  async findOne(@Param("id", ParseIntPipe) id: number): Promise<ShootingTypeResponseDto> {
    return this.shootingTypesService.findOne(id);
  }

  @Post()
  @Roles("ADMIN", "SHOOTING")
  @ApiOperation({ summary: "Create a new shooting type" })
  @ApiResponse({
    status: 201,
    description: "Shooting type created successfully",
    type: ShootingTypeResponseDto,
  })
  @ApiResponse({ status: 400, description: "Validation error" })
  async create(@Body() dto: CreateShootingTypeDto): Promise<ShootingTypeResponseDto> {
    return this.shootingTypesService.create(dto);
  }

  @Put(":id")
  @Roles("ADMIN", "SHOOTING")
  @ApiOperation({ summary: "Update a shooting type" })
  @ApiResponse({
    status: 200,
    description: "Shooting type updated successfully",
    type: ShootingTypeResponseDto,
  })
  @ApiResponse({ status: 404, description: "Shooting type not found" })
  async update(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateShootingTypeDto,
  ): Promise<ShootingTypeResponseDto> {
    return this.shootingTypesService.update(id, dto);
  }

  @Delete(":id")
  @Roles("ADMIN", "SHOOTING")
  @ApiOperation({ summary: "Delete a shooting type" })
  @ApiResponse({ status: 200, description: "Shooting type deleted successfully" })
  @ApiResponse({ status: 404, description: "Shooting type not found" })
  async remove(@Param("id", ParseIntPipe) id: number): Promise<SuccessResponse> {
    return this.shootingTypesService.remove(id);
  }
}
