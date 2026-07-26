import { Module } from "@nestjs/common";
import { LiteracyCoursesController } from "@/modules/literacy-courses/literacy-courses.controller.js";
import { LiteracyEnrollmentsController } from "@/modules/literacy-enrollments/literacy-enrollments.controller.js";
import { LiteracyProgressController } from "@/modules/literacy-progress/literacy-progress.controller.js";
import { LiteracyCoursesModule as LiteracyCoursesCoreModule } from "@/modules/literacy-courses/literacy-courses.module.js";
import { LiteracyEnrollmentsModule as LiteracyEnrollmentsCoreModule } from "@/modules/literacy-enrollments/literacy-enrollments.module.js";
import { LiteracyProgressModule as LiteracyProgressCoreModule } from "@/modules/literacy-progress/literacy-progress.module.js";
import { SoldiersModule } from "@/modules/soldiers/soldiers.module.js";

@Module({
  imports: [
    LiteracyCoursesCoreModule,
    LiteracyEnrollmentsCoreModule,
    LiteracyProgressCoreModule,
    SoldiersModule,
  ],
  controllers: [
    LiteracyCoursesController,
    LiteracyEnrollmentsController,
    LiteracyProgressController,
  ],
})
export class LiteracyModule {}
