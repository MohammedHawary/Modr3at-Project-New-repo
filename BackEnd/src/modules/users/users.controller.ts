import {
  Controller,
  Get,
  Body,
  Query,
  UseGuards,
  Param,
  Patch,
  Delete,
  Post,
} from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
  ApiParam,
} from "@nestjs/swagger";
import { UsersService } from "@/modules/users/users.service.js";
import { UpdateUserDto } from "@/modules/users/dtos/update-user.dto.js";
import { Pagination } from "@/common/decorators/pagination.decorator.js";
import type { PaginationParams } from "@/common/decorators/pagination.decorator.js";
import { JwtAuthGuard } from "@/modules/auth/guards/jwt-auth.guard.js";
import { RolesGuard } from "@/modules/auth/guards/roles.guard.js";
import { UserTypeGuard } from "@/modules/auth/guards/user-type.guard.js";
import { Roles } from "@/modules/auth/decorators/roles.decorator.js";
import { UserTypes } from "@/modules/auth/decorators/user-type.decorator.js";
import { CreateUserDto } from "./dtos/create-user.dto.js";
import { QueryUserDto } from "./dtos/query-user.dto.js";

@ApiTags("Users")
@Controller("users")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, UserTypeGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @Roles("ADMIN")
  @UserTypes("SYSTEM")
  @ApiOperation({ summary: "Get all users (Admin only)" })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({ name: "search", required: false, type: String })
  @ApiQuery({
    name: "type",
    required: false,
    enum: ["SYSTEM", "UNIT"],
    description: "Filter by user type",
  })
  @ApiResponse({
    status: 200,
    description: "Users list (no passwords)",
  })
  async findAll(@Pagination() pagination: PaginationParams, @Query() query: QueryUserDto) {
    return this.usersService.findAll(pagination.page, pagination.limit, query.search, query.type);
  }

  @Get(":id")
  @Roles("ADMIN")
  @UserTypes("SYSTEM")
  @ApiOperation({ summary: "Get user by ID (Admin only)" })
  @ApiParam({ name: "id", type: String, description: "User ID" })
  @ApiResponse({ status: 200, description: "User found" })
  async findOne(@Param("id") id: number) {
    return this.usersService.findOne(id);
  }

  @Post()
  @Roles("ADMIN")
  @UserTypes("SYSTEM")
  @ApiOperation({ summary: "Create a new user (Admin only)" })
  @ApiResponse({ status: 201, description: "User created successfully" })
  async create(@Body() dto: CreateUserDto) {
    return this.usersService.create(dto);
  }

  @Patch(":id")
  @Roles("ADMIN")
  @UserTypes("SYSTEM")
  @ApiOperation({ summary: "Update user by ID (Admin only)" })
  @ApiParam({ name: "id", type: String, description: "User ID" })
  @ApiResponse({ status: 200, description: "User updated successfully" })
  async update(@Param("id") id: number, @Body() dto: UpdateUserDto) {
    return this.usersService.update(id, dto);
  }

  @Delete(":id")
  @Roles("ADMIN")
  @UserTypes("SYSTEM")
  @ApiOperation({ summary: "Delete user by ID (Admin only)" })
  @ApiParam({ name: "id", type: String, description: "User ID" })
  @ApiResponse({ status: 200, description: "User deleted successfully" })
  async remove(@Param("id") id: number) {
    return this.usersService.remove(id);
  }
}
