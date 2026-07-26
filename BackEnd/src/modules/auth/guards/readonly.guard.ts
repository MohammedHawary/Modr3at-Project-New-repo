import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { READONLY_ROLES } from "../constants/roles.constants.js";

/**
 * ReadonlyGuard blocks write operations (POST, PUT, DELETE, PATCH) for read-only roles.
 *
 * Applied to: viewer, leader, leader2
 */
@Injectable()
export class ReadonlyGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const { user, method } = request;

    if (!READONLY_ROLES.includes(user.role)) {
      return true;
    }

    // Allow GET and OPTIONS requests
    if (method === "GET" || method === "OPTIONS") {
      return true;
    }

    // Block write operations
    throw new ForbiddenException("Read-only access - write operations not allowed");
  }
}
