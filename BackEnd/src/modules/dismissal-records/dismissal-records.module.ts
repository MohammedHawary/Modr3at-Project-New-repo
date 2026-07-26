import { Module } from "@nestjs/common";
import { DismissalRecordsController } from "./dismissal-records.controller.js";
import { DismissalRecordsService } from "./dismissal-records.service.js";
import { DismissalRecordsRepository } from "./dismissal-records.repository.js";

@Module({
  controllers: [DismissalRecordsController],
  providers: [DismissalRecordsService, DismissalRecordsRepository],
  exports: [DismissalRecordsService, DismissalRecordsRepository],
})
export class DismissalRecordsModule {}
