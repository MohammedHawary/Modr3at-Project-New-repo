import { Injectable, UnauthorizedException, ForbiddenException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { EventEmitter2 } from "@nestjs/event-emitter";
import bcrypt from "bcryptjs";
import { Prisma } from "@/generated/prisma/client.js";
import { LoginDto } from "@/modules/auth/dtos/login.dto.js";
import { AuthResponseDto } from "@/modules/auth/dtos/auth-response.dto.js";
import { ChangePasswordDto } from "@/modules/auth/dtos/change-password.dto.js";
import { VerifyLoginDto } from "@/modules/auth/dtos/verify-login.dto.js";
import { UsersRepository } from "@/modules/users/users.repository.js";
import { UserWithPasswordAndUnit } from "@/modules/users/types/user.types.js";
import type {
  SuccessResponse,
  SuccessWithOptionalMessageResponse,
  SuccessWithRoleUserContextResponse,
} from "@/common/types/api-response.types.js";

const userWithAuthUnitQueryArgs = {
  include: {
    unit: {
      select: {
        id: true,
        name: true,
      },
    },
  },
} satisfies Prisma.UserDefaultArgs;

const userPasswordOnlyQueryArgs = {
  select: {
    id: true,
    password: true,
    jwtVersion: true,
  },
} satisfies Prisma.UserDefaultArgs;

@Injectable()
export class AuthService {
  private readonly saltRounds: number;

  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly eventEmitter: EventEmitter2,
  ) {
    this.saltRounds = parseInt(this.configService.get<string>("PASSWORD_SALT_ROUNDS") || "12");
  }

  async login(dto: LoginDto): Promise<AuthResponseDto> {
    const user = await this.usersRepository.findUnique<UserWithPasswordAndUnit>({
      where: { username: dto.username },
      ...userWithAuthUnitQueryArgs,
    });

    if (!user) {
      this.eventEmitter.emit("login.failed", {
        username: dto.username,
        reason: "User not found",
      });
      throw new UnauthorizedException("Invalid credentials");
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password);
    if (!isPasswordValid) {
      this.eventEmitter.emit("login.failed", {
        username: dto.username,
        reason: "Invalid password",
      });
      throw new UnauthorizedException("Invalid credentials");
    }

    this.eventEmitter.emit("login.success", {
      userId: user.id,
      username: dto.username,
      role: user.role,
    });

    const payload = {
      sub: user.id,
      role: user.role,
      userType: user.userType,
      jwtVersion: user.jwtVersion,
    };

    const nodeEnv = this.configService.get<string>("NODE_ENV") || "development";
    const isProduction = nodeEnv === "production";

    const jwtOptions: Record<string, unknown> = {};
    if (isProduction) {
      jwtOptions.issuer = this.configService.get<string>("JWT_ISSUER");
      jwtOptions.audience = this.configService.get<string>("JWT_AUDIENCE");
    }

    const accessToken = await this.jwtService.signAsync(payload, jwtOptions);

    return {
      accessToken,
      userType: user.userType,
      user: {
        id: user.id,
        label: user.label,
        role: user.role,
        unitId: user.unitId,
        unit: user.unit,
      },
    };
  }

  async verifyLogin(dto: VerifyLoginDto): Promise<SuccessWithRoleUserContextResponse> {
    const user = await this.usersRepository.findUnique<UserWithPasswordAndUnit>({
      where: { militaryId: dto.militaryId },
      ...userWithAuthUnitQueryArgs,
    });

    if (!user) {
      return { success: false };
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password);
    if (!isPasswordValid) {
      return { success: false };
    }

    return {
      success: true,
      role: user.role,
      userId: user.id,
      unitId: user.unitId,
    };
  }

  async changePassword(currentUserId: number, dto: ChangePasswordDto): Promise<SuccessResponse> {
    if (currentUserId !== dto.userId) {
      throw new ForbiddenException("You can only change your own password");
    }

    const user = await this.usersRepository.findUnique({
      where: { id: dto.userId },
      ...userPasswordOnlyQueryArgs,
    });

    if (!user) {
      throw new UnauthorizedException("Invalid credentials");
    }

    const isPasswordValid = await bcrypt.compare(dto.currentPassword, user.password);

    if (!isPasswordValid) {
      this.eventEmitter.emit("audit.log", {
        event: "PASSWORD_CHANGE_FAILED",
        userId: dto.userId,
        success: false,
        reason: "Invalid current password",
      });
      throw new UnauthorizedException("Invalid credentials");
    }

    const password = await bcrypt.hash(dto.newPassword, this.saltRounds);

    await this.usersRepository.update({
      where: { id: dto.userId },
      data: { password },
    });

    this.eventEmitter.emit("data.updated", {
      entity: "user",
      entityId: dto.userId,
    });

    return { success: true };
  }

  async logout(userId: number): Promise<SuccessWithOptionalMessageResponse> {
    await this.usersRepository.update({
      where: { id: userId },
      data: { jwtVersion: { increment: 1 } },
    });

    this.eventEmitter.emit("logout", { userId });

    return { success: true, message: "Logged out successfully" };
  }

  async getCurrentUser(userId: number): Promise<AuthResponseDto["user"]> {
    const user = await this.usersRepository.findUnique<UserWithPasswordAndUnit>({
      where: { id: userId },
      ...userWithAuthUnitQueryArgs,
    });

    if (!user) {
      throw new UnauthorizedException("Invalid credentials");
    }

    return {
      id: user.id,
      label: user.label,
      role: user.role,
      unitId: user.unitId,
      unit: user.unit,
    };
  }
}
