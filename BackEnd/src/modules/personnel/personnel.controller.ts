import { Controller, Get, Param, ParseIntPipe, UseGuards } from "@nestjs/common";
import { Query } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import { JwtAuthGuard } from "@/modules/auth/guards/jwt-auth.guard.js";
import { RolesGuard } from "@/modules/auth/guards/roles.guard.js";
import { Roles } from "@/modules/auth/decorators/roles.decorator.js";
import { CurrentUser } from "@/modules/auth/decorators/current-user.decorator.js";
import { PersonnelService } from "./personnel.service.js";
import { PersonnelResponseDto } from "./dtos/personnel-response.dto.js";
import { UnitPersonnelAnalyticsResponseDto } from "./dtos/unit-personnel-analytics.dto.js";

type AuthenticatedUser = {
  id: number;
  role: string;
  userType: "SYSTEM" | "UNIT";
  unitId: number | null;
};

@ApiTags("Personnel")
@Controller("personnel")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
export class PersonnelController {
  constructor(private readonly personnelService: PersonnelService) {}

  @Get("unit-analytics/:phaseId")
  @Roles("ADMIN", "PERSONNEL", "UNIT", "LEADER")
  @ApiOperation({ summary: "Get unit personnel analytics for a selected phase" })
  @ApiResponse({ status: 200, description: "Unit personnel analytics", type: UnitPersonnelAnalyticsResponseDto })
  async getUnitAnalytics(
    @Param("phaseId", ParseIntPipe) phaseId: number,
    @Query("unitId") unitId?: number,
    @CurrentUser() currentUser?: AuthenticatedUser,
  ): Promise<UnitPersonnelAnalyticsResponseDto> {
    return this.personnelService.getUnitPersonnelAnalytics(phaseId, unitId, currentUser);
  }

  @Get(":phaseId")
  @Roles("ADMIN", "PERSONNEL", "LEADER")
  @ApiOperation({ summary: "Get personnel analytics for a phase" })
  @ApiResponse({ status: 200, description: "Personnel analytics", type: PersonnelResponseDto })
  @ApiResponse({ status: 404, description: "Phase not found" })
  async getPersonnel(@Param("phaseId", ParseIntPipe) phaseId: number): Promise<PersonnelResponseDto> {
    return this.personnelService.getPersonnel(phaseId);
  }
}
