import { Module } from "@nestjs/common";
import { LiteracyEnrollmentsController } from "./literacy-enrollments.controller.js";
import { LiteracyEnrollmentsService } from "./literacy-enrollments.service.js";
import { LiteracyEnrollmentsRepository } from "./literacy-enrollments.repository.js";

@Module({
  controllers: [LiteracyEnrollmentsController],
  providers: [LiteracyEnrollmentsService, LiteracyEnrollmentsRepository],
  exports: [LiteracyEnrollmentsService, LiteracyEnrollmentsRepository],
})
export class LiteracyEnrollmentsModule {}
