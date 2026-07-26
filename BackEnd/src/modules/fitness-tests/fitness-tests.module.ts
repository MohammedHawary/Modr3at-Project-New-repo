import { Module } from "@nestjs/common";
import { FitnessTestsController } from "./fitness-tests.controller.js";
import { FitnessTestsService } from "./fitness-tests.service.js";
import { FitnessTestsRepository } from "./fitness-tests.repository.js";

@Module({
  controllers: [FitnessTestsController],
  providers: [FitnessTestsService, FitnessTestsRepository],
  exports: [FitnessTestsService, FitnessTestsRepository],
})
export class FitnessTestsModule {}
