import { Body, Controller, Delete, Get, Param, Put, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import { JwtAuthGuard } from "@/modules/auth/guards/jwt-auth.guard.js";
import { RolesGuard } from "@/modules/auth/guards/roles.guard.js";
import { Roles } from "@/modules/auth/decorators/roles.decorator.js";
import { MedicalSettingsService } from "./medical-settings.service.js";
import { MedicalSettingResponseDto } from "./dtos/medical-setting-response.dto.js";
import { DeleteMedicalSettingItemDto, UpdateMedicalSettingDto } from "./dtos/medical-setting.dto.js";

@ApiTags("Medical Settings")
@Controller("medical-settings")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
export class MedicalSettingsController {
  constructor(private readonly medicalSettingsService: MedicalSettingsService) {}

  @Get()
  @Roles("ADMIN", "MEDICAL", "SECURITY", "UNIT", "LEADER", "LEADER2")
  @ApiOperation({ summary: "Get non-serum medical settings" })
  @ApiResponse({ status: 200, type: [MedicalSettingResponseDto] })
  async findAll(): Promise<MedicalSettingResponseDto[]> {
    return this.medicalSettingsService.findAll();
  }

  @Put(":key")
  @Roles("ADMIN", "MEDICAL")
  @ApiOperation({ summary: "Update one non-serum medical setting list" })
  @ApiResponse({ status: 200, type: MedicalSettingResponseDto })
  async update(
    @Param("key") key: string,
    @Body() dto: UpdateMedicalSettingDto,
  ): Promise<MedicalSettingResponseDto> {
    return this.medicalSettingsService.update(key, dto);
  }

  @Delete(":key")
  @Roles("ADMIN", "MEDICAL")
  @ApiOperation({ summary: "Delete one item from a non-serum medical setting list" })
  @ApiResponse({ status: 200, type: MedicalSettingResponseDto })
  async removeItem(
    @Param("key") key: string,
    @Body() dto: DeleteMedicalSettingItemDto,
  ): Promise<MedicalSettingResponseDto> {
    return this.medicalSettingsService.removeItem(key, dto.item);
  }
}
