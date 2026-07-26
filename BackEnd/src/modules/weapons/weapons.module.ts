import { Module } from "@nestjs/common";
import { WeaponsController } from "./weapons.controller.js";
import { WeaponsService } from "./weapons.service.js";
import { WeaponsRepository } from "./weapons.repository.js";

@Module({
  controllers: [WeaponsController],
  providers: [WeaponsService, WeaponsRepository],
  exports: [WeaponsService],
})
export class WeaponsModule {}
