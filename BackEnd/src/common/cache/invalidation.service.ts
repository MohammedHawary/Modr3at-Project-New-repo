import { Injectable, OnModuleDestroy } from "@nestjs/common";
import { CacheService } from "./cache.service.js";

const CACHE_KEYS = {
  UNITS: "units",
  PHASES: "phases",
  SUB_UNITS: "sub-units",
  WEAPONS: "weapons",
  SPECIALIZATIONS: "specializations",
  BARRACKS: "barracks",
  BATHROOMS: "bathrooms",
  ATTENDANCE_TYPES: "attendance-types",
  SUB_ATTENDANCE_TYPES: "sub-attendance-types",
  PUNISHMENT_TYPES: "punishment-types",
  SHOOTING_TYPES: "shooting-types",
  LITERACY_COURSES: "literacy-courses",
  SUPPLY_ITEMS: "supply-items",
  TRANSFER_UNITS: "transfer-units",
  SOCIAL_STATUS_TYPES: "social-status-types",
};

const TTL_SECONDS = {
  UNITS: 86400,
  PHASES: 86400,
  SUB_UNITS: 86400,
  REFERENCE_DATA: 86400,
};

@Injectable()
export class InvalidationService implements OnModuleDestroy {
  constructor(private readonly cacheService: CacheService) {}

  async onModuleDestroy() {}

  async invalidateAll(): Promise<void> {
    await this.cacheService.reset();
  }

  async invalidateUnits(): Promise<void> {
    await this.cacheService.delByPrefix(CACHE_KEYS.UNITS);
  }

  async invalidatePhases(): Promise<void> {
    await this.cacheService.delByPrefix(CACHE_KEYS.PHASES);
  }

  async invalidateSubUnits(unitId?: number): Promise<void> {
    if (unitId) {
      await this.cacheService.del(`${CACHE_KEYS.SUB_UNITS}:unit:${unitId}`);
    } else {
      await this.cacheService.delByPrefix(CACHE_KEYS.SUB_UNITS);
    }
  }

  async invalidateWeapons(): Promise<void> {
    await this.cacheService.delByPrefix(CACHE_KEYS.WEAPONS);
  }

  async invalidateSpecializations(): Promise<void> {
    await this.cacheService.delByPrefix(CACHE_KEYS.SPECIALIZATIONS);
  }

  async invalidateBarracks(subUnitId?: number): Promise<void> {
    if (subUnitId) {
      await this.cacheService.del(`${CACHE_KEYS.BARRACKS}:subUnit:${subUnitId}`);
    } else {
      await this.cacheService.delByPrefix(CACHE_KEYS.BARRACKS);
    }
  }

  async invalidateBathrooms(subUnitId?: number): Promise<void> {
    if (subUnitId) {
      await this.cacheService.del(`${CACHE_KEYS.BATHROOMS}:subUnit:${subUnitId}`);
    } else {
      await this.cacheService.delByPrefix(CACHE_KEYS.BATHROOMS);
    }
  }

  async invalidateAttendanceTypes(): Promise<void> {
    await this.cacheService.delByPrefix(CACHE_KEYS.ATTENDANCE_TYPES);
  }

  async invalidateSubAttendanceTypes(attendanceTypeId?: number): Promise<void> {
    if (attendanceTypeId) {
      await this.cacheService.del(`${CACHE_KEYS.SUB_ATTENDANCE_TYPES}:type:${attendanceTypeId}`);
    } else {
      await this.cacheService.delByPrefix(CACHE_KEYS.SUB_ATTENDANCE_TYPES);
    }
  }

  async invalidatePunishmentTypes(): Promise<void> {
    await this.cacheService.delByPrefix(CACHE_KEYS.PUNISHMENT_TYPES);
  }

  async invalidateShootingTypes(): Promise<void> {
    await this.cacheService.delByPrefix(CACHE_KEYS.SHOOTING_TYPES);
  }

  async invalidateLiteracyCourses(): Promise<void> {
    await this.cacheService.delByPrefix(CACHE_KEYS.LITERACY_COURSES);
  }

  async invalidateSupplyItems(): Promise<void> {
    await this.cacheService.delByPrefix(CACHE_KEYS.SUPPLY_ITEMS);
  }

  async invalidateTransferUnits(): Promise<void> {
    await this.cacheService.delByPrefix(CACHE_KEYS.TRANSFER_UNITS);
  }

  async invalidateSocialStatusTypes(): Promise<void> {
    await this.cacheService.delByPrefix(CACHE_KEYS.SOCIAL_STATUS_TYPES);
  }

  async invalidateUnitData(unitId: number): Promise<void> {
    await Promise.all([
      this.invalidateSubUnits(unitId),
      this.cacheService.del(`unit:${unitId}:soldiers`),
      this.cacheService.del(`unit:${unitId}:stats`),
    ]);
  }

  getTTL(key: string): number {
    if (key.startsWith(CACHE_KEYS.UNITS) || key.startsWith(CACHE_KEYS.PHASES)) {
      return TTL_SECONDS.UNITS;
    }
    if (key.startsWith(CACHE_KEYS.SUB_UNITS)) {
      return TTL_SECONDS.SUB_UNITS;
    }
    return TTL_SECONDS.REFERENCE_DATA;
  }
}

export { CACHE_KEYS, TTL_SECONDS };
