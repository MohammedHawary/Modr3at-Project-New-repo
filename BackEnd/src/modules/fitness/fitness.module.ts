import { Module } from "@nestjs/common";
import { FitnessTestsController } from "@/modules/fitness-tests/fitness-tests.controller.js";
import { FitnessTestsModule as FitnessTestsCoreModule } from "@/modules/fitness-tests/fitness-tests.module.js";
import { SoldiersModule } from "@/modules/soldiers/soldiers.module.js";

@Module({
  imports: [FitnessTestsCoreModule, SoldiersModule],
  controllers: [FitnessTestsController],
})
export class FitnessModule {}
