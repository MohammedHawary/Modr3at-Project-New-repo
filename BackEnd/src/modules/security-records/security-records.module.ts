import { Module } from "@nestjs/common";
import { SecurityRecordsController } from "./security-records.controller.js";
import { SecurityRecordsService } from "./security-records.service.js";
import { SecurityRecordsRepository } from "./security-records.repository.js";

@Module({
  controllers: [SecurityRecordsController],
  providers: [SecurityRecordsService, SecurityRecordsRepository],
  exports: [SecurityRecordsService, SecurityRecordsRepository],
})
export class SecurityRecordsModule {}
