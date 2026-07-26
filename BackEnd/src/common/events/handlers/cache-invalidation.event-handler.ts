import { Injectable, Logger } from "@nestjs/common";
import { OnEvent } from "@nestjs/event-emitter";
import { InvalidationService } from "@/common/cache/invalidation.service.js";

interface DataChangedPayload {
  entity: string;
  entityId: number;
  action: "CREATE" | "UPDATE" | "DELETE";
}

@Injectable()
export class CacheInvalidationEventHandler {
  private readonly logger = new Logger(CacheInvalidationEventHandler.name);

  constructor(private readonly invalidationService: InvalidationService) {}

  @OnEvent("data.changed")
  async handleDataChanged(payload: DataChangedPayload) {
    try {
      switch (payload.entity.toLowerCase()) {
        case "unit":
          await this.invalidationService.invalidateUnits();
          break;
        case "subunit":
        case "sub-unit":
          await this.invalidationService.invalidateSubUnits();
          break;
        case "phase":
          await this.invalidationService.invalidatePhases();
          break;
        case "weapon":
          await this.invalidationService.invalidateWeapons();
          break;
        case "specialization":
          await this.invalidationService.invalidateSpecializations();
          break;
        case "barracks":
          await this.invalidationService.invalidateBarracks();
          break;
        case "bathroom":
          await this.invalidationService.invalidateBathrooms();
          break;
        case "attendancetype":
        case "attendance-type":
          await this.invalidationService.invalidateAttendanceTypes();
          break;
        case "subattendancetype":
        case "sub-attendance-type":
          await this.invalidationService.invalidateSubAttendanceTypes();
          break;
        case "punishmenttype":
        case "punishment-type":
          await this.invalidationService.invalidatePunishmentTypes();
          break;
        case "shootingtype":
        case "shooting-type":
          await this.invalidationService.invalidateShootingTypes();
          break;
        case "literacycourse":
        case "literacy-course":
          await this.invalidationService.invalidateLiteracyCourses();
          break;
        case "supplyitem":
        case "supply-item":
          await this.invalidationService.invalidateSupplyItems();
          break;
        case "transferunit":
        case "transfer-unit":
          await this.invalidationService.invalidateTransferUnits();
          break;
        case "socialstatustype":
        case "social-status-type":
          await this.invalidationService.invalidateSocialStatusTypes();
          break;
        default:
          this.logger.warn(`No cache invalidation handler for entity: ${payload.entity}`);
      }
    } catch (error) {
      this.logger.error(`Failed to invalidate cache for ${payload.entity}`, error);
    }
  }

  @OnEvent("unit.updated")
  async handleUnitUpdated(payload: { unitId: number }) {
    await this.invalidationService.invalidateUnitData(payload.unitId);
  }

  @OnEvent("soldier.created")
  async handleSoldierCreated(payload: { unitId?: number }) {
    if (payload.unitId) {
      await this.invalidationService.invalidateUnitData(payload.unitId);
    }
  }

  @OnEvent("soldier.updated")
  async handleSoldierUpdated(payload: { unitId?: number }) {
    if (payload.unitId) {
      await this.invalidationService.invalidateUnitData(payload.unitId);
    }
  }
}
