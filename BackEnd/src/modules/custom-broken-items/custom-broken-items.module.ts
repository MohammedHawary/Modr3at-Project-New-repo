import { Module } from "@nestjs/common";
import { CustomBrokenItemsController } from "./custom-broken-items.controller.js";
import { CustomBrokenItemsService } from "./custom-broken-items.service.js";
import { CustomBrokenItemsRepository } from "./custom-broken-items.repository.js";

@Module({
  controllers: [CustomBrokenItemsController],
  providers: [CustomBrokenItemsService, CustomBrokenItemsRepository],
  exports: [CustomBrokenItemsService, CustomBrokenItemsRepository],
})
export class CustomBrokenItemsModule {}
