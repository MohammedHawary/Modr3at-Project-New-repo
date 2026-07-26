import { Module } from "@nestjs/common";
import { PassportModule } from "@nestjs/passport";
import { JwtModule } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";
import { AuthController } from "@/modules/auth/auth.controller.js";
import { AuthService } from "@/modules/auth/auth.service.js";
import { JwtStrategy } from "@/modules/auth/strategies/jwt.strategy.js";
import { JwtAuthGuard } from "@/modules/auth/guards/jwt-auth.guard.js";
import { RolesGuard } from "@/modules/auth/guards/roles.guard.js";
import { UserTypeGuard } from "@/modules/auth/guards/user-type.guard.js";
import { UnitScopeGuard } from "@/modules/auth/guards/unit-scope.guard.js";
import { UsersModule } from "@/modules/users/users.module.js";

function parseExpiration(exp: string | undefined): number {
  if (!exp) return 604800;
  const match = exp.match(/^(\d+)([dhms]?)$/);
  if (!match) return 604800;
  const value = parseInt(match[1], 10);
  const unit = match[2] || "s";
  switch (unit) {
    case "d":
      return value * 86400;
    case "h":
      return value * 3600;
    case "m":
      return value * 60;
    default:
      return value;
  }
}

function validateJwtSecret(secret: string | undefined): string {
  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET must be set and at least 32 characters long");
  }
  return secret;
}

@Module({
  imports: [
    UsersModule,
    PassportModule.register({ defaultStrategy: "jwt" }),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const nodeEnv = config.get<string>("NODE_ENV") || "development";
        const isProduction = nodeEnv === "production";
        const issuer = config.get<string>("JWT_ISSUER");
        const audience = config.get<string>("JWT_AUDIENCE");
        const secret = validateJwtSecret(config.get<string>("JWT_SECRET"));

        if (isProduction && (!issuer || !audience)) {
          throw new Error("JWT_ISSUER and JWT_AUDIENCE are required in production");
        }

        const expiration = isProduction
          ? config.get<string>("JWT_EXPIRATION") || "24h"
          : config.get<string>("JWT_EXPIRATION") || "7d";

        return {
          secret,
          signOptions: {
            expiresIn: parseExpiration(expiration),
            ...(isProduction ? { issuer, audience } : {}),
          },
        };
      },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, JwtAuthGuard, RolesGuard, UserTypeGuard, UnitScopeGuard],
  exports: [JwtAuthGuard, RolesGuard, UserTypeGuard, UnitScopeGuard],
})
export class AuthModule {}
