import { Injectable } from "@nestjs/common";
import { JwtService as NestJwtService } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";
import { PrismaService } from "@/common/db/prisma.service.js";
import type { JwtPayload } from "../strategies/jwt.strategy.js";

@Injectable()
export class JwtTokenService {
  constructor(
    private readonly jwtService: NestJwtService,
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  async generateToken(payload: JwtPayload): Promise<string> {
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: { jwtVersion: true },
    });

    const tokenPayload = {
      ...payload,
      jwtVersion: user?.jwtVersion ?? 0,
    };

    return this.jwtService.signAsync(tokenPayload);
  }

  async invalidateUserTokens(userId: number): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { jwtVersion: { increment: 1 } },
    });
  }

  async isTokenValid(payload: JwtPayload): Promise<boolean> {
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: { jwtVersion: true },
    });

    if (!user) {
      return false;
    }

    return payload.jwtVersion === user.jwtVersion;
  }
}
