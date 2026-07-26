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
import { SocialStatusTypesService } from "./social-status-types.service.js";
import {
  CreateSocialStatusTypeDto,
  UpdateSocialStatusTypeDto,
} from "./dtos/social-status-type.dto.js";
import { SocialStatusTypeResponseDto } from "./dtos/social-status-type-response.dto.js";

@ApiTags("Social Status Types")
@Controller("social-status-types")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
export class SocialStatusTypesController {
  constructor(private readonly service: SocialStatusTypesService) {}

  @Get()
  @Roles("ADMIN", "SOCIAL", "LEADER")
  @ApiOperation({ summary: "Get all social status types" })
  @ApiResponse({
    status: 200,
    description: "Returns all social status types",
    type: [SocialStatusTypeResponseDto],
  })
  async findAll() {
    return this.service.findAll();
  }

  @Get(":id")
  @Roles("ADMIN", "SOCIAL", "LEADER")
  @ApiOperation({ summary: "Get a social status type by ID" })
  @ApiResponse({
    status: 200,
    description: "Returns a social status type",
    type: SocialStatusTypeResponseDto,
  })
  @ApiResponse({ status: 404, description: "Social status type not found" })
  async findOne(@Param("id", ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Post()
  @Roles("ADMIN", "SOCIAL")
  @ApiOperation({ summary: "Create a social status type" })
  @ApiResponse({
    status: 201,
    description: "Social status type created successfully",
    type: SocialStatusTypeResponseDto,
  })
  @ApiResponse({ status: 400, description: "Validation error" })
  async create(@Body() dto: CreateSocialStatusTypeDto) {
    return this.service.create(dto);
  }

  @Put(":id")
  @Roles("ADMIN", "SOCIAL")
  @ApiOperation({ summary: "Update a social status type" })
  @ApiResponse({
    status: 200,
    description: "Social status type updated successfully",
    type: SocialStatusTypeResponseDto,
  })
  @ApiResponse({ status: 404, description: "Social status type not found" })
  async update(@Param("id", ParseIntPipe) id: number, @Body() dto: UpdateSocialStatusTypeDto) {
    return this.service.update(id, dto);
  }

  @Delete(":id")
  @Roles("ADMIN", "SOCIAL")
  @ApiOperation({ summary: "Delete a social status type" })
  @ApiResponse({ status: 200, description: "Social status type deleted successfully" })
  @ApiResponse({ status: 404, description: "Social status type not found" })
  async remove(@Param("id", ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
