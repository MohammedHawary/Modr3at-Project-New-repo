import { Module } from "@nestjs/common";
import { BloodDonationRecordsController } from "./blood-donation-records.controller.js";
import { BloodDonationRecordsService } from "./blood-donation-records.service.js";
import { BloodDonationRecordsRepository } from "./blood-donation-records.repository.js";

@Module({
  controllers: [BloodDonationRecordsController],
  providers: [BloodDonationRecordsService, BloodDonationRecordsRepository],
  exports: [BloodDonationRecordsService, BloodDonationRecordsRepository],
})
export class BloodDonationRecordsModule {}
