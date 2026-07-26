import { Module } from "@nestjs/common";
import { MedicalSettingsController } from "./medical-settings.controller.js";
import { MedicalSettingsRepository } from "./medical-settings.repository.js";
import { MedicalSettingsService } from "./medical-settings.service.js";

@Module({
  controllers: [MedicalSettingsController],
  providers: [MedicalSettingsRepository, MedicalSettingsService],
  exports: [MedicalSettingsRepository, MedicalSettingsService],
})
export class MedicalSettingsModule {}
