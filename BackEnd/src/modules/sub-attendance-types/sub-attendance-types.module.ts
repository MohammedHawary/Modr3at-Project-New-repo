import { Module } from "@nestjs/common";
import { SubAttendanceTypesController } from "./sub-attendance-types.controller.js";
import { SubAttendanceTypesService } from "./sub-attendance-types.service.js";
import { SubAttendanceTypesRepository } from "./sub-attendance-types.repository.js";

@Module({
  controllers: [SubAttendanceTypesController],
  providers: [SubAttendanceTypesService, SubAttendanceTypesRepository],
  exports: [SubAttendanceTypesService, SubAttendanceTypesRepository],
})
export class SubAttendanceTypesModule {}
