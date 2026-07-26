import { Injectable, Logger } from "@nestjs/common";
import { OnEvent } from "@nestjs/event-emitter";
import { logAudit, AuditEvent } from "@/common/logging/audit-logger.js";

interface AuditPayload {
  userId?: number;
  username?: string;
  role?: string;
  userType?: string;
  unitId?: number | null;
  targetUserId?: number;
  targetType?: string;
  targetId?: number | string;
  success: boolean;
  reason?: string;
  payload?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
}

@Injectable()
export class AuditEventHandler {
  private readonly logger = new Logger(AuditEventHandler.name);

  @OnEvent("audit.log")
  handleAuditEvent(payload: AuditPayload & { event: AuditEvent }) {
    try {
      logAudit(payload.event, {
        userId: payload.userId,
        username: payload.username,
        role: payload.role,
        userType: payload.userType,
        unitId: payload.unitId,
        targetUserId: payload.targetUserId,
        targetType: payload.targetType,
        targetId: payload.targetId,
        success: payload.success,
        reason: payload.reason,
        payload: payload.payload,
        metadata: payload.metadata,
      });
    } catch (error) {
      this.logger.error("Failed to log audit event", error);
    }
  }

  @OnEvent("user.created")
  handleUserCreated(payload: { userId: number; username: string; role: string }) {
    logAudit("USER_CREATED", {
      userId: payload.userId,
      success: true,
      payload: { role: payload.role },
    });
  }

  @OnEvent("user.updated")
  handleUserUpdated(payload: { userId: number; updatedBy: number }) {
    logAudit("USER_UPDATED", {
      userId: payload.userId,
      success: true,
    });
  }

  @OnEvent("user.deleted")
  handleUserDeleted(payload: { userId: number; deletedBy: number }) {
    logAudit("USER_DELETED", {
      userId: payload.deletedBy,
      targetUserId: payload.userId,
      success: true,
    });
  }

  @OnEvent("login.success")
  handleLoginSuccess(payload: { userId: number; username: string; role: string }) {
    logAudit("LOGIN_SUCCESS", {
      userId: payload.userId,
      username: payload.username,
      role: payload.role,
      success: true,
    });
  }

  @OnEvent("login.failed")
  handleLoginFailed(payload: { username: string; reason: string }) {
    logAudit("LOGIN_FAILED", {
      username: payload.username,
      success: false,
      reason: payload.reason,
    });
  }

  @OnEvent("logout")
  handleLogout(payload: { userId: number }) {
    logAudit("LOGOUT", {
      userId: payload.userId,
      success: true,
    });
  }

  @OnEvent("data.created")
  handleDataCreated(payload: { entity: string; entityId: number; userId?: number }) {
    logAudit("DATA_CREATE", {
      userId: payload.userId,
      targetType: payload.entity,
      targetId: payload.entityId,
      success: true,
    });
  }

  @OnEvent("data.updated")
  handleDataUpdated(payload: { entity: string; entityId: number; userId?: number }) {
    logAudit("DATA_UPDATE", {
      userId: payload.userId,
      targetType: payload.entity,
      targetId: payload.entityId,
      success: true,
    });
  }

  @OnEvent("data.deleted")
  handleDataDeleted(payload: { entity: string; entityId: number; userId?: number }) {
    logAudit("DATA_DELETE", {
      userId: payload.userId,
      targetType: payload.entity,
      targetId: payload.entityId,
      success: true,
    });
  }
}
