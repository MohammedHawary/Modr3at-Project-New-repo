import { Module } from "@nestjs/common";
import { SpecializationsController } from "./specializations.controller.js";
import { SpecializationsService } from "./specializations.service.js";
import { SpecializationsRepository } from "./specializations.repository.js";

@Module({
  controllers: [SpecializationsController],
  providers: [SpecializationsService, SpecializationsRepository],
  exports: [SpecializationsService, SpecializationsRepository],
})
export class SpecializationsModule {}
