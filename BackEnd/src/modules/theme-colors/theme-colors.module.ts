import { Module } from "@nestjs/common";
import { ThemeColorsController } from "./theme-colors.controller.js";
import { ThemeColorsService } from "./theme-colors.service.js";
import { ThemeColorsRepository } from "./theme-colors.repository.js";

@Module({
  controllers: [ThemeColorsController],
  providers: [ThemeColorsService, ThemeColorsRepository],
  exports: [ThemeColorsService, ThemeColorsRepository],
})
export class ThemeColorsModule {}
