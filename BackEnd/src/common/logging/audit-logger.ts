import path from "node:path";
import winston from "winston";
import "winston-daily-rotate-file";

export type AuditEvent =
  | "LOGIN_SUCCESS"
  | "LOGIN_FAILED"
  | "LOGOUT"
  | "PASSWORD_CHANGE"
  | "PASSWORD_CHANGE_FAILED"
  | "TOKEN_INVALIDATED"
  | "USER_CREATED"
  | "USER_UPDATED"
  | "USER_DELETED"
  | "ROLE_CHANGED"
  | "PERMISSION_DENIED"
  | "UNIT_ACCESS_DENIED"
  | "FORBIDDEN_ACCESS_ATTEMPT"
  | "UNAUTHORIZED_ACCESS_ATTEMPT"
  | "FILE_UPLOAD"
  | "FILE_UPLOAD_FAILED"
  | "DATA_ACCESS"
  | "DATA_CREATE"
  | "DATA_UPDATE"
  | "DATA_DELETE"
  | "RATE_LIMIT_EXCEEDED"
  | "VALIDATION_ERROR"
  | "REQUEST_REJECTED";

const SENSITIVE_FIELDS = new Set([
  "password",
  "currentPassword",
  "newPassword",
  "confirmPassword",
  "token",
  "accessToken",
  "refreshToken",
  "secret",
  "apiKey",
  "api_key",
  "authorization",
  "cookie",
  "x-api-key",
  "creditCard",
  "ssn",
  "nationalId",
]);

function redactObject(obj: Record<string, unknown>): Record<string, unknown> {
  if (!obj || typeof obj !== "object") {
    return obj as Record<string, unknown>;
  }

  const redacted: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(obj)) {
    const lowerKey = key.toLowerCase();

    if (SENSITIVE_FIELDS.has(lowerKey) || SENSITIVE_FIELDS.has(key)) {
      redacted[key] = "[REDACTED]";
    } else if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      redacted[key] = redactObject(value as Record<string, unknown>);
    } else if (Array.isArray(value)) {
      redacted[key] = value.map((item) =>
        typeof item === "object" && item !== null
          ? redactObject(item as Record<string, unknown>)
          : item,
      );
    } else {
      redacted[key] = value;
    }
  }

  return redacted;
}

export type AuditLogEntry = {
  event: AuditEvent;
  timestamp: string;
  userId?: number;
  username?: string;
  role?: string;
  userType?: string;
  unitId?: number | null;
  targetUserId?: number;
  targetType?: string;
  targetId?: number | string;
  ip?: string;
  userAgent?: string;
  path?: string;
  method?: string;
  statusCode?: number;
  success: boolean;
  reason?: string;
  payload?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
};

let auditLogger: winston.Logger | null = null;

export async function initAuditLogger(): Promise<winston.Logger> {
  if (auditLogger) {
    return auditLogger;
  }

  const logDir = process.env.LOG_DIR ?? "logs";
  const auditLogFile = path.join(process.cwd(), logDir, "audit.log");

  const maxFiles = Number.parseInt(process.env.AUDIT_MAX_FILES ?? "30", 10);

  const auditLogDir = path.dirname(auditLogFile);
  const auditBaseName = path.basename(auditLogFile, path.extname(auditLogFile));

  auditLogger = winston.createLogger({
    level: process.env.AUDIT_LOG_LEVEL ?? "info",
    format: winston.format.combine(winston.format.timestamp(), winston.format.json()),
    transports: [
      new winston.transports.DailyRotateFile({
        filename: path.join(auditLogDir, `${auditBaseName}-%DATE%.log`),
        datePattern: "YYYY-MM-DD",
        maxFiles: maxFiles,
        zippedArchive: true,
      }),
    ],
  });

  return auditLogger;
}

export interface AuditLogParams {
  userId?: number;
  username?: string;
  role?: string;
  userType?: string;
  unitId?: number | null;
  targetUserId?: number;
  targetType?: string;
  targetId?: number | string;
  ip?: string;
  userAgent?: string;
  path?: string;
  method?: string;
  statusCode?: number;
  success: boolean;
  reason?: string;
  payload?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
}

export function logAudit(event: AuditEvent, data: AuditLogParams): void {
  if (!auditLogger) {
    console.warn("[Audit] Logger not initialized, skipping audit log");
    return;
  }

  const sanitizedPayload = data.payload ? redactObject(data.payload) : undefined;

  const entry: AuditLogEntry = {
    event,
    timestamp: new Date().toISOString(),
    ...data,
    payload: sanitizedPayload,
  };

  auditLogger.info(entry);
}

export function logAuditWithRequest(
  event: AuditEvent,
  request: {
    user?: Record<string, unknown>;
    headers?: Record<string, unknown>;
    query?: Record<string, unknown>;
    body?: Record<string, unknown>;
    params?: Record<string, unknown>;
    method?: string;
    url?: string;
    ip?: string;
  },
  data: Omit<
    AuditLogParams,
    "userId" | "username" | "role" | "userType" | "unitId" | "ip" | "userAgent" | "path" | "method"
  >,
): void {
  const user = request.user as Record<string, unknown> | undefined;

  const payload =
    request.body || request.query || request.params
      ? {
          ...(request.body as Record<string, unknown>),
          ...(request.query as Record<string, unknown>),
          ...(request.params as Record<string, unknown>),
        }
      : undefined;

  logAudit(event, {
    userId: user?.id as number | undefined,
    username: user?.username as string | undefined,
    role: user?.role as string | undefined,
    userType: user?.userType as string | undefined,
    unitId: user?.unitId as number | null | undefined,
    ip:
      (request.headers?.["x-forwarded-for"] as string | undefined) ||
      (request.headers?.["x-real-ip"] as string | undefined) ||
      request.ip,
    userAgent: request.headers?.["user-agent"] as string | undefined,
    path: request.url,
    method: request.method,
    ...data,
    payload,
  });
}
