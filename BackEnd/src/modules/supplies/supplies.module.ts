import { Module } from "@nestjs/common";
import { SupplyDistributionsController } from "@/modules/supply-distributions/supply-distributions.controller.js";
import { SupplyItemsController } from "@/modules/supply-items/supply-items.controller.js";
import { SupplyDistributionsModule as SupplyDistributionsCoreModule } from "@/modules/supply-distributions/supply-distributions.module.js";
import { SupplyItemsModule as SupplyItemsCoreModule } from "@/modules/supply-items/supply-items.module.js";
import { SoldiersModule } from "@/modules/soldiers/soldiers.module.js";

@Module({
  imports: [SupplyDistributionsCoreModule, SupplyItemsCoreModule, SoldiersModule],
  controllers: [SupplyDistributionsController, SupplyItemsController],
})
export class SuppliesModule {}
