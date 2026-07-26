import { Module } from "@nestjs/common";
import { ShootingTestsController } from "./shooting-tests.controller.js";
import { ShootingTestsService } from "./shooting-tests.service.js";
import { ShootingTestsRepository } from "./shooting-tests.repository.js";

@Module({
  controllers: [ShootingTestsController],
  providers: [ShootingTestsService, ShootingTestsRepository],
  exports: [ShootingTestsService, ShootingTestsRepository],
})
export class ShootingTestsModule {}
