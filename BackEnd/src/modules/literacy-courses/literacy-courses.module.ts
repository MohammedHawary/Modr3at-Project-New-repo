import { Module } from "@nestjs/common";
import { LiteracyCoursesController } from "./literacy-courses.controller.js";
import { LiteracyCoursesService } from "./literacy-courses.service.js";
import { LiteracyCoursesRepository } from "./literacy-courses.repository.js";

@Module({
  controllers: [LiteracyCoursesController],
  providers: [LiteracyCoursesService, LiteracyCoursesRepository],
  exports: [LiteracyCoursesService, LiteracyCoursesRepository],
})
export class LiteracyCoursesModule {}
