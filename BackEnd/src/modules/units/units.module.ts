import { Module } from "@nestjs/common";
import { UnitsController } from "@/modules/units/units.controller.js";
import { UnitsRepository } from "@/modules/units/units.repository.js";
import { UnitsService } from "@/modules/units/units.service.js";

@Module({
  controllers: [UnitsController],
  providers: [UnitsService, UnitsRepository],
  exports: [UnitsService, UnitsRepository],
})
export class UnitsModule {}
