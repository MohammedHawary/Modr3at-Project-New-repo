import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { EventEmitter2 } from "@nestjs/event-emitter";

type RequestUser = {
  role?: string;
  userType?: "SYSTEM" | "UNIT";
  unitId?: number | null;
  id?: number;
};

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private eventEmitter: EventEmitter2,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user as RequestUser | undefined;
    this.enforceUnitScope(request, user);

    const requiredRoles = this.reflector.getAllAndOverride<string[]>("roles", [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles) {
      return true;
    }

    if (!user) {
      this.eventEmitter.emit("audit.log", {
        event: "UNAUTHORIZED_ACCESS_ATTEMPT",
        path: request.url,
        method: request.method,
        success: false,
        reason: "No user in request",
      });
      return false;
    }

    const hasRole = requiredRoles.some((role) => user.role === role);
    if (!hasRole) {
      this.eventEmitter.emit("audit.log", {
        event: "FORBIDDEN_ACCESS_ATTEMPT",
        userId: user.id,
        role: user.role,
        userType: user.userType,
        unitId: user.unitId,
        path: request.url,
        method: request.method,
        success: false,
        reason: `Insufficient role. Required: ${requiredRoles.join(", ")}, Has: ${user.role}`,
      });
    }

    return hasRole;
  }

  private enforceUnitScope(request: Record<string, any>, user: RequestUser | undefined): void {
    if (user?.userType !== "UNIT") {
      return;
    }

    if (!user.unitId) {
      this.eventEmitter.emit("audit.log", {
        event: "UNIT_ACCESS_DENIED",
        userId: user?.id,
        role: user?.role,
        userType: user?.userType,
        path: request.url,
        method: request.method,
        success: false,
        reason: "Unit ID not assigned to user",
      });
      throw new ForbiddenException("Unit access required");
    }

    const containers = [request.query, request.params];
    for (const container of containers) {
      if (!container || typeof container !== "object") {
        continue;
      }

      if ("unitId" in container && container.unitId !== undefined && container.unitId !== null) {
        const requestedUnitId = this.parseUnitId(container.unitId);
        if (requestedUnitId !== user.unitId) {
          this.eventEmitter.emit("audit.log", {
            event: "UNIT_ACCESS_DENIED",
            userId: user.id,
            role: user.role,
            userType: user.userType,
            unitId: user.unitId,
            targetType: "unit",
            targetId: requestedUnitId ?? undefined,
            path: request.url,
            method: request.method,
            success: false,
            reason: "Cross-unit access attempt",
          });
          throw new ForbiddenException("Cross-unit access is not allowed");
        }
      }

      container.unitId = user.unitId;
    }

    const body = request.body;
    if (!body || typeof body !== "object") {
      return;
    }

    if ("unitId" in body && body.unitId !== undefined && body.unitId !== null) {
      const requestedUnitId = this.parseUnitId(body.unitId);
      if (requestedUnitId !== user.unitId) {
        this.eventEmitter.emit("audit.log", {
          event: "UNIT_ACCESS_DENIED",
          userId: user.id,
          role: user.role,
          userType: user.userType,
          unitId: user.unitId,
          targetType: "unit",
          targetId: requestedUnitId ?? undefined,
          path: request.url,
          method: request.method,
          success: false,
          reason: "Cross-unit access attempt",
        });
        throw new ForbiddenException("Cross-unit access is not allowed");
      }
    }
  }

  private parseUnitId(unitId: unknown): number | null {
    if (typeof unitId === "number" && Number.isFinite(unitId)) {
      return unitId;
    }

    if (typeof unitId === "string" && unitId.trim().length > 0) {
      const parsed = Number(unitId);
      return Number.isFinite(parsed) ? parsed : null;
    }

    return null;
  }
}
