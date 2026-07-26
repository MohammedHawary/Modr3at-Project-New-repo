import { Controller, Get, Put, Delete, Body, UseGuards } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from "@nestjs/swagger";
import { JwtAuthGuard } from "@/modules/auth/guards/jwt-auth.guard.js";
import { CurrentUser } from "@/modules/auth/decorators/current-user.decorator.js";
import { UserThemePreferenceService } from "./user-theme-preferences.service.js";
import { UpdateUserThemePreferenceDto } from "./dtos/update-user-theme-preference.dto.js";
import { UserThemePreferenceResponseDto } from "./dtos/user-theme-preference-response.dto.js";

@ApiTags("User Theme Preferences")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("me/theme")
export class UserThemePreferenceController {
  constructor(private readonly service: UserThemePreferenceService) {}

  @Get()
  @ApiOperation({ summary: "Get current user's theme preferences" })
  @ApiResponse({ status: 200, description: "Returns user theme preferences" })
  get(@CurrentUser("id") userId: number): Promise<UserThemePreferenceResponseDto> {
    return this.service.get(userId);
  }

  @Put()
  @ApiOperation({ summary: "Update current user's theme preferences" })
  @ApiResponse({ status: 200, description: "Theme preferences updated" })
  update(
    @CurrentUser("id") userId: number,
    @Body() dto: UpdateUserThemePreferenceDto,
  ): Promise<UserThemePreferenceResponseDto> {
    return this.service.update(userId, dto);
  }

  @Delete()
  @ApiOperation({ summary: "Delete current user's theme preferences (falls back to global)" })
  @ApiResponse({ status: 200, description: "Theme preferences deleted" })
  async delete(@CurrentUser("id") userId: number): Promise<{ message: string }> {
    await this.service.delete(userId);
    return { message: "Theme preferences deleted" };
  }

  @Delete("colors")
  @ApiOperation({ summary: "Delete only colors preference" })
  @ApiResponse({ status: 200, description: "Colors preference deleted" })
  deleteColors(
    @CurrentUser("id") userId: number,
  ): Promise<UserThemePreferenceResponseDto> {
    return this.service.deleteColors(userId);
  }

  @Delete("tokens")
  @ApiOperation({ summary: "Delete only design tokens preference" })
  @ApiResponse({ status: 200, description: "Design tokens preference deleted" })
  deleteTokens(
    @CurrentUser("id") userId: number,
  ): Promise<UserThemePreferenceResponseDto> {
    return this.service.deleteTokens(userId);
  }
}
