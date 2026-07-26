import { Injectable, UnauthorizedException } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { ConfigService } from "@nestjs/config";
import { PrismaService } from "@/common/db/prisma.service.js";

export interface JwtPayload {
  sub: number;
  role: string;
  userType: "SYSTEM" | "UNIT";
  jwtVersion: number;
}

function validateJwtSecret(secret: string | undefined): string {
  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET must be set and at least 32 characters long");
  }
  return secret;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    const nodeEnv = config.get<string>("NODE_ENV") || "development";
    const isProduction = nodeEnv === "production";
    const issuer = config.get<string>("JWT_ISSUER");
    const audience = config.get<string>("JWT_AUDIENCE");
    const secret = validateJwtSecret(config.get<string>("JWT_SECRET"));

    if (isProduction && (!issuer || !audience)) {
      throw new Error("JWT_ISSUER and JWT_AUDIENCE are required in production");
    }

    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: secret,
      issuer: isProduction ? issuer : undefined,
      audience: isProduction ? audience : undefined,
    });
  }

  async validate(payload: JwtPayload) {
    if (!payload.sub) {
      throw new UnauthorizedException("Invalid token");
    }

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        jwtVersion: true,
        label: true,
        unitId: true,
      },
    });

    if (!user || payload.jwtVersion !== user.jwtVersion) {
      throw new UnauthorizedException("Token has been invalidated");
    }

    return {
      id: payload.sub,
      label: user.label,
      role: payload.role,
      userType: payload.userType,
      unitId: user.unitId,
    };
  }
}
