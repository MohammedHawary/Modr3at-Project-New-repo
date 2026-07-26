import { Module } from "@nestjs/common";
import { SubUnitsController } from "@/modules/sub-units/sub-units.controller.js";
import { SubUnitsRepository } from "@/modules/sub-units/sub-units.repository.js";
import { SubUnitsService } from "@/modules/sub-units/sub-units.service.js";

@Module({
  controllers: [SubUnitsController],
  providers: [SubUnitsService, SubUnitsRepository],
  exports: [SubUnitsService, SubUnitsRepository],
})
export class SubUnitsModule {}
