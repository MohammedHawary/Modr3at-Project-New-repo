import { Module } from "@nestjs/common";
import { SupplyDistributionsController } from "./supply-distributions.controller.js";
import { SupplyDistributionsService } from "./supply-distributions.service.js";
import { SupplyDistributionsRepository } from "./supply-distributions.repository.js";

@Module({
  controllers: [SupplyDistributionsController],
  providers: [SupplyDistributionsService, SupplyDistributionsRepository],
  exports: [SupplyDistributionsService, SupplyDistributionsRepository],
})
export class SupplyDistributionsModule {}
