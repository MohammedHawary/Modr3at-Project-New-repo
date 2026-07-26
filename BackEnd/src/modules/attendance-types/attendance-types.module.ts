import { Module } from "@nestjs/common";
import { AttendanceTypesController } from "./attendance-types.controller.js";
import { AttendanceTypesService } from "./attendance-types.service.js";
import { AttendanceTypesRepository } from "./attendance-types.repository.js";

@Module({
  controllers: [AttendanceTypesController],
  providers: [AttendanceTypesService, AttendanceTypesRepository],
  exports: [AttendanceTypesService, AttendanceTypesRepository],
})
export class AttendanceTypesModule {}
