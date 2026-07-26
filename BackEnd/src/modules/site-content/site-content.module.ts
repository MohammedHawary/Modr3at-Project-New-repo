import { Module } from "@nestjs/common";
import { SiteContentController } from "./site-content.controller.js";
import { SiteContentService } from "./site-content.service.js";
import { SiteContentRepository } from "./site-content.repository.js";

@Module({
  controllers: [SiteContentController],
  providers: [SiteContentService, SiteContentRepository],
  exports: [SiteContentService, SiteContentRepository],
})
export class SiteContentModule {}
