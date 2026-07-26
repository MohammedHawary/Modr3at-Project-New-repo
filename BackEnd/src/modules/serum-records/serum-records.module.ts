import { Module } from "@nestjs/common";
import { SerumRecordsController } from "./serum-records.controller.js";
import { SerumRecordsService } from "./serum-records.service.js";
import { SerumRecordsRepository } from "./serum-records.repository.js";

@Module({
  controllers: [SerumRecordsController],
  providers: [SerumRecordsService, SerumRecordsRepository],
  exports: [SerumRecordsService, SerumRecordsRepository],
})
export class SerumRecordsModule {}
