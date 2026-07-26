import { Module } from "@nestjs/common";
import { BathroomsController } from "./bathrooms.controller.js";
import { BathroomsService } from "./bathrooms.service.js";
import { BathroomsRepository } from "./bathrooms.repository.js";

@Module({
  controllers: [BathroomsController],
  providers: [BathroomsService, BathroomsRepository],
  exports: [BathroomsService, BathroomsRepository],
})
export class BathroomsModule {}
