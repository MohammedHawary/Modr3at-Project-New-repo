import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from "@nestjs/swagger";
import { JwtAuthGuard } from "@/modules/auth/guards/jwt-auth.guard.js";
import { RolesGuard } from "@/modules/auth/guards/roles.guard.js";
import { Roles } from "@/modules/auth/decorators/roles.decorator.js";
import { SupplyItemsService } from "./supply-items.service.js";
import { CreateSupplyItemDto, UpdateSupplyItemDto } from "./dtos/supply-item.dto.js";

@ApiTags("Supply Items")
@Controller("supply-items")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
export class SupplyItemsController {
  constructor(private readonly service: SupplyItemsService) {}

  @Get()
  @Roles("ADMIN", "SUPPLIES")
  @ApiOperation({ summary: "Get all supply items" })
  @ApiResponse({ status: 200, description: "Returns all supply items" })
  findAll() {
    return this.service.findAll();
  }

  @Get(":id")
  @Roles("ADMIN", "SUPPLIES")
  @ApiOperation({ summary: "Get a supply item by ID" })
  @ApiResponse({ status: 200, description: "Returns a supply item" })
  @ApiResponse({ status: 404, description: "Supply item not found" })
  findOne(@Param("id") id: number) {
    return this.service.findOne(id);
  }

  @Post()
  @Roles("ADMIN", "SUPPLIES")
  @ApiOperation({ summary: "Create a new supply item" })
  @ApiResponse({ status: 201, description: "Supply item created successfully" })
  @ApiResponse({ status: 400, description: "Validation error" })
  create(@Body() dto: CreateSupplyItemDto) {
    return this.service.create(dto);
  }

  @Put(":id")
  @Roles("ADMIN", "SUPPLIES")
  @ApiOperation({ summary: "Update a supply item" })
  @ApiResponse({ status: 200, description: "Supply item updated successfully" })
  @ApiResponse({ status: 404, description: "Supply item not found" })
  update(@Param("id") id: number, @Body() dto: UpdateSupplyItemDto) {
    return this.service.update(id, dto);
  }

  @Delete(":id")
  @Roles("ADMIN", "SUPPLIES")
  @ApiOperation({ summary: "Delete a supply item" })
  @ApiResponse({ status: 200, description: "Supply item deleted successfully" })
  @ApiResponse({ status: 404, description: "Supply item not found" })
  delete(@Param("id") id: number) {
    return this.service.delete(id);
  }
}
