import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "@/common/db/prisma.service.js";
import { getEnumArabicLabel } from "@/common/i18n/enum-translations.js";
import { PROTECTED_SUB_ATTENDANCE_TYPES } from "@/modules/attendance-types/protected-attendance.constants.js";
import { PersonnelResponseDto } from "./dtos/personnel-response.dto.js";
import { UnitPersonnelAnalyticsResponseDto } from "./dtos/unit-personnel-analytics.dto.js";

const PRESENT_SUB_ATTENDANCE_NAME = PROTECTED_SUB_ATTENDANCE_TYPES[0].name;
const BARRACKS_NAME_COLLATOR = new Intl.Collator("ar-EG", {
  numeric: true,
  sensitivity: "base",
});

type AuthenticatedUser = {
  id: number;
  role: string;
  userType: "SYSTEM" | "UNIT";
  unitId: number | null;
};

@Injectable()
export class PersonnelService {
  constructor(private readonly prisma: PrismaService) {}

  private sortBarracksByName<T extends { name: string }>(barracks: T[]): T[] {
    return [...barracks].sort((firstBarracks, secondBarracks) => {
      return BARRACKS_NAME_COLLATOR.compare(firstBarracks.name, secondBarracks.name);
    });
  }

  private resolveUnitId(requestedUnitId: number | undefined, currentUser?: AuthenticatedUser): number {
    if (currentUser?.userType === "UNIT") {
      if (!currentUser.unitId) {
        throw new ForbiddenException("Unit access required");
      }
      if (requestedUnitId && requestedUnitId !== currentUser.unitId) {
        throw new ForbiddenException("Cross-unit access is not allowed");
      }
      return currentUser.unitId;
    }

    if (!requestedUnitId) {
      throw new BadRequestException("unitId is required");
    }

    return requestedUnitId;
  }

  async getPersonnel(phaseId: number): Promise<PersonnelResponseDto> {
    const phase = await this.prisma.phase.findUnique({
      where: { id: phaseId },
    });
    if (!phase) {
      throw new NotFoundException("Phase not found");
    }

    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const startOfNextDay = new Date(startOfDay);
    startOfNextDay.setDate(startOfNextDay.getDate() + 1);

    const [
      arrivedCount,
      arrivedTodayCount,
      unitGroup,
      governorateGroup,
      weaponGroup,
      religionGroup,
      maritalStatusGroup,
      attendanceTypeGroup,
      subAttendanceTypeGroup,
      attendanceTypes,
      subAttendanceTypes,
      units,
      weapons,
    ] = await Promise.all([
      this.prisma.soldier.count({ where: { phaseId } }),
      this.prisma.soldier.count({
        where: {
          phaseId,
          arrivalDate: { gte: startOfDay, lt: startOfNextDay },
        },
      }),
      this.prisma.soldier.groupBy({
        by: ["unitId"],
        where: { phaseId },
        _count: { id: true },
      }),
      this.prisma.soldier.groupBy({
        by: ["governorate"],
        where: { phaseId },
        _count: { id: true },
      }),
      this.prisma.soldier.groupBy({
        by: ["weaponId"],
        where: { phaseId },
        _count: { id: true },
      }),
      this.prisma.soldier.groupBy({
        by: ["religion"],
        where: { phaseId },
        _count: { id: true },
      }),
      this.prisma.soldier.groupBy({
        by: ["maritalStatus"],
        where: { phaseId },
        _count: { id: true },
      }),
      this.prisma.soldier.groupBy({
        by: ["attendanceTypeId"],
        where: { phaseId },
        _count: { id: true },
      }),
      this.prisma.soldier.groupBy({
        by: ["subAttendanceTypeId"],
        where: { phaseId },
        _count: { id: true },
      }),
      this.prisma.attendanceType.findMany({ orderBy: { sortOrder: "asc" } }),
      this.prisma.subAttendanceType.findMany(),
      this.prisma.unit.findMany({ select: { id: true, name: true } }),
      this.prisma.weapon.findMany({ select: { id: true, name: true } }),
    ]);

    const unitMap = new Map(units.map((u) => [u.id, u.name]));
    const weaponMap = new Map(weapons.map((w) => [w.id, w.name]));

    const distributionByUnitCount: Record<string, number> = {};
    let unitsOccupiedCount = 0;
    for (const g of unitGroup) {
      if (g.unitId !== null) {
        const name = unitMap.get(g.unitId) ?? `Unit ${g.unitId}`;
        distributionByUnitCount[name] = g._count.id;
        unitsOccupiedCount++;
      }
    }

    const distributionByGovernorate: Record<string, number> = {};
    for (const g of governorateGroup) {
      if (g.governorate !== null) {
        distributionByGovernorate[g.governorate] = g._count.id;
      }
    }

    const distributionByWeapon: Record<string, number> = {};
    for (const g of weaponGroup) {
      if (g.weaponId !== null) {
        const name = weaponMap.get(g.weaponId) ?? `Weapon ${g.weaponId}`;
        distributionByWeapon[name] = g._count.id;
      }
    }

    const religion = { muslimsCount: 0, christianCount: 0 };
    for (const g of religionGroup) {
      if (g.religion === "MUSLIM") religion.muslimsCount = g._count.id;
      if (g.religion === "CHRISTIAN") religion.christianCount = g._count.id;
    }

    const maritalStatus = { marriedCount: 0, singleCount: 0 };
    for (const g of maritalStatusGroup) {
      if (g.maritalStatus === "MARRIED") maritalStatus.marriedCount = g._count.id;
      if (g.maritalStatus === "SINGLE") maritalStatus.singleCount = g._count.id;
    }

    const attTypeCountMap = new Map(attendanceTypeGroup.map((g) => [g.attendanceTypeId, g._count.id]));
    const subAttTypeCountMap = new Map(subAttendanceTypeGroup.map((g) => [g.subAttendanceTypeId, g._count.id]));
    const presentSubAttendanceType = subAttendanceTypes.find((sub) => sub.name === PRESENT_SUB_ATTENDANCE_NAME);

    const subAttByParentId = new Map<number, typeof subAttendanceTypes>();
    for (const sub of subAttendanceTypes) {
      const list = subAttByParentId.get(sub.attendanceTypeId) ?? [];
      list.push(sub);
      subAttByParentId.set(sub.attendanceTypeId, list);
    }

    const attendance: {
      name: string;
      count: number;
      affectsStrength: boolean;
      subAttendance: { name: string; count: number }[];
    }[] = [];
    let actualPowerCount = 0;
    let outsidePowerCount = 0;

    for (const attType of attendanceTypes) {
      const count = attTypeCountMap.get(attType.id) ?? 0;
      const subAtts = subAttByParentId.get(attType.id) ?? [];

      const subAttendance = subAtts.map((sub) => ({
        name: sub.name,
        count: subAttTypeCountMap.get(sub.id) ?? 0,
      }));

      attendance.push({ name: attType.name, count, affectsStrength: attType.affectsStrength, subAttendance });

      if (attType.id === presentSubAttendanceType?.attendanceTypeId) {
        actualPowerCount = subAttTypeCountMap.get(presentSubAttendanceType.id) ?? 0;
      }
    }

    outsidePowerCount = Math.max(0, arrivedCount - actualPowerCount);

    const notArrivedCount = Math.max(0, phase.expectedCount - arrivedCount);
    const percentageOfArrived =
      phase.expectedCount > 0
        ? Math.round((arrivedCount / phase.expectedCount) * 100 * 100) / 100
        : 0;

    const attendanceRate =
      arrivedCount > 0
        ? Math.round((actualPowerCount / arrivedCount) * 100 * 100) / 100
        : 0;

    return {
      phase: {
        expectedCount: phase.expectedCount,
        arrivedCount,
        notArrivedCount,
        percentageOfArrived,
      },
      cards: {
        totalArrivedCount: arrivedCount,
        unitsOccupiedCount,
        governmentsOccupiedCount: governorateGroup.length,
        arrivedThisDayCount: arrivedTodayCount,
      },
      distributionByUnitCount,
      distributionByGovernorate,
      distributionByWeapon,
      religion,
      maritalStatus,
      attendance,
      attendanceCards: {
        actualPowerCount,
        outsidePowerCount,
        attendanceRate,
      },
    };
  }

  async getUnitPersonnelAnalytics(
    phaseId: number,
    requestedUnitId: number | undefined,
    currentUser?: AuthenticatedUser,
  ): Promise<UnitPersonnelAnalyticsResponseDto> {
    const unitId = this.resolveUnitId(requestedUnitId, currentUser);

    const phase = await this.prisma.phase.findUnique({ where: { id: phaseId } });
    if (!phase) {
      throw new NotFoundException("Phase not found");
    }

    const [
      attendanceTypes,
      subAttendanceTypes,
      subUnits,
      barracks,
      bathrooms,
      totalSoldiers,
      housed,
      attendanceGroup,
      subAttendanceGroup,
      economicGroup,
      subUnitGroup,
    ] = await Promise.all([
      this.prisma.attendanceType.findMany({
        select: { id: true, name: true, affectsStrength: true },
      }),
      this.prisma.subAttendanceType.findMany({
        select: { id: true, name: true, attendanceTypeId: true },
      }),
      this.prisma.subUnit.findMany({
        where: { unitId },
        select: { id: true, name: true },
      }),
      this.prisma.barracks.findMany({
        where: { subUnit: { unitId } },
        select: {
          id: true,
          name: true,
          subUnitId: true,
          capacity: true,
          brokenBeds: true,
          brokenLockers: true,
        },
      }),
      this.prisma.bathroom.findMany({
        where: { subUnit: { unitId } },
        select: {
          sinksTotal: true,
          sinksBroken: true,
          toiletsTotal: true,
          toiletsBroken: true,
          urinalsTotal: true,
          urinalsBroken: true,
        },
      }),
      this.prisma.soldier.count({ where: { unitId, phaseId } }),
      this.prisma.soldier.count({ where: { unitId, phaseId, barracksId: { not: null } } }),
      this.prisma.soldier.groupBy({
        by: ["attendanceTypeId"],
        where: { unitId, phaseId },
        _count: { id: true },
      }),
      this.prisma.soldier.groupBy({
        by: ["subAttendanceTypeId"],
        where: { unitId, phaseId },
        _count: { id: true },
      }),
      this.prisma.soldier.groupBy({
        by: ["economicStatus"],
        where: { unitId, phaseId },
        _count: { id: true },
      }),
      this.prisma.soldier.groupBy({
        by: ["subUnitId"],
        where: { unitId, phaseId },
        _count: { id: true },
      }),
    ]);

    const barracksIds = barracks.map((item) => item.id);
    const occupiedByBarracks = barracksIds.length
      ? await this.prisma.soldier.groupBy({
          by: ["barracksId"],
          where: {
            unitId,
            phaseId,
            barracksId: { in: barracksIds },
          },
          _count: { id: true },
        })
      : [];

    const attendanceTypeById = new Map(attendanceTypes.map((item) => [item.id, item]));
    const subUnitNameById = new Map(subUnits.map((item) => [item.id, item.name]));
    const occupiedByBarracksId = new Map(
      occupiedByBarracks
        .filter((item) => item.barracksId !== null)
        .map((item) => [item.barracksId as number, item._count.id]),
    );
    const attendanceCountById = new Map(
      attendanceGroup
        .filter((item) => item.attendanceTypeId !== null)
        .map((item) => [item.attendanceTypeId as number, item._count.id]),
    );
    const subAttendanceCountById = new Map(
      subAttendanceGroup
        .filter((item) => item.subAttendanceTypeId !== null)
        .map((item) => [item.subAttendanceTypeId as number, item._count.id]),
    );
    const presentSubAttendanceType = subAttendanceTypes.find((item) => item.name === PRESENT_SUB_ATTENDANCE_NAME);
    const subAttendanceByParentId = new Map<number, { id: number; name: string; attendanceTypeId: number }[]>();
    for (const subAttendanceType of subAttendanceTypes) {
      const list = subAttendanceByParentId.get(subAttendanceType.attendanceTypeId) ?? [];
      list.push(subAttendanceType);
      subAttendanceByParentId.set(subAttendanceType.attendanceTypeId, list);
    }

    const byAttendance: Array<{
      name: string;
      count: number;
      affectsStrength: boolean;
      subAttendance: Array<{ name: string; count: number }>;
    }> = [];
    let actualPowerCount = 0;
    let outsidePowerCount = 0;

    for (const attendanceType of attendanceTypes.sort((left, right) => left.id - right.id)) {
      const count = attendanceCountById.get(attendanceType.id) ?? 0;
      const subAttendance = (subAttendanceByParentId.get(attendanceType.id) ?? []).map((subAttendanceType) => ({
        name: subAttendanceType.name,
        count: subAttendanceCountById.get(subAttendanceType.id) ?? 0,
      }));

      byAttendance.push({
        name: attendanceType.name,
        count,
        affectsStrength: attendanceType.affectsStrength,
        subAttendance,
      });

      if (attendanceType.id === presentSubAttendanceType?.attendanceTypeId) {
        actualPowerCount = subAttendanceCountById.get(presentSubAttendanceType.id) ?? 0;
      }
    }

    outsidePowerCount = Math.max(0, totalSoldiers - actualPowerCount);

    const byEconomic = economicGroup
      .map((item) => ({
        name: item.economicStatus ? getEnumArabicLabel("EconomicStatus", item.economicStatus) : "غير محدد",
        count: item._count.id,
      }))
      .sort((left, right) => right.count - left.count);

    const bySubUnit = subUnitGroup
      .map((item) => ({
        name: item.subUnitId ? subUnitNameById.get(item.subUnitId) ?? `SubUnit ${item.subUnitId}` : "غير مسكن",
        count: item._count.id,
      }))
      .sort((left, right) => right.count - left.count);

    const barracksStats = this.sortBarracksByName(barracks).map((item) => {
      const usableCapacity = Math.max(
        0,
        item.capacity - Math.max(item.brokenBeds, item.brokenLockers),
      );
      const occupied = occupiedByBarracksId.get(item.id) ?? 0;

      return {
        id: item.id,
        name: item.name,
        subUnitName: subUnitNameById.get(item.subUnitId) ?? "غير محدد",
        capacity: item.capacity,
        usableCapacity,
        occupied,
        available: Math.max(0, usableCapacity - occupied),
      };
    });

    const totalBeds = barracks.reduce((sum, item) => sum + item.capacity, 0);
    const totalBrokenBeds = barracks.reduce((sum, item) => sum + item.brokenBeds, 0);
    const totalBrokenLockers = barracks.reduce((sum, item) => sum + item.brokenLockers, 0);
    const totalToilets = bathrooms.reduce((sum, item) => sum + item.toiletsTotal, 0);
    const brokenToilets = bathrooms.reduce((sum, item) => sum + item.toiletsBroken, 0);
    const totalUrinals = bathrooms.reduce((sum, item) => sum + item.urinalsTotal, 0);
    const brokenUrinals = bathrooms.reduce((sum, item) => sum + item.urinalsBroken, 0);
    const totalSinks = bathrooms.reduce((sum, item) => sum + item.sinksTotal, 0);
    const brokenSinks = bathrooms.reduce((sum, item) => sum + item.sinksBroken, 0);
    const unhoused = Math.max(0, totalSoldiers - housed);

    return {
      totalSoldiers,
      effectiveStrength: actualPowerCount,
      absentCount: outsidePowerCount,
      housed,
      unhoused,
      totalBeds,
      totalBrokenBeds,
      totalBrokenLockers,
      bathroomCount: bathrooms.length,
      totalToilets,
      brokenToilets,
      totalUrinals,
      brokenUrinals,
      totalSinks,
      brokenSinks,
      byAttendance,
      byEconomic,
      bySubUnit,
      barracks: barracksStats,
    };
  }
}
