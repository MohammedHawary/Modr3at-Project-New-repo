import { Module } from "@nestjs/common";
import { SoldiersModule } from "@/modules/soldiers/soldiers.module.js";
import { UnitsModule } from "@/modules/units/units.module.js";
import { BarracksModule } from "@/modules/barracks/barracks.module.js";

@Module({
  imports: [SoldiersModule, UnitsModule, BarracksModule],
})
export class SearchModule {}
