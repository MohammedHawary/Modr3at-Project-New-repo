import { Module } from "@nestjs/common";
import { SoldiersController } from "./soldiers.controller.js";
import { SoldiersService } from "./soldiers.service.js";
import { SoldiersRepository } from "./soldiers.repository.js";
import { SecurityRecordsRepository } from "@/modules/security-records/security-records.repository.js";

@Module({
  controllers: [SoldiersController],
  providers: [SoldiersService, SoldiersRepository, SecurityRecordsRepository],
  exports: [SoldiersService],
})
export class SoldiersModule {}
