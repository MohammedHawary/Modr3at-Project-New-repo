import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";

/**
 * UnitScopeGuard ensures that users with UNIT userType can only access data
 * belonging to their assigned unit.
 *
 * Applied to: barracks, bathrooms, custom-broken-items, shooting-tests, supply-distributions
 */
@Injectable()
export class UnitScopeGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const { user, query } = request;

    // Only apply scoping for UNIT users
    if (user.userType !== "UNIT") {
      return true;
    }

    if (!user.unitId) {
      throw new ForbiddenException("Unit access required");
    }

    // Inject unitId into query/params for filtering
    if (query) {
      query.unitId = user.unitId;
    }

    return true;
  }
}
