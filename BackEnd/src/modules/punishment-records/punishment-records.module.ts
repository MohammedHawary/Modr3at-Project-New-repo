import { Module } from "@nestjs/common";
import { PunishmentRecordsController } from "./punishment-records.controller.js";
import { PunishmentRecordsService } from "./punishment-records.service.js";
import { PunishmentRecordsRepository } from "./punishment-records.repository.js";

@Module({
  controllers: [PunishmentRecordsController],
  providers: [PunishmentRecordsService, PunishmentRecordsRepository],
  exports: [PunishmentRecordsService, PunishmentRecordsRepository],
})
export class PunishmentRecordsModule {}
