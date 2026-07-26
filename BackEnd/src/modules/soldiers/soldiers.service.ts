import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { PrismaService } from "@/common/db/prisma.service.js";
import {
  SecurityStatus,
  Religion,
  MaritalStatus,
  EconomicStatus,
  Qualification,
  Government,
} from "@/generated/prisma/enums.js";
import { PaginatedResult } from "@/common/utils/pagination.js";
import { validate } from "class-validator";
import { convertArabicToEnum } from "@/common/i18n/enum-translations.js";
import { CreateSoldierDto, UpdateSoldierDto, BulkCreateSoldierEntryDto, BulkUpdateSoldierDto, BulkHousingDto } from "./dtos/soldier.dto.js";
import { BulkAttendanceDto } from "./dtos/bulk-attendance.dto.js";
import { SoldierResponseDto, UnitInfoDto, SubUnitInfoDto, BarracksInfoDto, WeaponInfoDto, SpecializationInfoDto, AttendanceTypeInfoDto, SubAttendanceTypeInfoDto, TransferUnitInfoDto } from "./dtos/soldier-response.dto.js";
import { SoldiersRepository } from "./soldiers.repository.js";
import type { SoldierFilters } from "./types/soldiers.types.js";
import { SecurityRecordsRepository } from "@/modules/security-records/security-records.repository.js";
import { PhasesService } from "@/modules/phases/phases.service.js";
import { Prisma } from "@/generated/prisma/client.js";
import { SoldierWhereInput } from "@/generated/prisma/models.js";
import type {
  SuccessWithUpdatedCountResponse,
  SuccessWithUpdatedResponse,
} from "@/common/types/api-response.types.js";

type AuthenticatedUser = {
  id: number;
  role: string;
  userType: "SYSTEM" | "UNIT";
  unitId: number | null;
};

@Injectable()
export class SoldiersService {
  constructor(
    private readonly soldiersRepository: SoldiersRepository,
    private readonly securityRecordsRepository: SecurityRecordsRepository,
    private readonly prisma: PrismaService,
    private readonly eventEmitter: EventEmitter2,
    private readonly phasesService: PhasesService,
  ) {}

  private getRequiredUnitId(currentUser?: AuthenticatedUser): number | null {
    if (!currentUser || currentUser.userType !== "UNIT") {
      return null;
    }

    if (!currentUser.unitId) {
      throw new ForbiddenException("Unit access required");
    }

    return currentUser.unitId;
  }

  private toResponseDto(soldier: {
    id: number;
    name: string;
    militaryNumber: string;
    registryNumber: string;
    unitId: number | null;
    unit?: { id: number; name: string } | null;
    subUnitId: number | null;
    subUnit?: { id: number; name: string } | null;
    barracksId: number | null;
    barracks?: { id: number; name: string } | null;
    phaseId: number | null;
    weapon?: { id: number; name: string } | null;
    specialization?: { id: number; name: string } | null;
    religion: Religion;
    governorate: Government | null;
    maritalStatus: MaritalStatus;
    economicStatus: EconomicStatus;
    qualification: Qualification;
    attendanceType?: { id: number; name: string; color: string; affectsStrength: boolean; sortOrder: number } | null;
    subAttendanceType?: { id: number; name: string; color: string; sortOrder: number } | null;
    transferUnit?: { id: number; name: string } | null;
    transferUnitId: number | null;
    transferDate: Date | null;
    arrivalDate: Date;
    createdAt: Date;
    updatedAt: Date;
  }): SoldierResponseDto {
    const unitInfo: UnitInfoDto | null = soldier.unit
      ? { id: soldier.unit.id, name: soldier.unit.name }
      : null;
    const subUnitInfo: SubUnitInfoDto | null = soldier.subUnit
      ? { id: soldier.subUnit.id, name: soldier.subUnit.name }
      : null;
    const barracksInfo: BarracksInfoDto | null = soldier.barracks
      ? { id: soldier.barracks.id, name: soldier.barracks.name }
      : null;
    const weaponInfo: WeaponInfoDto | null = soldier.weapon
      ? { id: soldier.weapon.id, name: soldier.weapon.name }
      : null;
    const specializationInfo: SpecializationInfoDto | null = soldier.specialization
      ? { id: soldier.specialization.id, name: soldier.specialization.name }
      : null;
    const attendanceTypeInfo: AttendanceTypeInfoDto | null = soldier.attendanceType
      ? {
          id: soldier.attendanceType.id,
          name: soldier.attendanceType.name,
          color: soldier.attendanceType.color,
          affectsStrength: soldier.attendanceType.affectsStrength,
          sortOrder: soldier.attendanceType.sortOrder,
        }
      : null;
    const subAttendanceTypeInfo: SubAttendanceTypeInfoDto | null = soldier.subAttendanceType
      ? {
          id: soldier.subAttendanceType.id,
          name: soldier.subAttendanceType.name,
          color: soldier.subAttendanceType.color,
          sortOrder: soldier.subAttendanceType.sortOrder,
        }
      : null;
    const transferUnitInfo: TransferUnitInfoDto | null = soldier.transferUnit
      ? { id: soldier.transferUnit.id, name: soldier.transferUnit.name }
      : null;
    return {
      id: soldier.id,
      name: soldier.name,
      militaryNumber: soldier.militaryNumber,
      registryNumber: soldier.registryNumber,
      unitId: soldier.unitId,
      unit: unitInfo,
      subUnitId: soldier.subUnitId,
      subUnit: subUnitInfo,
      barracksId: soldier.barracksId,
      barracks: barracksInfo,
      phaseId: soldier.phaseId,
      weapon: weaponInfo,
      specialization: specializationInfo,
      religion: soldier.religion,
      governorate: soldier.governorate,
      maritalStatus: soldier.maritalStatus,
      economicStatus: soldier.economicStatus,
      qualification: soldier.qualification,
      attendanceType: attendanceTypeInfo,
      subAttendanceType: subAttendanceTypeInfo,
      transferUnit: transferUnitInfo,
      transferDate: soldier.transferDate,
      arrivalDate: soldier.arrivalDate,
      createdAt: soldier.createdAt,
      updatedAt: soldier.updatedAt,
    };
  }

  private async validateReferenceExistence(
    soldiers: { unitId?: number | null; weaponId?: number | null; specializationId?: number | null; attendanceTypeId?: number | null; phaseId?: number | null }[],
    errors: { index: number; field: string; message: string }[],
  ): Promise<void> {
    const unitIds = [...new Set(soldiers.map((s) => s.unitId ?? 1))];
    const weaponIds = [...new Set(soldiers.map((s) => s.weaponId ?? 1))];
    const specIds = [...new Set(soldiers.filter((s) => s.specializationId).map((s) => s.specializationId!))];
    const attIds = [...new Set(soldiers.filter((s) => s.attendanceTypeId).map((s) => s.attendanceTypeId!))];

    if (unitIds.length + weaponIds.length + specIds.length + attIds.length === 0) return;

    const [units, weapons, specializations, attendanceTypes] = await Promise.all([
      unitIds.length > 0
        ? this.prisma.unit.findMany({ where: { id: { in: unitIds } }, select: { id: true, name: true } })
        : [],
      weaponIds.length > 0
        ? this.prisma.weapon.findMany({ where: { id: { in: weaponIds } }, select: { id: true, name: true } })
        : [],
      specIds.length > 0
        ? this.prisma.specialization.findMany({ where: { id: { in: specIds } }, select: { id: true, name: true } })
        : [],
      attIds.length > 0
        ? this.prisma.attendanceType.findMany({ where: { id: { in: attIds } }, select: { id: true, name: true } })
        : [],
    ]);

    const validUnits = new Set(units.map((u) => u.id));
    const validWeapons = new Set(weapons.map((w) => w.id));
    const validSpecs = new Set(specializations.map((s) => s.id));
    const validAtts = new Set(attendanceTypes.map((a) => a.id));

    const unitNames = new Map(units.map((u) => [u.id, u.name] as [number, string]));
    const weaponNames = new Map(weapons.map((w) => [w.id, w.name] as [number, string]));
    const specNames = new Map(specializations.map((s) => [s.id, s.name] as [number, string]));
    const attNames = new Map(attendanceTypes.map((a) => [a.id, a.name] as [number, string]));

    for (let i = 0; i < soldiers.length; i++) {
      const s = soldiers[i];
      if (!validUnits.has(s.unitId ?? 1)) {
        errors.push({ index: i, field: "unitId", message: `الوحدة "${unitNames.get(s.unitId ?? 1) ?? s.unitId ?? 1}" غير موجودة` });
      }
      if (!validWeapons.has(s.weaponId ?? 1)) {
        errors.push({ index: i, field: "weaponId", message: `السلاح "${weaponNames.get(s.weaponId ?? 1) ?? s.weaponId ?? 1}" غير موجود` });
      }
      if (s.specializationId && !validSpecs.has(s.specializationId)) {
        errors.push({ index: i, field: "specializationId", message: `التخصص "${specNames.get(s.specializationId) ?? s.specializationId}" غير موجود` });
      }
      if (s.attendanceTypeId && !validAtts.has(s.attendanceTypeId)) {
        errors.push({ index: i, field: "attendanceTypeId", message: `نوع التمام "${attNames.get(s.attendanceTypeId) ?? s.attendanceTypeId}" غير موجود` });
      }
    }
  }

  private async getSoldierOrThrow(id: number, currentUser?: AuthenticatedUser) {
    const unitId = this.getRequiredUnitId(currentUser);
    const soldier = await this.soldiersRepository.findFirst({
      where: {
        id,
        ...(unitId ? { unitId } : {}),
      },
      include: {
        unit: true,
        subUnit: true,
        barracks: true,
        phase: true,
        weapon: true,
        specialization: true,
        attendanceType: true,
        subAttendanceType: true,
      },
    });

    if (!soldier) {
      throw new NotFoundException("Soldier not found");
    }

    return soldier;
  }

  private async assertBarracksCanAcceptSoldier(
    barracksId: number,
    soldierId: number,
    phaseId: number | null,
    currentUser?: AuthenticatedUser,
  ): Promise<void> {
    const scopedUnitId = this.getRequiredUnitId(currentUser);
    const barracks = await this.prisma.barracks.findFirst({
      where: {
        id: barracksId,
        ...(scopedUnitId ? { subUnit: { unitId: scopedUnitId } } : {}),
      },
      select: {
        id: true,
        name: true,
        capacity: true,
        brokenBeds: true,
        brokenLockers: true,
      },
    });

    if (!barracks) {
      throw new BadRequestException("العنبر غير موجود أو غير متاح لهذه الوحدة");
    }

    const usableCapacity = Math.max(
      0,
      barracks.capacity - Math.max(barracks.brokenBeds, barracks.brokenLockers),
    );
    const occupied = await this.prisma.soldier.count({
      where: {
        barracksId,
        ...(phaseId ? { phaseId } : {}),
        NOT: { id: soldierId },
      },
    });

    if (occupied >= usableCapacity) {
      throw new BadRequestException(
        `العنبر "${barracks.name}" ممتلئ. المتاح الآن 0 من أصل ${usableCapacity}، والمشغول ${occupied}`,
      );
    }
  }

  private async resolveUpdateSubAttendanceTypeId(
    dto: UpdateSoldierDto,
    existingSoldier: Awaited<ReturnType<SoldiersService["getSoldierOrThrow"]>>,
  ): Promise<number | null | undefined> {
    if (dto.subAttendanceTypeId !== undefined) {
      return dto.subAttendanceTypeId;
    }

    if (dto.secondaryAttendance === undefined) {
      return undefined;
    }

    if (!dto.secondaryAttendance) {
      return null;
    }

    const attendanceTypeId = dto.attendanceTypeId ?? existingSoldier.attendanceType?.id ?? null;
    const matches = await this.prisma.subAttendanceType.findMany({
      where: {
        name: dto.secondaryAttendance,
        ...(attendanceTypeId ? { attendanceTypeId } : {}),
      },
      select: { id: true },
      take: 2,
    });

    if (matches.length === 0) {
      throw new BadRequestException(`نوع التمام الفرعي "${dto.secondaryAttendance}" غير موجود`);
    }

    if (matches.length > 1 && !attendanceTypeId) {
      throw new BadRequestException(
        "يرجى تحديد التمام الرئيسي عند استخدام secondaryAttendance",
      );
    }

    return matches[0].id;
  }

  private async assertAttendancePair(attendanceTypeId: number | null | undefined, subAttendanceTypeId: number | null | undefined) {
    if (!attendanceTypeId) {
      throw new BadRequestException("يجب تحديد التمام الرئيسي");
    }

    if (!subAttendanceTypeId) {
      throw new BadRequestException("يجب تحديد التمام الفرعي");
    }

    const subAttendanceType = await this.prisma.subAttendanceType.findUnique({
      where: { id: subAttendanceTypeId },
      select: { id: true, name: true, attendanceTypeId: true },
    });

    if (!subAttendanceType) {
      throw new BadRequestException(`التمام الفرعي "${subAttendanceTypeId}" غير موجود`);
    }

    if (subAttendanceType.attendanceTypeId !== attendanceTypeId) {
      throw new BadRequestException(`التمام الفرعي "${subAttendanceType.name}" لا يتبع التمام الرئيسي المحدد`);
    }
  }

  async findAll(
    filters?: SoldierFilters,
    currentUser?: AuthenticatedUser,
  ): Promise<PaginatedResult<SoldierResponseDto>> {
    const page = filters?.page ?? 1;
    const limit = filters?.limit ?? 25;
    const scopedUnitId = this.getRequiredUnitId(currentUser);

    const where: SoldierWhereInput = {};

    if (filters?.search) {
      where.OR = [
        { name: { contains: filters.search, mode: "insensitive" } },
        { militaryNumber: { contains: filters.search, mode: "insensitive" } },
        { registryNumber: { contains: filters.search, mode: "insensitive" } },
      ];
    }
    if (filters?.unitId) {
      if (scopedUnitId && filters.unitId !== scopedUnitId) {
        throw new ForbiddenException("Cross-unit access is not allowed");
      }
      where.unitId = filters.unitId;
    }
    if (scopedUnitId) {
      where.unitId = scopedUnitId;
    }
    if (filters?.subUnitId) {
      where.subUnitId = filters.subUnitId;
    }
    if (filters?.barracksId && filters.housingStatus !== "unhoused") {
      where.barracksId = filters.barracksId;
    } else if (filters?.housingStatus === "housed") {
      where.barracksId = { not: null };
    } else if (filters?.housingStatus === "unhoused") {
      where.barracksId = null;
    }
    if (filters?.phaseId) {
      where.phaseId = filters.phaseId;
    }
    if (filters?.attendanceTypeId) {
      where.attendanceTypeId = filters.attendanceTypeId;
    }
    if (filters?.subAttendanceTypeId) {
      where.subAttendanceTypeId = filters.subAttendanceTypeId;
    }
    if (filters?.religion) {
      where.religion = filters.religion;
    }
    if (filters?.maritalStatus) {
      where.maritalStatus = filters.maritalStatus;
    }
    if (filters?.economicStatus) {
      where.economicStatus = filters.economicStatus;
    }
    if (filters?.qualification) {
      where.qualification = filters.qualification;
    }
    if (filters?.governorate) {
      where.governorate = filters.governorate;
    }
    if (filters?.weapon) {
      where.weapon = {
        name: { contains: filters.weapon, mode: "insensitive" },
      };
    }
    if (filters?.transferUnit) {
      where.transferUnit = {
        name: { contains: filters.transferUnit, mode: "insensitive" },
      };
    }
    if (filters?.serumType) {
      if (filters.serumStatus === "taken") {
        where.serumAdministrations = {
          some: {
            serum: {
              serumType: filters.serumType,
            },
          },
        };
      } else if (filters.serumStatus === "all") {
        // No serum status filter in this mode; serumType is informational only.
      } else {
        where.serumAdministrations = {
          none: {
            serum: {
              serumType: filters.serumType,
            },
          },
        };
      }
    }
    if (filters?.bloodDonationStatus === "donated") {
      where.bloodDonations = {
        some: {},
      };
    } else if (filters?.bloodDonationStatus === "not_donated") {
      where.bloodDonations = {
        none: {},
      };
    }

    const orderBy: Record<string, "asc" | "desc"> = {};
    if (filters?.sortBy) {
      orderBy[filters.sortBy] = filters.sortOrder ?? "desc";
    } else {
      orderBy.createdAt = "desc";
    }

    const result = await this.soldiersRepository.paginate(
      {
        where: Object.keys(where).length > 0 ? where : undefined,
        include: {
          unit: { select: { id: true, name: true } },
          subUnit: true,
          barracks: true,
          phase: true,
          weapon: { select: { id: true, name: true } },
          specialization: { select: { id: true, name: true } },
          attendanceType: true,
          subAttendanceType: true,
          transferUnit: true,
        },
        orderBy,
      },
      { page, limit },
    );

    return {
      ...result,
      data: result.data.map((soldier) => this.toResponseDto(soldier)),
    };
  }

  async findOne(id: number, currentUser?: AuthenticatedUser): Promise<SoldierResponseDto> {
    const soldier = await this.getSoldierOrThrow(id, currentUser);
    return this.toResponseDto(soldier);
  }

  async findUnhoused(
    filters: Pick<SoldierFilters, "search" | "unitId" | "phaseId">,
    currentUser?: AuthenticatedUser,
  ): Promise<SoldierResponseDto[]> {
    const scopedUnitId = this.getRequiredUnitId(currentUser);
    const where: SoldierWhereInput = {
      barracksId: null,
    };

    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search, mode: "insensitive" } },
        { militaryNumber: { contains: filters.search, mode: "insensitive" } },
        { registryNumber: { contains: filters.search, mode: "insensitive" } },
      ];
    }

    if (filters.unitId) {
      if (scopedUnitId && filters.unitId !== scopedUnitId) {
        throw new ForbiddenException("Cross-unit access is not allowed");
      }
      where.unitId = filters.unitId;
    }

    if (scopedUnitId) {
      where.unitId = scopedUnitId;
    }

    if (filters.phaseId) {
      where.phaseId = filters.phaseId;
    }

    const soldiers = await this.prisma.soldier.findMany({
      where,
      include: {
        unit: { select: { id: true, name: true } },
        subUnit: true,
        barracks: true,
        phase: true,
        weapon: { select: { id: true, name: true } },
        specialization: { select: { id: true, name: true } },
        attendanceType: true,
        subAttendanceType: true,
        transferUnit: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return soldiers.map((soldier) => this.toResponseDto(soldier));
  }

  async create(dto: CreateSoldierDto) {
    const phaseId = dto.phaseId ?? 1;
    const existingMilitaryNumber = await this.soldiersRepository.findByMilitaryNumberInPhase(
      dto.militaryNumber,
      phaseId,
    );

    if (existingMilitaryNumber) {
      throw new ConflictException("الرقم العسكري مسجل مسبقاً في نفس المرحلة");
    }

    const existingRegistryNumber = await this.prisma.soldier.findFirst({
      where: {
        registryNumber: dto.registryNumber,
        phaseId,
      },
      select: { id: true },
    });

    if (existingRegistryNumber) {
      throw new ConflictException("رقم السجل مسجل مسبقاً في نفس المرحلة");
    }

    const unitId = dto.unitId ?? 1;
    const weaponId = dto.weaponId ?? 1;
    const [unit, weapon, spec, att] = await Promise.all([
      this.prisma.unit.findUnique({ where: { id: unitId }, select: { id: true, name: true } }),
      this.prisma.weapon.findUnique({ where: { id: weaponId }, select: { id: true, name: true } }),
      dto.specializationId
        ? this.prisma.specialization.findUnique({ where: { id: dto.specializationId }, select: { id: true, name: true } })
        : Promise.resolve(null),
      dto.attendanceTypeId
        ? this.prisma.attendanceType.findUnique({ where: { id: dto.attendanceTypeId }, select: { id: true, name: true } })
        : Promise.resolve(null),
    ]);
    const reasons: string[] = [];
    if (!unit) reasons.push(`الوحدة "${unitId}" غير موجودة`);
    if (!weapon) reasons.push(`السلاح "${weaponId}" غير موجود`);
    if (dto.specializationId && !spec) reasons.push(`التخصص "${dto.specializationId}" غير موجود`);
    if (dto.attendanceTypeId && !att) reasons.push(`نوع التمام "${dto.attendanceTypeId}" غير موجود`);
    if (reasons.length > 0) {
      throw new BadRequestException({ success: false, message: reasons.join(" | ") });
    }

    await this.phasesService.ensurePhaseActive(phaseId);

    const defaultAttendanceType = await this.prisma.attendanceType.findFirst({
      orderBy: { sortOrder: "asc" },
    });
    const defaultSubAttendanceType = await this.prisma.subAttendanceType.findFirst({
      where: { attendanceTypeId: defaultAttendanceType?.id },
      orderBy: { sortOrder: "asc" },
    });

    const result = await this.prisma.$transaction(async (tx) => {
      const soldier = await tx.soldier.create({
        data: {
          name: dto.name,
          militaryNumber: dto.militaryNumber,
          registryNumber: dto.registryNumber,
          unitId: dto.unitId ?? 1,
          phaseId,
          weaponId: dto.weaponId ?? 1,
          specializationId: dto.specializationId ?? null,
          religion: dto.religion ?? "MUSLIM",
          governorate: dto.governorate,
          maritalStatus: dto.maritalStatus ?? "SINGLE",
          economicStatus: dto.economicStatus ?? "MEDIUM",
          attendanceTypeId: dto.attendanceTypeId ?? defaultAttendanceType?.id ?? null,
          subAttendanceTypeId: defaultSubAttendanceType?.id ?? null,
          arrivalDate: new Date(),
        },
      });

      await tx.securityRecord.create({
        data: {
          soldierId: soldier.id,
          status: SecurityStatus.CLEAR,
          notes: "",
          updatedBy: "system",
        },
      });

      return soldier;
    });

    this.eventEmitter.emit("soldier.created", {
      soldierId: result.id,
      unitId: dto.unitId,
    });

    return { success: true, id: result.id };
  }

  async bulkCreate(soldiers: BulkCreateSoldierEntryDto[]) {
    const errors: { index: number; field: string; message: string }[] = [];

    for (let i = 0; i < soldiers.length; i++) {
      const soldierDto = Object.assign(new BulkCreateSoldierEntryDto(), soldiers[i]);
      const ves = await validate(soldierDto);
      for (const ve of ves) {
        if (ve.constraints) {
          for (const msg of Object.values(ve.constraints)) {
            errors.push({
              index: i,
              field: ve.property,
              message: msg as string,
            });
          }
        }
      }
    }

    const seenMilitaryNumbers = new Map<string, number>();
    const seenRegistryNumbers = new Map<string, number>();
    for (let i = 0; i < soldiers.length; i++) {
      const phaseId = soldiers[i].phaseId ?? 1;
      const militaryKey = `${phaseId}:${soldiers[i].militaryNumber}`;
      const registryKey = `${phaseId}:${soldiers[i].registryNumber}`;

      if (seenMilitaryNumbers.has(militaryKey)) {
        errors.push({
          index: i,
          field: "militaryNumber",
          message: `الرقم العسكري "${soldiers[i].militaryNumber}" مكرر في نفس المرحلة مع الصف ${seenMilitaryNumbers.get(militaryKey)}`,
        });
      }
      if (seenRegistryNumbers.has(registryKey)) {
        errors.push({
          index: i,
          field: "registryNumber",
          message: `رقم السجل "${soldiers[i].registryNumber}" مكرر في نفس المرحلة مع الصف ${seenRegistryNumbers.get(registryKey)}`,
        });
      }

      seenMilitaryNumbers.set(militaryKey, i);
      seenRegistryNumbers.set(registryKey, i);
    }

    const militaryNumbersByPhase = soldiers.map((s) => ({
      militaryNumber: s.militaryNumber,
      phaseId: s.phaseId ?? 1,
    }));
    const existing = await this.soldiersRepository.findByMilitaryNumbersInPhases(militaryNumbersByPhase);
    const existingMilitarySet = new Set(existing.map((s) => `${s.phaseId}:${s.militaryNumber}`));
    const existingRegistryNumbers = await this.prisma.soldier.findMany({
      where: {
        OR: soldiers.map((s) => ({
          registryNumber: s.registryNumber,
          phaseId: s.phaseId ?? 1,
        })),
      },
      select: { registryNumber: true, phaseId: true },
    });
    const existingRegistrySet = new Set(
      existingRegistryNumbers.map((s) => `${s.phaseId}:${s.registryNumber}`),
    );
    for (let i = 0; i < soldiers.length; i++) {
      const phaseId = soldiers[i].phaseId ?? 1;
      if (existingMilitarySet.has(`${phaseId}:${soldiers[i].militaryNumber}`)) {
        errors.push({
          index: i,
          field: "militaryNumber",
          message: "الرقم العسكري مسجل مسبقاً في نفس المرحلة",
        });
      }
      if (existingRegistrySet.has(`${phaseId}:${soldiers[i].registryNumber}`)) {
        errors.push({
          index: i,
          field: "registryNumber",
          message: "رقم السجل مسجل مسبقاً في نفس المرحلة",
        });
      }
    }

    for (let i = 0; i < soldiers.length; i++) {
      const gov = soldiers[i].governorate;
      if (gov != null && gov !== "") {
        const valid = Object.values(Government).includes(gov as Government);
        const converted = valid ? gov : convertArabicToEnum("Government", gov);
        if (!Object.values(Government).includes(converted as Government)) {
          errors.push({
            index: i,
            field: "governorate",
            message: `المحافظة "${gov}" غير صالحة`,
          });
        } else {
          (soldiers[i] as any).governorate = converted;
        }
      }
    }

    await this.validateReferenceExistence(soldiers, errors);

    const invalidIndexes = new Set(errors.map((error) => error.index));
    const validSoldiers = soldiers.filter((_, index) => !invalidIndexes.has(index));

    if (validSoldiers.length === 0) {
      return {
        success: false,
        created: 0,
        errors,
      };
    }

    const phaseIds = new Set(validSoldiers.map((s) => s.phaseId ?? 1));
    await Promise.all([...phaseIds].map((pid) => this.phasesService.ensurePhaseActive(pid)));

    const defaultAttendanceType = await this.prisma.attendanceType.findFirst({
      orderBy: { sortOrder: "asc" },
    });
    const defaultSubAttendanceType = await this.prisma.subAttendanceType.findFirst({
      where: { attendanceTypeId: defaultAttendanceType?.id },
      orderBy: { sortOrder: "asc" },
    });

    const created = await this.prisma.$transaction(
      async (tx) => {
        const result: { id: number; unitId: number | null }[] = [];
        for (const d of validSoldiers) {
          const soldier = await tx.soldier.create({
            data: {
              name: d.name,
              militaryNumber: d.militaryNumber,
              registryNumber: d.registryNumber,
              unitId: d.unitId ?? 1,
              phaseId: d.phaseId ?? 1,
              weaponId: d.weaponId ?? 1,
              religion: d.religion ?? "MUSLIM",
              governorate: (d.governorate as Government) ?? null,
              maritalStatus: d.maritalStatus ?? "SINGLE",
              qualification: d.qualification ?? "NORMAL",
              economicStatus: "MEDIUM",
              attendanceTypeId: defaultAttendanceType?.id ?? null,
              subAttendanceTypeId: defaultSubAttendanceType?.id ?? null,
              arrivalDate: new Date(),
            },
          });

          await tx.securityRecord.create({
            data: {
              soldierId: soldier.id,
              status: SecurityStatus.CLEAR,
              notes: "",
              updatedBy: "system",
            },
          });

          result.push(soldier);
        }
        return result;
      },
      {
        maxWait: 10000,
        timeout: 30000,
      },
    );

    for (const soldier of created) {
      this.eventEmitter.emit("soldier.created", {
        soldierId: soldier.id,
        unitId: soldier.unitId,
      });
    }

    return {
      success: errors.length === 0,
      created: created.length,
      errors,
    };
  }

  async update(
    id: number,
    dto: UpdateSoldierDto,
    currentUser?: AuthenticatedUser,
  ): Promise<SoldierResponseDto> {
    const scopedUnitId = this.getRequiredUnitId(currentUser);
    const existingSoldier = await this.getSoldierOrThrow(id, currentUser);

    if (existingSoldier.phaseId) {
      await this.phasesService.ensurePhaseActive(existingSoldier.phaseId);
    }

    const targetPhaseId = dto.phaseId ?? existingSoldier.phaseId ?? 1;
    const targetMilitaryNumber = dto.militaryNumber ?? existingSoldier.militaryNumber;
    const targetRegistryNumber = dto.registryNumber ?? existingSoldier.registryNumber;

    if (dto.phaseId !== undefined || dto.militaryNumber !== undefined) {
      const existing = await this.soldiersRepository.findFirstByMilitaryNumberExcludingId(
        targetMilitaryNumber,
        targetPhaseId,
        id,
      );

      if (existing) {
        throw new ConflictException("الرقم العسكري مسجل مسبقاً في نفس المرحلة");
      }
    }

    if (dto.phaseId !== undefined || dto.registryNumber !== undefined) {
      const existing = await this.prisma.soldier.findFirst({
        where: {
          registryNumber: targetRegistryNumber,
          phaseId: targetPhaseId,
          NOT: { id },
        },
        select: { id: true },
      });

      if (existing) {
        throw new ConflictException("رقم السجل مسجل مسبقاً في نفس المرحلة");
      }
    }

    const resolvedSubAttendanceTypeId = await this.resolveUpdateSubAttendanceTypeId(
      dto,
      existingSoldier,
    );
    const targetAttendanceTypeId = dto.attendanceTypeId ?? existingSoldier.attendanceTypeId;
    const targetSubAttendanceTypeId =
      resolvedSubAttendanceTypeId !== undefined
        ? resolvedSubAttendanceTypeId
        : existingSoldier.subAttendanceTypeId;

    await this.assertAttendancePair(targetAttendanceTypeId, targetSubAttendanceTypeId);

    const updateData: Record<string, unknown> = {};

    if (dto.name !== undefined) updateData.name = dto.name;
    if (dto.militaryNumber !== undefined) updateData.militaryNumber = dto.militaryNumber;
    if (dto.registryNumber !== undefined) updateData.registryNumber = dto.registryNumber;
    if (dto.weaponId !== undefined) updateData.weaponId = dto.weaponId;
    if (dto.specializationId !== undefined) updateData.specializationId = dto.specializationId;
    if (dto.religion !== undefined) updateData.religion = dto.religion;
    if (dto.governorate !== undefined) updateData.governorate = dto.governorate;
    if (dto.maritalStatus !== undefined) updateData.maritalStatus = dto.maritalStatus;
    if (dto.qualification !== undefined) updateData.qualification = dto.qualification;
    if (resolvedSubAttendanceTypeId !== undefined) {
      updateData.subAttendanceTypeId = resolvedSubAttendanceTypeId;
    }

    if (dto.unitId !== undefined) {
      if (scopedUnitId && dto.unitId !== scopedUnitId) {
        throw new ForbiddenException("Cross-unit access is not allowed");
      }
      updateData.unitId = dto.unitId;
    }

    if (scopedUnitId && dto.unitId === undefined) {
      updateData.unitId = scopedUnitId;
    }
    if (dto.subUnitId !== undefined) {
      updateData.subUnitId = dto.subUnitId;
    }
    if (dto.barracksId !== undefined) {
      if (dto.barracksId !== null) {
        await this.assertBarracksCanAcceptSoldier(
          dto.barracksId,
          id,
          dto.phaseId ?? existingSoldier.phaseId,
          currentUser,
        );
      }
      updateData.barracksId = dto.barracksId;
    }
    if (dto.phaseId !== undefined) {
      updateData.phaseId = dto.phaseId;
    }
    if (dto.economicStatus !== undefined) {
      updateData.economicStatus = dto.economicStatus;
    }
    if (dto.attendanceTypeId !== undefined) updateData.attendanceTypeId = dto.attendanceTypeId;

    if (dto.transferUnitId !== undefined) {
      updateData.transferUnitId = dto.transferUnitId;
    }
    if (dto.transferDate !== undefined) {
      updateData.transferDate =
        dto.transferDate === "" ? null : dto.transferDate ? new Date(dto.transferDate) : null;
    }
    if (dto.arrivalDate !== undefined) {
      updateData.arrivalDate =
        dto.arrivalDate === "" ? null : dto.arrivalDate ? new Date(dto.arrivalDate) : null;
    }

    const soldier = await this.soldiersRepository.update({
      where: { id },
      data: updateData,
      include: {
        unit: true,
        subUnit: true,
        barracks: true,
        phase: true,
        weapon: true,
        specialization: true,
        attendanceType: true,
        subAttendanceType: true,
      },
    });

    this.eventEmitter.emit("soldier.updated", {
      soldierId: id,
      unitId: soldier.unitId,
    });

    return this.toResponseDto(soldier);
  }

  async remove(id: number, currentUser?: AuthenticatedUser): Promise<SoldierResponseDto> {
    const soldier = await this.getSoldierOrThrow(id, currentUser);

    if (soldier.phaseId) {
      await this.phasesService.ensurePhaseActive(soldier.phaseId);
    }

    await this.soldiersRepository.delete({
      where: { id },
    });

    this.eventEmitter.emit("data.deleted", {
      entity: "soldier",
      entityId: id,
    });

    return this.toResponseDto(soldier);
  }

  async bulkUpdate(
    dto: BulkUpdateSoldierDto,
    currentUser?: AuthenticatedUser,
  ): Promise<SuccessWithUpdatedCountResponse> {
    const scopedUnitId = this.getRequiredUnitId(currentUser);
    let updatedCount = 0;

    const errors: { index: number; registryNumber: string; field: string; message: string }[] = [];

    for (const [index, entry] of dto.updates.entries()) {
      const data: Record<string, unknown> = {};

      if (entry.unitId !== undefined) {
        if (scopedUnitId && entry.unitId !== scopedUnitId) {
          errors.push({
            index,
            registryNumber: entry.registryNumber,
            field: "unitId",
            message: "لا يمكن التحديث عبر وحدة مختلفة",
          });
          continue;
        }
        data.unitId = entry.unitId;
      }
      if (entry.subUnitId !== undefined) data.subUnitId = entry.subUnitId;
      if (entry.barracksId !== undefined) data.barracksId = entry.barracksId;
      if (entry.phaseId !== undefined) data.phaseId = entry.phaseId;
      if (entry.weaponId !== undefined) data.weaponId = entry.weaponId;
      if (entry.specializationId !== undefined) data.specializationId = entry.specializationId;
      if (entry.attendanceTypeId !== undefined) data.attendanceTypeId = entry.attendanceTypeId;
      if (entry.subAttendanceTypeId !== undefined) data.subAttendanceTypeId = entry.subAttendanceTypeId;
      if (entry.transferUnitId !== undefined) data.transferUnitId = entry.transferUnitId;
      if (entry.economicStatus !== undefined) data.economicStatus = entry.economicStatus;
      if (entry.qualification !== undefined) data.qualification = entry.qualification;
      if (entry.religion !== undefined) data.religion = entry.religion;
      if (entry.maritalStatus !== undefined) data.maritalStatus = entry.maritalStatus;
      if (entry.governorate !== undefined) data.governorate = entry.governorate;
      if (entry.name !== undefined) data.name = entry.name;
      if (entry.militaryNumber !== undefined) data.militaryNumber = entry.militaryNumber;

      if (Object.keys(data).length === 0) continue;

      const matchingSoldiers = await this.prisma.soldier.findMany({
        where: {
          registryNumber: entry.registryNumber,
          ...(scopedUnitId ? { unitId: scopedUnitId } : {}),
          ...(entry.phaseId !== undefined && entry.phaseId !== null ? { phaseId: entry.phaseId } : {}),
        },
        select: { id: true, phaseId: true, attendanceTypeId: true, militaryNumber: true },
        take: 2,
      });

      if (matchingSoldiers.length > 1) {
        errors.push({
          index,
          registryNumber: entry.registryNumber,
          field: "registryNumber",
          message: `رقم السجل مكرر لأكثر من جندي: ${matchingSoldiers.map((soldier) => soldier.militaryNumber).join("، ")}`,
        });
        continue;
      }

      const soldier = matchingSoldiers[0];
      if (!soldier) continue;

      if (entry.attendanceTypeId !== undefined && entry.attendanceTypeId !== null) {
        const attendanceType = await this.prisma.attendanceType.findUnique({
          where: { id: entry.attendanceTypeId },
          select: { id: true },
        });

        if (!attendanceType) {
          errors.push({
            index,
            registryNumber: entry.registryNumber,
            field: "attendanceTypeId",
            message: `التمام الرئيسي "${entry.attendanceTypeId}" غير موجود`,
          });
          continue;
        }
      }

      if (entry.attendanceTypeId !== undefined && !entry.subAttendanceTypeId) {
        errors.push({
          index,
          registryNumber: entry.registryNumber,
          field: "subAttendanceTypeId",
          message: "يجب تحديد التمام الفرعي عند تحديث التمام الرئيسي",
        });
        continue;
      }

      if (entry.subAttendanceTypeId === null) {
        errors.push({
          index,
          registryNumber: entry.registryNumber,
          field: "subAttendanceTypeId",
          message: "لا يمكن مسح التمام الفرعي",
        });
        continue;
      }

      if (entry.subAttendanceTypeId !== undefined) {
        const subAttendanceType = await this.prisma.subAttendanceType.findUnique({
          where: { id: entry.subAttendanceTypeId },
          select: { id: true, name: true, attendanceTypeId: true },
        });
        const attendanceTypeId = entry.attendanceTypeId ?? soldier.attendanceTypeId;

        if (!subAttendanceType) {
          errors.push({
            index,
            registryNumber: entry.registryNumber,
            field: "subAttendanceTypeId",
            message: `التمام الفرعي "${entry.subAttendanceTypeId}" غير موجود`,
          });
          continue;
        }

        if (!attendanceTypeId || subAttendanceType.attendanceTypeId !== attendanceTypeId) {
          errors.push({
            index,
            registryNumber: entry.registryNumber,
            field: "subAttendanceTypeId",
            message: `التمام الفرعي "${subAttendanceType.name}" لا يتبع التمام الرئيسي المحدد`,
          });
          continue;
        }
      }

      if (entry.barracksId !== undefined && entry.barracksId !== null) {
        try {
          await this.assertBarracksCanAcceptSoldier(
            entry.barracksId,
            soldier.id,
            entry.phaseId ?? soldier.phaseId,
            currentUser,
          );
        } catch (error) {
          if (error instanceof BadRequestException) {
            const errorResponse = error.getResponse();
            errors.push({
              index,
              registryNumber: entry.registryNumber,
              field: "barracksId",
              message:
                typeof errorResponse === "string"
                  ? errorResponse
                  : ((errorResponse as { message?: string }).message ??
                    "فشل التسكين في العنبر"),
            });
            continue;
          }

          throw error;
        }
      }

      if (data.phaseId && soldier.phaseId !== data.phaseId) {
        await this.phasesService.ensurePhaseActive(data.phaseId as number);
      }

      try {
        await this.soldiersRepository.update({
          where: { id: soldier.id },
          data,
        });
        updatedCount++;
      } catch (err) {
        if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
          const targets = (err.meta?.target as string[]) ?? [];

          const isMilitary = targets.includes("militaryNumber") || targets.includes("military_number");
          const isRegistry = targets.includes("registryNumber") || targets.includes("registry_number");
          const fieldLabel = isMilitary ? "الرقم العسكري" : isRegistry ? "رقم السجل" : targets.join(", ");
          const attemptedValue = isMilitary
            ? String(data.militaryNumber ?? entry.militaryNumber ?? "")
            : isRegistry
              ? String(entry.registryNumber)
              : "";
          const uniqueHint = isMilitary
            ? "يجب أن يكون الرقم العسكري فريداً داخل نفس المرحلة"
            : "يجب أن يكون رقم السجل فريداً داخل نفس المرحلة";

          errors.push({
            index,
            registryNumber: entry.registryNumber,
            field: isMilitary ? "militaryNumber" : isRegistry ? "registryNumber" : targets.join(", "),
            message: `${fieldLabel} '${String(attemptedValue)}' مستخدم بالفعل - ${uniqueHint}`,
          });
        } else {
          throw err;
        }
      }
    }

    if (errors.length > 0) {
      throw new BadRequestException({
        success: false,
        updated: updatedCount,
        message: `فشل تحديث ${errors.length} سجل`,
        error: "خطأ في التحقق",
        errors,
      });
    }

    return { success: true, updated: updatedCount };
  }

  async bulkHousing(
    dto: BulkHousingDto,
    currentUser?: AuthenticatedUser,
  ): Promise<SuccessWithUpdatedCountResponse> {
    const scopedUnitId = this.getRequiredUnitId(currentUser);
    const soldierIds = [...new Set(dto.soldierIds ?? [])];

    if (soldierIds.length === 0) {
      throw new BadRequestException("soldierIds array is required");
    }

    const hasBarracksId = dto.barracksId !== undefined && dto.barracksId !== null;
    const hasSubUnitId = dto.subUnitId !== undefined && dto.subUnitId !== null;

    if (hasBarracksId !== hasSubUnitId) {
      throw new BadRequestException("subUnitId and barracksId must both be provided or both be null");
    }

    const soldiers = await this.prisma.soldier.findMany({
      where: {
        id: { in: soldierIds },
        ...(scopedUnitId ? { unitId: scopedUnitId } : {}),
      },
      select: {
        id: true,
        phaseId: true,
      },
    });

    if (soldiers.length !== soldierIds.length) {
      throw new BadRequestException("One or more soldiers were not found or are not accessible");
    }

    const phaseIds = [...new Set(soldiers.map((soldier) => soldier.phaseId).filter((id): id is number => id !== null))];
    await Promise.all(phaseIds.map((phaseId) => this.phasesService.ensurePhaseActive(phaseId)));

    const updateData: Prisma.SoldierUncheckedUpdateManyInput = {};

    if (!hasBarracksId) {
      updateData.subUnitId = null;
      updateData.barracksId = null;
    } else {
      const targetBarracksId = dto.barracksId as number;
      const targetSubUnitId = dto.subUnitId as number;

      const targetBarracks = await this.prisma.barracks.findFirst({
        where: {
          id: targetBarracksId,
          subUnitId: targetSubUnitId,
          ...(scopedUnitId ? { subUnit: { unitId: scopedUnitId } } : {}),
        },
        select: {
          id: true,
          name: true,
          capacity: true,
          brokenBeds: true,
          brokenLockers: true,
        },
      });

      if (!targetBarracks) {
        throw new BadRequestException("العنبر غير موجود أو غير متاح لهذه الوحدة");
      }

      const usableCapacity = Math.max(
        0,
        targetBarracks.capacity - Math.max(targetBarracks.brokenBeds, targetBarracks.brokenLockers),
      );

      for (const phaseId of phaseIds) {
        const phaseSelectionCount = soldiers.filter((soldier) => soldier.phaseId === phaseId).length;
        const occupied = await this.prisma.soldier.count({
          where: {
            barracksId: targetBarracksId,
            phaseId,
            NOT: { id: { in: soldierIds } },
          },
        });

        if (occupied + phaseSelectionCount > usableCapacity) {
          const available = Math.max(0, usableCapacity - occupied);
          throw new BadRequestException(
            `العنبر "${targetBarracks.name}" ممتلئ. المتاح الآن ${available} من أصل ${usableCapacity}، والمشغول ${occupied}`,
          );
        }
      }

      updateData.subUnitId = targetSubUnitId;
      updateData.barracksId = targetBarracksId;
    }

    const updated = await this.soldiersRepository.updateMany(
      {
        id: { in: soldierIds },
        ...(scopedUnitId ? { unitId: scopedUnitId } : {}),
      },
      updateData,
    );

    return { success: true, updated };
  }

  async bulkAttendance(dto: BulkAttendanceDto): Promise<SuccessWithUpdatedResponse> {
    if (!dto.soldierIds || dto.soldierIds.length === 0) {
      throw new BadRequestException("soldierIds array is required");
    }

    const soldiers = await this.prisma.soldier.findMany({
      where: { id: { in: dto.soldierIds } },
      select: { id: true, phaseId: true },
    });

    const phaseIds = [...new Set(soldiers.map((s) => s.phaseId).filter((id): id is number => id !== null))];
    await Promise.all(phaseIds.map((pid) => this.phasesService.ensurePhaseActive(pid)));

    const where: Record<string, unknown> = {
      id: { in: dto.soldierIds },
    };

    const data: Record<string, unknown> = {
      attendanceTypeId: dto.attendanceTypeId,
    };

    await this.assertAttendancePair(dto.attendanceTypeId, dto.subAttendanceTypeId);

    data.subAttendanceTypeId = dto.subAttendanceTypeId;

    const updated = await this.soldiersRepository.updateMany(where, data);

    return { success: true, updated };
  }

  async getStats(currentUser?: AuthenticatedUser) {
    const scopedUnitId = this.getRequiredUnitId(currentUser);
    const where = scopedUnitId ? { unitId: scopedUnitId } : undefined;

    const [
      total,
      byAttendance,
      byUnit,
      byPhase,
      byRegion,
      byReligion,
      byMaritalStatus,
      byEconomicStatus,
    ] = await Promise.all([
      this.prisma.soldier.count({ where }),
      this.prisma.soldier.groupBy({
        where,
        by: ["attendanceTypeId"],
        _count: true,
      }),
      this.prisma.soldier.groupBy({
        where,
        by: ["unitId"],
        _count: true,
      }),
      this.prisma.soldier.groupBy({
        where,
        by: ["phaseId"],
        _count: true,
      }),
      this.prisma.soldier.groupBy({
        where,
        by: ["governorate"],
        _count: true,
      }),
      this.prisma.soldier.groupBy({
        where,
        by: ["religion"],
        _count: true,
      }),
      this.prisma.soldier.groupBy({
        where,
        by: ["maritalStatus"],
        _count: true,
      }),
      this.prisma.soldier.groupBy({
        where,
        by: ["economicStatus"],
        _count: true,
      }),
    ]);

    return {
      total,
      byAttendance: byAttendance.map((g) => ({
        status: g.attendanceTypeId,
        count: g._count,
      })),
      byUnit: byUnit.map((g) => ({
        unitId: g.unitId,
        count: g._count,
      })),
      byPhase: byPhase.map((g) => ({
        phaseId: g.phaseId,
        count: g._count,
      })),
      byRegion: byRegion.map((g) => ({
        governorate: g.governorate,
        count: g._count,
      })),
      byReligion: byReligion.map((g) => ({
        religion: g.religion,
        count: g._count,
      })),
      byMaritalStatus: byMaritalStatus.map((g) => ({
        status: g.maritalStatus,
        count: g._count,
      })),
      byEconomicStatus: byEconomicStatus.map((g) => ({
        status: g.economicStatus,
        count: g._count,
      })),
    };
  }
}
