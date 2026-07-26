import { Global, Module } from "@nestjs/common";
import { PhasesController } from "@/modules/phases/phases.controller.js";
import { PhasesRepository } from "@/modules/phases/phases.repository.js";
import { PhasesService } from "@/modules/phases/phases.service.js";

@Global()
@Module({
  controllers: [PhasesController],
  providers: [PhasesService, PhasesRepository],
  exports: [PhasesService, PhasesRepository],
})
export class PhasesModule {}
