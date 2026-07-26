import { Module } from "@nestjs/common";
import { UnitMedicalVisitsController } from "./unit-medical-visits.controller.js";
import { SoldiersModule } from "@/modules/soldiers/soldiers.module.js";
import { MedicalVisitsModule } from "@/modules/medical-visits/medical-visits.module.js";

@Module({
  imports: [SoldiersModule, MedicalVisitsModule],
  controllers: [UnitMedicalVisitsController],
})
export class UnitModule {}
