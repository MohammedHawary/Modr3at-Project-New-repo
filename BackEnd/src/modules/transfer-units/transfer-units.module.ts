import { Module } from "@nestjs/common";
import { TransferUnitsController } from "./transfer-units.controller.js";
import { TransferUnitsService } from "./transfer-units.service.js";
import { TransferUnitsRepository } from "./transfer-units.repository.js";

@Module({
  controllers: [TransferUnitsController],
  providers: [TransferUnitsService, TransferUnitsRepository],
  exports: [TransferUnitsService, TransferUnitsRepository],
})
export class TransferUnitsModule {}
