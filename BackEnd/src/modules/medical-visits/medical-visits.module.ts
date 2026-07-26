import { Module } from "@nestjs/common";
import { MedicalVisitsController } from "./medical-visits.controller.js";
import { MedicalVisitsService } from "./medical-visits.service.js";
import { MedicalVisitsRepository } from "./medical-visits.repository.js";

@Module({
  controllers: [MedicalVisitsController],
  providers: [MedicalVisitsService, MedicalVisitsRepository],
  exports: [MedicalVisitsService, MedicalVisitsRepository],
})
export class MedicalVisitsModule {}
