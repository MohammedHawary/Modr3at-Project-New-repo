import { Controller, Get, Put, Delete, Body, UseGuards } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from "@nestjs/swagger";
import { JwtAuthGuard } from "@/modules/auth/guards/jwt-auth.guard.js";
import { RolesGuard } from "@/modules/auth/guards/roles.guard.js";
import { Roles } from "@/modules/auth/decorators/roles.decorator.js";
import { SiteImagesService } from "./site-images.service.js";
import { UpdateSiteImageDto, UpdateSiteImageGalleryDto } from "./dtos/site-images.dto.js";

@ApiTags("Site Images")
@ApiBearerAuth()
@Controller("site/images")
export class SiteImagesController {
  constructor(private readonly service: SiteImagesService) {}

  @Get()
  @ApiOperation({ summary: "Get site images (public)" })
  @ApiResponse({ status: 200, description: "Returns site images" })
  get() {
    return this.service.get();
  }

  @Put()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("ADMIN")
  @ApiOperation({ summary: "Update site images (Admin only)" })
  @ApiResponse({ status: 200, description: "Site images updated successfully" })
  @ApiResponse({ status: 400, description: "Validation error" })
  update(@Body() dto: UpdateSiteImageDto) {
    return this.service.update(dto);
  }

  @Put("gallery")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("ADMIN")
  @ApiOperation({ summary: "Update gallery images (Admin only)" })
  @ApiResponse({ status: 200, description: "Gallery updated successfully" })
  updateGallery(@Body() dto: UpdateSiteImageGalleryDto) {
    return this.service.updateGallery(dto);
  }

  @Delete()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("ADMIN")
  @ApiOperation({ summary: "Reset site images to empty (Admin only)" })
  @ApiResponse({ status: 200, description: "Site images reset successfully" })
  reset() {
    return this.service.reset();
  }
}
