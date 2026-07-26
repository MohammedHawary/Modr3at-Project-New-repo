import { Module } from "@nestjs/common";
import { SiteImagesController } from "./site-images.controller.js";
import { SiteImagesService } from "./site-images.service.js";
import { SiteImagesRepository } from "./site-images.repository.js";

@Module({
  controllers: [SiteImagesController],
  providers: [SiteImagesService, SiteImagesRepository],
  exports: [SiteImagesService, SiteImagesRepository],
})
export class SiteImagesModule {}
