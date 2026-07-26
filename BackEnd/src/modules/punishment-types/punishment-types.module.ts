import { Module } from "@nestjs/common";
import { PunishmentTypesController } from "./punishment-types.controller.js";
import { PunishmentTypesService } from "./punishment-types.service.js";
import { PunishmentTypesRepository } from "./punishment-types.repository.js";

@Module({
  controllers: [PunishmentTypesController],
  providers: [PunishmentTypesService, PunishmentTypesRepository],
  exports: [PunishmentTypesService, PunishmentTypesRepository],
})
export class PunishmentTypesModule {}
