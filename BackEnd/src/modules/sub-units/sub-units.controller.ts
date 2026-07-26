import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
  ParseIntPipe,
} from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiQuery, ApiTags } from "@nestjs/swagger";
import { Roles } from "@/modules/auth/decorators/roles.decorator.js";
import { UserTypes } from "@/modules/auth/decorators/user-type.decorator.js";
import { JwtAuthGuard } from "@/modules/auth/guards/jwt-auth.guard.js";
import { RolesGuard } from "@/modules/auth/guards/roles.guard.js";
import { UserTypeGuard } from "@/modules/auth/guards/user-type.guard.js";
import { PaginatedResult } from "@/common/utils/pagination.js";
import { CreateSubUnitDto } from "./dtos/create-sub-unit.dto.js";
import { UpdateSubUnitDto } from "./dtos/update-sub-unit.dto.js";
import { SubUnitResponseDto } from "./dtos/sub-unit-response.dto.js";
import { SubUnitsService } from "./sub-units.service.js";

@ApiTags("Sub-Units")
@Controller("sub-units")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, UserTypeGuard)
export class SubUnitsController {
  constructor(private readonly subUnitsService: SubUnitsService) {}

  @Get()
  @Roles("ADMIN", "UNIT", "VIEWER", "LEADER")
  @ApiOperation({ summary: "Get all sub-units" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({ name: "unitId", required: false, type: Number })
  @ApiResponse({ status: 200, description: "Returns all sub-units" })
  async findAll(
    @Query("page") page?: number,
    @Query("limit") limit?: number,
    @Query("unitId") unitId?: number,
  ): Promise<PaginatedResult<SubUnitResponseDto>> {
    return this.subUnitsService.findAll(page, limit, unitId);
  }

  @Get(":id")
  @Roles("ADMIN", "UNIT", "VIEWER", "LEADER")
  @ApiOperation({ summary: "Get a sub-unit by ID" })
  @ApiResponse({ status: 200, description: "Returns a sub-unit", type: SubUnitResponseDto })
  @ApiResponse({ status: 404, description: "Sub-unit not found" })
  async findOne(@Param("id", ParseIntPipe) id: number): Promise<SubUnitResponseDto> {
    return this.subUnitsService.findOne(id);
  }

  @Post()
  @Roles("ADMIN")
  @UserTypes("SYSTEM")
  @ApiOperation({ summary: "Create a sub-unit (Admin only)" })
  @ApiResponse({ status: 201, description: "Sub-unit created successfully" })
  @ApiResponse({ status: 404, description: "Unit not found" })
  async create(@Body() dto: CreateSubUnitDto): Promise<SubUnitResponseDto> {
    return this.subUnitsService.create(dto);
  }

  @Put(":id")
  @Roles("ADMIN")
  @UserTypes("SYSTEM")
  @ApiOperation({ summary: "Update a sub-unit (Admin only)" })
  @ApiResponse({
    status: 200,
    description: "Sub-unit updated successfully",
    type: SubUnitResponseDto,
  })
  @ApiResponse({ status: 404, description: "Sub-unit not found" })
  async update(
    @Param("id") id: number,
    @Body() dto: UpdateSubUnitDto,
  ): Promise<SubUnitResponseDto> {
    return this.subUnitsService.update(id, dto);
  }

  @Delete(":id")
  @Roles("ADMIN")
  @UserTypes("SYSTEM")
  @ApiOperation({ summary: "Delete a sub-unit (Admin only)" })
  @ApiResponse({
    status: 200,
    description: "Sub-unit deleted successfully",
    type: SubUnitResponseDto,
  })
  @ApiResponse({ status: 404, description: "Sub-unit not found" })
  async remove(@Param("id") id: number): Promise<SubUnitResponseDto> {
    return this.subUnitsService.remove(id);
  }
}
