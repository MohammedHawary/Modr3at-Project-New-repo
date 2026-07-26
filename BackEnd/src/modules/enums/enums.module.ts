import { Module } from "@nestjs/common";
import { EnumsController } from "./enums.controller.js";
import { EnumsService } from "./enums.service.js";

@Module({
  controllers: [EnumsController],
  providers: [EnumsService],
  exports: [EnumsService],
})
export class EnumsModule {}
