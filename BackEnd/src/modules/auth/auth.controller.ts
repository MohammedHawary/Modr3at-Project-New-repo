import { Controller, Get, Post, Body, HttpCode, HttpStatus, UseGuards } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from "@nestjs/swagger";

import { AuthService } from "@/modules/auth/auth.service.js";
import { LoginDto } from "@/modules/auth/dtos/login.dto.js";
import { AuthResponseDto } from "@/modules/auth/dtos/auth-response.dto.js";
import { ChangePasswordDto } from "@/modules/auth/dtos/change-password.dto.js";
import { VerifyLoginDto } from "@/modules/auth/dtos/verify-login.dto.js";
import { JwtAuthGuard } from "@/modules/auth/guards/jwt-auth.guard.js";
import { CurrentUser } from "@/modules/auth/decorators/current-user.decorator.js";
import type {
  SuccessResponse,
  SuccessWithOptionalMessageResponse,
  SuccessWithRoleUserContextResponse,
} from "@/common/types/api-response.types.js";

@ApiTags("Auth")
@Controller("auth")
@ApiBearerAuth()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("login")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Login with user credentials" })
  @ApiResponse({ status: 200, description: "Login successful" })
  @ApiResponse({ status: 401, description: "Invalid credentials" })
  async login(@Body() dto: LoginDto): Promise<AuthResponseDto> {
    return this.authService.login(dto);
  }

  @Post("verify-login")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Verify login credentials (for custom auth)" })
  @ApiResponse({
    status: 200,
    description: "Returns success, role, userId, unitId",
  })
  @ApiResponse({ status: 401, description: "Invalid credentials" })
  async verifyLogin(@Body() dto: VerifyLoginDto): Promise<SuccessWithRoleUserContextResponse> {
    return this.authService.verifyLogin(dto);
  }

  @Get("me")
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Get current authenticated user profile" })
  @ApiResponse({
    status: 200,
    description: "User profile retrieved successfully",
  })
  @ApiResponse({ status: 401, description: "Unauthorized" })
  async me(@CurrentUser("id") userId: number): Promise<AuthResponseDto["user"]> {
    return this.authService.getCurrentUser(userId);
  }

  @Post("logout")
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Logout and invalidate JWT token" })
  @ApiResponse({ status: 200, description: "Logout successful" })
  @ApiResponse({ status: 401, description: "Unauthorized" })
  async logout(@CurrentUser("id") userId: number): Promise<SuccessWithOptionalMessageResponse> {
    return this.authService.logout(userId);
  }

  @Post("change-password")
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Change current user password" })
  @ApiResponse({ status: 200, description: "Password changed successfully" })
  @ApiResponse({ status: 401, description: "Current password is incorrect" })
  async changePassword(
    @CurrentUser("id") currentUserId: number,
    @Body() dto: ChangePasswordDto,
  ): Promise<SuccessResponse> {
    return this.authService.changePassword(currentUserId, dto);
  }
}
