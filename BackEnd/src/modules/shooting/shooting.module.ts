import { Module } from "@nestjs/common";
import { ShootingTestsController } from "@/modules/shooting-tests/shooting-tests.controller.js";
import { ShootingTypesController } from "@/modules/shooting-types/shooting-types.controller.js";
import { ShootingTestsModule as ShootingTestsCoreModule } from "@/modules/shooting-tests/shooting-tests.module.js";
import { ShootingTypesModule as ShootingTypesCoreModule } from "@/modules/shooting-types/shooting-types.module.js";
import { SoldiersModule } from "@/modules/soldiers/soldiers.module.js";

@Module({
  imports: [ShootingTestsCoreModule, ShootingTypesCoreModule, SoldiersModule],
  controllers: [ShootingTestsController, ShootingTypesController],
})
export class ShootingModule {}
