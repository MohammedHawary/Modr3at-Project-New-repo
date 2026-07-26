import { Module } from "@nestjs/common";
import { SoldierSocialRecordsController } from "./soldier-social-records.controller.js";
import { SoldierSocialRecordsService } from "./soldier-social-records.service.js";
import { SoldierSocialRecordsRepository } from "./soldier-social-records.repository.js";

@Module({
  controllers: [SoldierSocialRecordsController],
  providers: [SoldierSocialRecordsService, SoldierSocialRecordsRepository],
  exports: [SoldierSocialRecordsService, SoldierSocialRecordsRepository],
})
export class SoldierSocialRecordsModule {}
