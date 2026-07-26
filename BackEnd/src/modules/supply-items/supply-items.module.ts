import { Module } from "@nestjs/common";
import { SupplyItemsController } from "./supply-items.controller.js";
import { SupplyItemsService } from "./supply-items.service.js";
import { SupplyItemsRepository } from "./supply-items.repository.js";

@Module({
  controllers: [SupplyItemsController],
  providers: [SupplyItemsService, SupplyItemsRepository],
  exports: [SupplyItemsService, SupplyItemsRepository],
})
export class SupplyItemsModule {}
