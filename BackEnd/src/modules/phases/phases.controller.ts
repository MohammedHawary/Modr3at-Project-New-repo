import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  Delete,
  Query,
  Res,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
  ApiQuery,
  ApiConsumes,
  ApiBody,
  ApiProduces,
} from "@nestjs/swagger";
import { FileInterceptor } from "@nestjs/platform-express";
import { JsonStreamStringify } from "json-stream-stringify";
import { memoryStorage } from "multer";
import { pipeline } from "node:stream/promises";
import { Roles } from "@/modules/auth/decorators/roles.decorator.js";
import { JwtAuthGuard } from "@/modules/auth/guards/jwt-auth.guard.js";
import { RolesGuard } from "@/modules/auth/guards/roles.guard.js";
import { UserTypeGuard } from "@/modules/auth/guards/user-type.guard.js";
import { Pagination } from "@/common/decorators/pagination.decorator.js";
import type { PaginationParams } from "@/common/decorators/pagination.decorator.js";
import { PaginatedResult } from "@/common/utils/pagination.js";
import { CreatePhaseDto } from "@/modules/phases/dtos/create-phase.dto.js";
import { PhaseResponseDto } from "@/modules/phases/dtos/phase-response.dto.js";
import { UpdatePhaseDto } from "@/modules/phases/dtos/update-phase.dto.js";
import { QueryPhaseDto } from "@/modules/phases/dtos/query-phase.dto.js";
import { PhasesService } from "@/modules/phases/phases.service.js";
import type { Response } from "express";
import type { PhaseBackupDto } from "./types/phase-export.types.js";
import type { SuccessWithDeletedSoldiersResponse } from "@/common/types/api-response.types.js";

@ApiTags("Phases")
@Controller("phases")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, UserTypeGuard)
export class PhasesController {
  constructor(private readonly phasesService: PhasesService) {}

  @Get()
  @Roles("ADMIN", "PERSONNEL", "UNIT", "VIEWER", "LEADER", "MEDICAL", "SOCIAL")
  @ApiOperation({ summary: "Get all phases" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({ name: "search", required: false, type: String })
  @ApiResponse({ status: 200, description: "List of all phases" })
  async findAll(
    @Pagination() pagination: PaginationParams,
    @Query() query: QueryPhaseDto,
  ): Promise<PaginatedResult<PhaseResponseDto>> {
    return this.phasesService.findAll(pagination.page, pagination.limit, query.search);
  }

  @Get(":id")
  @Roles("ADMIN", "PERSONNEL", "UNIT", "VIEWER", "LEADER", "MEDICAL", "SOCIAL")
  @ApiOperation({ summary: "Get a phase by ID" })
  @ApiResponse({ status: 200, description: "Phase details", type: PhaseResponseDto })
  @ApiResponse({ status: 404, description: "Phase not found" })
  async findOne(@Param("id") id: number): Promise<PhaseResponseDto> {
    return this.phasesService.findOne(id);
  }

  @Post()
  @Roles("ADMIN", "PERSONNEL")
  @ApiOperation({ summary: "Create a new phase" })
  @ApiResponse({ status: 201, description: "Phase created successfully", type: PhaseResponseDto })
  @ApiResponse({ status: 400, description: "Validation error" })
  async create(@Body() dto: CreatePhaseDto): Promise<PhaseResponseDto> {
    return this.phasesService.create(dto);
  }

  @Put(":id")
  @Roles("ADMIN", "PERSONNEL")
  @ApiOperation({ summary: "Update a phase (end phase)" })
  @ApiResponse({ status: 200, description: "Phase updated successfully", type: PhaseResponseDto })
  @ApiResponse({ status: 404, description: "Phase not found" })
  async update(@Param("id") id: number, @Body() dto: UpdatePhaseDto): Promise<PhaseResponseDto> {
    return this.phasesService.update(id, dto);
  }

  @Get(":id/download")
  @Roles("ADMIN", "PERSONNEL")
  @ApiOperation({ summary: "Export/backup a phase with all soldiers and related data" })
  @ApiProduces("application/json")
  @ApiResponse({
    status: 200,
    description: "Phase backup JSON file download",
    content: {
      "application/json": {
        schema: {
          type: "string",
          format: "binary",
        },
      },
    },
  })
  @ApiResponse({ status: 404, description: "Phase not found" })
  async download(@Param("id") id: number, @Res() res: Response): Promise<void> {
    const backup = await this.phasesService.exportPhaseStream(id);
    const filename = `phase-${id}-backup.json`;

    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Pragma", "no-cache");
    res.setHeader("X-Content-Type-Options", "nosniff");

    await pipeline(new JsonStreamStringify(backup), res);
  }

  @Delete(":id")
  @Roles("ADMIN")
  @ApiOperation({ summary: "Delete a phase and all its soldiers with related data" })
  @ApiResponse({ status: 200, description: "Phase deleted successfully" })
  @ApiResponse({ status: 404, description: "Phase not found" })
  async remove(@Param("id") id: number): Promise<SuccessWithDeletedSoldiersResponse> {
    return this.phasesService.remove(id);
  }

  @Post("import")
  @Roles("ADMIN")
  @ApiOperation({ summary: "Import/restore a phase backup from file" })
  @ApiConsumes("multipart/form-data")
  @ApiResponse({ status: 201, description: "Phase restored successfully", type: PhaseResponseDto })
  @ApiResponse({ status: 400, description: "Invalid backup format or version" })
  @ApiResponse({ status: 409, description: "Phase with same name/year already exists" })
  @ApiBody({
    schema: {
      type: "object",
      properties: {
        file: {
          type: "string",
          format: "binary",
        },
      },
    },
  })
  @UseInterceptors(
    FileInterceptor("file", {
      storage: memoryStorage(),
      limits: { fileSize: 20 * 1024 * 1024 }, // 20MB max
    }),
  )
  async import(@UploadedFile() file: Express.Multer.File): Promise<PhaseResponseDto> {
    if (!file) {
      throw new BadRequestException("No file provided");
    }

    let backup: unknown;
    try {
      const content = file.buffer.toString("utf-8");
      backup = JSON.parse(content);
    } catch {
      throw new BadRequestException("Invalid JSON file");
    }

    return this.phasesService.importPhase(backup as PhaseBackupDto);
  }
}
