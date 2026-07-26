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
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from "@nestjs/swagger";
import { JwtAuthGuard } from "@/modules/auth/guards/jwt-auth.guard.js";
import { RolesGuard } from "@/modules/auth/guards/roles.guard.js";
import { Roles } from "@/modules/auth/decorators/roles.decorator.js";
import { Pagination } from "@/common/decorators/pagination.decorator.js";
import type { PaginationParams } from "@/common/decorators/pagination.decorator.js";
import { PaginatedResult } from "@/common/utils/pagination.js";
import { BloodDonationRecordsService } from "./blood-donation-records.service.js";
import { CreateBloodDonationRecordDto } from "./dtos/blood-donation-record.dto.js";
import { UpdateBloodDonationRecordDto } from "./dtos/update-blood-donation-record.dto.js";
import { BloodDonationRecordResponseDto } from "./dtos/blood-donation-record-response.dto.js";
import type { SuccessResponse } from "@/common/types/api-response.types.js";

@ApiTags("Medical - Blood Donation")
@Controller("medical/blood-donation")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
export class BloodDonationRecordsController {
  constructor(private readonly bloodDonationRecordsService: BloodDonationRecordsService) {}

  @Get()
  @Roles("ADMIN", "MEDICAL", "LEADER")
  @ApiOperation({ summary: "Get all blood donation records" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiResponse({
    status: 200,
    description: "Returns all blood donation records",
  })
  async findAll(
    @Pagination() pagination: PaginationParams,
  ): Promise<PaginatedResult<BloodDonationRecordResponseDto>> {
    return this.bloodDonationRecordsService.findAll(pagination.page, pagination.limit);
  }

  @Get(":id")
  @Roles("ADMIN", "MEDICAL", "LEADER")
  @ApiOperation({ summary: "Get a blood donation record by ID" })
  @ApiResponse({
    status: 200,
    description: "Returns a blood donation record",
    type: BloodDonationRecordResponseDto,
  })
  @ApiResponse({ status: 404, description: "Blood donation record not found" })
  async findOne(@Param("id", ParseIntPipe) id: number): Promise<BloodDonationRecordResponseDto> {
    return this.bloodDonationRecordsService.findOne(id);
  }

  @Post()
  @Roles("ADMIN", "MEDICAL")
  @ApiOperation({ summary: "Create a new blood donation record" })
  @ApiResponse({
    status: 201,
    description: "Blood donation record created successfully",
    type: BloodDonationRecordResponseDto,
  })
  @ApiResponse({ status: 400, description: "Validation error" })
  async create(@Body() dto: CreateBloodDonationRecordDto): Promise<BloodDonationRecordResponseDto> {
    return this.bloodDonationRecordsService.create(dto);
  }

  @Delete(":id")
  @Roles("ADMIN", "MEDICAL")
  @ApiOperation({ summary: "Delete a blood donation record" })
  @ApiResponse({
    status: 200,
    description: "Blood donation record deleted successfully",
  })
  @ApiResponse({ status: 404, description: "Blood donation record not found" })
  async remove(@Param("id", ParseIntPipe) id: number): Promise<SuccessResponse> {
    return this.bloodDonationRecordsService.remove(id);
  }

  @Put(":id")
  @Roles("ADMIN", "MEDICAL")
  @ApiOperation({ summary: "Update a blood donation record" })
  @ApiResponse({
    status: 200,
    description: "Blood donation record updated successfully",
    type: BloodDonationRecordResponseDto,
  })
  @ApiResponse({ status: 404, description: "Blood donation record not found" })
  async update(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateBloodDonationRecordDto,
  ): Promise<BloodDonationRecordResponseDto> {
    return this.bloodDonationRecordsService.update(id, dto);
  }
}
