import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from "@nestjs/common";
import { Observable } from "rxjs";
import { tap } from "rxjs/operators";
import { logAudit, AuditEvent } from "@/common/logging/audit-logger.js";

const EXCLUDED_METHODS = ["OPTIONS", "HEAD"];

const SENSITIVE_ROUTES = ["/auth/login"];

function isSensitiveRoute(path: string): boolean {
  return SENSITIVE_ROUTES.some((route) => path.includes(route));
}

const SENSITIVE_GET_ROUTES = [
  "/soldiers",
  "/users",
  "/medical-visits",
  "/security-records",
  "/health",
];

function isSensitiveGetRoute(path: string): boolean {
  return SENSITIVE_GET_ROUTES.some((route) => path.includes(route));
}

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();

    const method = request.method;
    const path = request.url;
    const route = path.split("?")[0];

    if (EXCLUDED_METHODS.includes(method)) {
      return next.handle();
    }

    const startTime = Date.now();

    return next.handle().pipe(
      tap({
        next: () => {
          const statusCode = response.statusCode;
          const event = this.getAuditEvent(method, statusCode, path);

          const user = request.user as Record<string, unknown> | undefined;
          const userId = user?.id as number | undefined;
          const username = user?.username as string | undefined;
          const role = user?.role as string | undefined;
          const userType = user?.userType as string | undefined;
          const unitId = user?.unitId as number | null | undefined;

          let payload: Record<string, unknown> | undefined;
          if (method !== "GET") {
            payload = request.body;
          } else if (isSensitiveGetRoute(route)) {
            payload = request.query as Record<string, unknown>;
          }

          logAudit(event, {
            userId,
            username,
            role,
            userType,
            unitId,
            ip: this.extractClientIp(request as Record<string, unknown>),
            userAgent: request.headers?.["user-agent"] as string | undefined,
            path,
            method,
            statusCode,
            success: statusCode >= 200 && statusCode < 400,
            targetType: this.extractResourceType(route),
            payload: isSensitiveRoute(route) ? undefined : payload,
            metadata: {
              duration: Date.now() - startTime,
              contentLength: request.headers["content-length"],
            },
          });
        },
        error: (error: unknown) => {
          const err = error as {
            status?: number;
            message?: string;
            name?: string;
          };
          const statusCode = err.status || 500;
          const event = this.getAuditEvent(method, statusCode, path);

          const user = request.user as Record<string, unknown> | undefined;

          logAudit(event, {
            userId: user?.id as number | undefined,
            username: user?.username as string | undefined,
            role: user?.role as string | undefined,
            ip: this.extractClientIp(request as Record<string, unknown>),
            userAgent: request.headers?.["user-agent"] as string | undefined,
            path,
            method,
            statusCode,
            success: false,
            reason: err.message,
            payload: isSensitiveRoute(route) ? undefined : request.body,
            metadata: {
              duration: Date.now() - startTime,
              errorName: err.name,
            },
          });
        },
      }),
    );
  }

  private getAuditEvent(method: string, statusCode: number, path: string): AuditEvent {
    if (statusCode === 429) {
      return "RATE_LIMIT_EXCEEDED";
    }

    if (statusCode >= 400 && statusCode < 500) {
      if (path.includes("/auth/")) {
        return "LOGIN_FAILED";
      }
      return "REQUEST_REJECTED";
    }

    if (statusCode >= 500) {
      return "REQUEST_REJECTED";
    }

    if (method === "GET") return "DATA_ACCESS";
    if (method === "POST") return "DATA_CREATE";
    if (method === "PUT" || method === "PATCH") return "DATA_UPDATE";
    if (method === "DELETE") return "DATA_DELETE";

    return "DATA_ACCESS";
  }

  private extractResourceType(path: string): string | undefined {
    const segments = path.split("/").filter(Boolean);
    const apiIndex = segments.indexOf("api");
    if (apiIndex >= 0 && apiIndex + 1 < segments.length) {
      return segments[apiIndex + 1];
    }
    return undefined;
  }

  private extractClientIp(request: Record<string, unknown>): string | undefined {
    const forwarded = request.headers?.["x-forwarded-for"] as string | undefined;
    if (forwarded) {
      return forwarded.split(",")[0].trim();
    }
    return request.ip as string | undefined;
  }
}
