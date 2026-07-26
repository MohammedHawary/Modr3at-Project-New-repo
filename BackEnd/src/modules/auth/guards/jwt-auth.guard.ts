import { Injectable, UnauthorizedException } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";

@Injectable()
export class JwtAuthGuard extends AuthGuard("jwt") {
  override handleRequest<TUser = unknown>(err: Error | null, user: TUser): TUser {
    if (err || !user) {
      throw (
        err ||
        new UnauthorizedException({
          statusCode: 401,
          errorCode: "ERR_AUTH_000",
          error: "Unauthorized",
          message: "لم يتم تقديم الرمز المميز",
          messageEn: "No token provided",
          timestamp: new Date().toISOString(),
        })
      );
    }
    return user;
  }
}
