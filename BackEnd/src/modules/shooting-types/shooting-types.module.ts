import { Module } from "@nestjs/common";
import { ShootingTypesController } from "./shooting-types.controller.js";
import { ShootingTypesService } from "./shooting-types.service.js";
import { ShootingTypesRepository } from "./shooting-types.repository.js";

@Module({
  controllers: [ShootingTypesController],
  providers: [ShootingTypesService, ShootingTypesRepository],
  exports: [ShootingTypesService, ShootingTypesRepository],
})
export class ShootingTypesModule {}
