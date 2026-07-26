import { Controller, Get, Put, Post, Delete, Param, Body, UseGuards } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from "@nestjs/swagger";
import { JwtAuthGuard } from "@/modules/auth/guards/jwt-auth.guard.js";
import { RolesGuard } from "@/modules/auth/guards/roles.guard.js";
import { Roles } from "@/modules/auth/decorators/roles.decorator.js";
import { ThemeColorsService } from "./theme-colors.service.js";
import { UpdateThemeColorDto } from "./dtos/theme-color.dto.js";

@ApiTags("Theme Colors")
@ApiBearerAuth()
@Controller("theme-colors")
export class ThemeColorsController {
  constructor(private readonly service: ThemeColorsService) {}

  @Get()
  @ApiOperation({ summary: "Get global theme colors & design tokens (public)" })
  @ApiResponse({ status: 200, description: "Returns theme colors" })
  get() {
    return this.service.get();
  }

  @Put()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("ADMIN")
  @ApiOperation({ summary: "Update theme colors & design tokens (Admin only)" })
  @ApiResponse({ status: 200, description: "Theme updated successfully" })
  @ApiResponse({ status: 400, description: "Validation error" })
  update(@Body() dto: UpdateThemeColorDto) {
    return this.service.update(dto);
  }

  @Delete()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("ADMIN")
  @ApiOperation({ summary: "Reset theme to defaults (Admin only)" })
  @ApiResponse({ status: 200, description: "Theme reset successfully" })
  reset() {
    return this.service.reset();
  }

  @Post("template/:templateId")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("ADMIN")
  @ApiOperation({ summary: "Apply a theme template (Admin only)" })
  @ApiResponse({ status: 200, description: "Template applied successfully" })
  @ApiResponse({ status: 404, description: "Template not found" })
  applyTemplate(@Param("templateId") templateId: string) {
    return this.service.applyTemplate(templateId);
  }
}
