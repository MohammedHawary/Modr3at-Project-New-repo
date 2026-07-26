import { Module } from "@nestjs/common";
import { SerumTypesController } from "./serum-types.controller.js";
import { SerumTypesService } from "./serum-types.service.js";
import { SerumTypesRepository } from "./serum-types.repository.js";

@Module({
  controllers: [SerumTypesController],
  providers: [SerumTypesService, SerumTypesRepository],
  exports: [SerumTypesService, SerumTypesRepository],
})
export class SerumTypesModule {}
