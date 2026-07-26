import { Module } from "@nestjs/common";
import { UsersController } from "@/modules/users/users.controller.js";
import { UsersService } from "@/modules/users/users.service.js";
import { UsersRepository } from "@/modules/users/users.repository.js";

@Module({
  controllers: [UsersController],
  providers: [UsersService, UsersRepository],
  exports: [UsersService, UsersRepository],
})
export class UsersModule {}
