import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from "@nestjs/swagger";
import { JwtAuthGuard } from "@/modules/auth/guards/jwt-auth.guard.js";
import { RolesGuard } from "@/modules/auth/guards/roles.guard.js";
import { Roles } from "@/modules/auth/decorators/roles.decorator.js";
import { Pagination } from "@/common/decorators/pagination.decorator.js";
import type { PaginationParams } from "@/common/decorators/pagination.decorator.js";
import { PaginatedResult } from "@/common/utils/pagination.js";
import { WeaponResponseDto } from "./dtos/weapon-response.dto.js";
import { WeaponsService } from "./weapons.service.js";
import { CreateWeaponDto, UpdateWeaponDto } from "./dtos/weapon.dto.js";
import { QueryWeaponDto } from "./dtos/query-weapon.dto.js";

@ApiTags("Personnel - Weapons")
@Controller("personnel/weapons")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
export class WeaponsController {
  constructor(private readonly service: WeaponsService) {}

  @Get()
  @Roles("ADMIN", "PERSONNEL", "UNIT", "LEADER")
  @ApiOperation({ summary: "Get all weapons" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({ name: "search", required: false, type: String })
  @ApiResponse({ status: 200, description: "Returns all weapons" })
  findAll(
    @Pagination() pagination: PaginationParams,
    @Query() query: QueryWeaponDto,
  ): Promise<PaginatedResult<WeaponResponseDto> | WeaponResponseDto[]> {
    return this.service.findAll(
      pagination.page,
      pagination.limit,
      query.search,
    );
  }

  @Get("all")
  @Roles("ADMIN", "PERSONNEL", "UNIT", "LEADER")
  @ApiOperation({ summary: "Get all weapons (no pagination)" })
  @ApiQuery({ name: "search", required: false, type: String })
  @ApiResponse({ status: 200, description: "Returns all weapons" })
  findAllNoPagination(@Query("search") search?: string) {
    return this.service.findAllNoPagination(search);
  }

  @Get(":id")
  @Roles("ADMIN", "PERSONNEL", "UNIT", "LEADER")
  @ApiOperation({ summary: "Get a weapon by ID" })
  @ApiResponse({ status: 200, description: "Returns a weapon" })
  @ApiResponse({ status: 404, description: "Weapon not found" })
  findOne(@Param("id") id: number) {
    return this.service.findOne(id);
  }

  @Post()
  @Roles("ADMIN", "PERSONNEL")
  @ApiOperation({ summary: "Create a new weapon" })
  @ApiResponse({ status: 201, description: "Weapon created successfully" })
  @ApiResponse({ status: 400, description: "Validation error" })
  create(@Body() dto: CreateWeaponDto) {
    return this.service.create(dto);
  }

  @Put(":id")
  @Roles("ADMIN", "PERSONNEL")
  @ApiOperation({ summary: "Update a weapon" })
  @ApiResponse({ status: 200, description: "Weapon updated successfully" })
  @ApiResponse({ status: 404, description: "Weapon not found" })
  update(@Param("id") id: number, @Body() dto: UpdateWeaponDto) {
    return this.service.update(id, dto);
  }

  @Delete(":id")
  @Roles("ADMIN", "PERSONNEL")
  @ApiOperation({ summary: "Delete a weapon" })
  @ApiResponse({ status: 200, description: "Weapon deleted successfully" })
  @ApiResponse({ status: 404, description: "Weapon not found" })
  delete(@Param("id") id: number) {
    return this.service.delete(id);
  }
}
