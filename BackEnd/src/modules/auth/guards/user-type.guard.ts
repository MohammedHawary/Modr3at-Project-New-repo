import { Injectable, CanActivate, ExecutionContext } from "@nestjs/common";
import { Reflector } from "@nestjs/core";

@Injectable()
export class UserTypeGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredTypes = this.reflector.getAllAndOverride<string[]>("userType", [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredTypes) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();
    return requiredTypes.some((type) => user.userType === type);
  }
}
