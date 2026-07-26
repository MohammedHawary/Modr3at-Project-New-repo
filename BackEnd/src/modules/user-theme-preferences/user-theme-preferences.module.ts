import { Module } from "@nestjs/common";
import { UserThemePreferenceController } from "./user-theme-preferences.controller.js";
import { UserThemePreferenceService } from "./user-theme-preferences.service.js";
import { UserThemePreferenceRepository } from "./user-theme-preferences.repository.js";

@Module({
  controllers: [UserThemePreferenceController],
  providers: [UserThemePreferenceService, UserThemePreferenceRepository],
  exports: [UserThemePreferenceService, UserThemePreferenceRepository],
})
export class UserThemePreferenceModule {}
