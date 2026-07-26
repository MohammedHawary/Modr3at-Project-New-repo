import { Controller, Get, Put, Delete, Body, UseGuards } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from "@nestjs/swagger";
import { JwtAuthGuard } from "@/modules/auth/guards/jwt-auth.guard.js";
import { RolesGuard } from "@/modules/auth/guards/roles.guard.js";
import { Roles } from "@/modules/auth/decorators/roles.decorator.js";
import { SiteContentService } from "./site-content.service.js";
import { UpdateSiteContentDto } from "./dtos/site-content.dto.js";

@ApiTags("Site Content")
@ApiBearerAuth()
@Controller("site/content")
export class SiteContentController {
  constructor(private readonly service: SiteContentService) {}

  @Get()
  @ApiOperation({ summary: "Get site content (public)" })
  @ApiResponse({ status: 200, description: "Returns site content" })
  get() {
    return this.service.get();
  }

  @Put()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("ADMIN")
  @ApiOperation({ summary: "Update site content (Admin only)" })
  @ApiResponse({ status: 200, description: "Site content updated successfully" })
  @ApiResponse({ status: 400, description: "Validation error" })
  update(@Body() dto: UpdateSiteContentDto) {
    return this.service.update(dto);
  }

  @Delete()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("ADMIN")
  @ApiOperation({ summary: "Reset site content to empty (Admin only)" })
  @ApiResponse({ status: 200, description: "Site content reset successfully" })
  reset() {
    return this.service.reset();
  }
}
