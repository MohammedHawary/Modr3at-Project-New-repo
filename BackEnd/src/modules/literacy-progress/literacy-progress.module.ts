import { Module } from "@nestjs/common";
import { LiteracyProgressController } from "./literacy-progress.controller.js";
import { LiteracyProgressService } from "./literacy-progress.service.js";
import { LiteracyProgressRepository } from "./literacy-progress.repository.js";

@Module({
  controllers: [LiteracyProgressController],
  providers: [LiteracyProgressService, LiteracyProgressRepository],
  exports: [LiteracyProgressService, LiteracyProgressRepository],
})
export class LiteracyProgressModule {}
