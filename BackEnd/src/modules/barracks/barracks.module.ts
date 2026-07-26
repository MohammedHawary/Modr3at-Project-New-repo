import { Module } from "@nestjs/common";
import { BarracksController } from "./barracks.controller.js";
import { BarracksService } from "./barracks.service.js";
import { BarracksRepository } from "./barracks.repository.js";

@Module({
  controllers: [BarracksController],
  providers: [BarracksService, BarracksRepository],
  exports: [BarracksService, BarracksRepository],
})
export class BarracksModule {}
