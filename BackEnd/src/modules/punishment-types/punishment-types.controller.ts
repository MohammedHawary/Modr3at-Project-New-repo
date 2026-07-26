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
import { PunishmentTypesService } from "./punishment-types.service.js";
import { CreatePunishmentTypeDto, UpdatePunishmentTypeDto } from "./dtos/punishment-type.dto.js";
import { PunishmentTypeResponseDto } from "./dtos/punishment-type-response.dto.js";

@ApiTags("Punishment Types")
@Controller("punishment-types")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
export class PunishmentTypesController {
  constructor(private readonly service: PunishmentTypesService) {}

  @Get()
  @Roles("ADMIN", "UNIT", "LEADER")
  @ApiOperation({ summary: "Get all punishment types" })
  @ApiResponse({
    status: 200,
    description: "Returns all punishment types",
    type: [PunishmentTypeResponseDto],
  })
  async findAll() {
    return this.service.findAll();
  }

  @Get(":id")
  @Roles("ADMIN", "UNIT", "LEADER")
  @ApiOperation({ summary: "Get a punishment type by ID" })
  @ApiResponse({
    status: 200,
    description: "Returns a punishment type",
    type: PunishmentTypeResponseDto,
  })
  @ApiResponse({ status: 404, description: "Punishment type not found" })
  async findOne(@Param("id", ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Post()
  @Roles("ADMIN", "UNIT")
  @ApiOperation({ summary: "Create a punishment type" })
  @ApiResponse({
    status: 201,
    description: "Punishment type created successfully",
    type: PunishmentTypeResponseDto,
  })
  @ApiResponse({ status: 400, description: "Validation error" })
  async create(@Body() dto: CreatePunishmentTypeDto) {
    return this.service.create(dto);
  }

  @Put(":id")
  @Roles("ADMIN", "UNIT")
  @ApiOperation({ summary: "Update a punishment type" })
  @ApiResponse({
    status: 200,
    description: "Punishment type updated successfully",
    type: PunishmentTypeResponseDto,
  })
  @ApiResponse({ status: 404, description: "Punishment type not found" })
  async update(@Param("id", ParseIntPipe) id: number, @Body() dto: UpdatePunishmentTypeDto) {
    return this.service.update(id, dto);
  }

  @Delete(":id")
  @Roles("ADMIN", "UNIT")
  @ApiOperation({ summary: "Delete a punishment type" })
  @ApiResponse({ status: 200, description: "Punishment type deleted successfully" })
  @ApiResponse({ status: 404, description: "Punishment type not found" })
  async remove(@Param("id", ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
