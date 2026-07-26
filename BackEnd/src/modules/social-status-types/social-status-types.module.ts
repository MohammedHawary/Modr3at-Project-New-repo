import { Module } from "@nestjs/common";
import { SocialStatusTypesController } from "./social-status-types.controller.js";
import { SocialStatusTypesService } from "./social-status-types.service.js";
import { SocialStatusTypesRepository } from "./social-status-types.repository.js";

@Module({
  controllers: [SocialStatusTypesController],
  providers: [SocialStatusTypesService, SocialStatusTypesRepository],
  exports: [SocialStatusTypesService, SocialStatusTypesRepository],
})
export class SocialStatusTypesModule {}
