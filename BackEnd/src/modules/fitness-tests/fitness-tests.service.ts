import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { Prisma } from "@/generated/prisma/client.js";
import { PaginatedResult } from "@/common/utils/pagination.js";
import { BulkFitnessTestDto, BulkFitnessTestRowDto, CreateFitnessTestDto, UpdateFitnessTestDto } from "./dtos/fitness-test.dto.js";
import { FitnessTestResponseDto } from "./dtos/fitness-test-response.dto.js";
import { FitnessTestGroupedResponseDto } from "./dtos/fitness-test-grouped.dto.js";
import {
  FitnessSoldierSummaryItemDto,
  FitnessSoldierSummaryStatsDto,
  FitnessSoldierSummaryStatsByUnitDto,
  FitnessSoldiersSummaryResponseDto,
} from "./dtos/fitness-soldier-summary-response.dto.js";
import { QueryFitnessSoldiersSummaryDto } from "./dtos/query-fitness-soldiers-summary.dto.js";
import { QueryFitnessStatsDto } from "./dtos/query-fitness-stats.dto.js";
import { FitnessTestsRepository } from "./fitness-tests.repository.js";
import { PhasesService } from "@/modules/phases/phases.service.js";
import { PrismaService } from "@/common/db/prisma.service.js";
import type {
  FitnessLevel,
  BulkFitnessRowResult,
  BulkFitnessUpdateResult,
  FitnessSoldiersPhaseStats,
  FitnessSoldiersPhaseStatsBySubUnit,
  FitnessSoldiersPhaseStatsByUnit,
  FitnessSoldiersSummaryQuery,
  FitnessSoldierSummaryRow,
  FitnessTestWithRelations,
} from "./types/fitness-tests.types.js";
import type { SuccessResponse } from "@/common/types/api-response.types.js";

type AuthenticatedUser = {
  id: number;
  role: string;
  userType: "SYSTEM" | "UNIT";
  unitId: number | null;
};

type BulkFitnessSoldierLookup = {
  id: number;
  registryNumber: string;
  militaryNumber: string;
  unitId: number | null;
};

type ValidBulkFitnessRow = {
  rowNumber: number;
  registryNumber: string;
  militaryNumber: string;
  date: Date;
  pushUps: number;
  sitUps: number;
  pullUps: number;
  modifiedPushUps: number;
  runTimeSeconds: number;
};

@Injectable()
export class FitnessTestsService {
  constructor(
    private readonly fitnessTestsRepository: FitnessTestsRepository,
    private readonly phasesService: PhasesService,
    private readonly prisma: PrismaService,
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

  private readonly arabicDateFormatter = new Intl.DateTimeFormat("ar-EG", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  private toResponseDto(test: FitnessTestWithRelations): FitnessTestResponseDto {
    const percents = this.computeFitnessPercents(test);

    return {
      id: test.id,
      soldierId: test.soldierId,
      soldier: test.soldier
        ? {
            id: test.soldier.id,
            name: test.soldier.name,
            militaryNumber: test.soldier.militaryNumber,
          }
        : null,
      date: test.date,
      pushUps: test.pushUps,
      pushUpsPercent: percents.pushUpsPercent,
      sitUps: test.sitUps,
      sitUpsPercent: percents.sitUpsPercent,
      pullUps: test.pullUps,
      pullUpsPercent: percents.pullUpsPercent,
      modifiedPushUps: test.modifiedPushUps,
      modifiedPushUpsPercent: percents.modifiedPushUpsPercent,
      runTimeSeconds: test.runTimeSeconds,
      runPercent: percents.runPercent,
      overallPercent: percents.overallPercent,
      notes: test.notes,
      createdAt: test.createdAt,
      updatedAt: test.updatedAt,
    };
  }

  private toGroupedResponseDto(tests: FitnessTestWithRelations[]): FitnessTestGroupedResponseDto[] {
    const groupedMap = new Map<number, FitnessTestGroupedResponseDto>();

    for (const test of tests) {
      if (!test.soldier) continue;

      const soldierId = test.soldier.id;

      if (!groupedMap.has(soldierId)) {
        groupedMap.set(soldierId, {
          id: soldierId,
          soldier: {
            id: test.soldier.id,
            name: test.soldier.name,
            militaryNumber: test.soldier.militaryNumber,
            unit: test.soldier.unit ? { name: test.soldier.unit.name } : null,
          },
          tests: [],
        });
      }

      const group = groupedMap.get(soldierId)!;
      const percents = this.computeFitnessPercents(test);
      group.tests.push({
        id: test.id,
        date: test.date,
        pushUps: test.pushUps,
        pushUpsPercent: percents.pushUpsPercent,
        sitUps: test.sitUps,
        sitUpsPercent: percents.sitUpsPercent,
        pullUps: test.pullUps,
        pullUpsPercent: percents.pullUpsPercent,
        modifiedPushUps: test.modifiedPushUps,
        modifiedPushUpsPercent: percents.modifiedPushUpsPercent,
        runTimeSeconds: test.runTimeSeconds,
        runPercent: percents.runPercent,
        overallPercent: percents.overallPercent,
        notes: test.notes,
      });
    }

    return Array.from(groupedMap.values());
  }

  private async getTestOrThrow(id: number) {
    const test = await this.fitnessTestsRepository.findByIdWithSoldier(id);
    if (!test) {
      throw new NotFoundException("Fitness test not found");
    }
    return test;
  }

  private formatArabicDate(value: Date | null): string | null {
    if (!value) {
      return null;
    }

    return this.arabicDateFormatter.format(value);
  }

  private formatRunTime(seconds: number | null): string | null {
    if (seconds === null || seconds <= 0) {
      return null;
    }

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
  }

  private getLevel(overallPercent: number | null): FitnessLevel | null {
    if (overallPercent === null) {
      return null;
    }

    if (overallPercent >= 70) {
      return "أ";
    }

    if (overallPercent >= 50) {
      return "ب";
    }

    return "ج";
  }

  private toSoldierSummaryDto(row: FitnessSoldierSummaryRow): FitnessSoldierSummaryItemDto {
    return {
      id: row.id,
      name: row.name,
      militaryNumber: row.militaryNumber,
      registryNumber: row.registryNumber,
      unit:
        row.unitId !== null && row.unitName !== null
          ? { id: row.unitId, name: row.unitName }
          : null,
      testsCount: row.testsCount,
      latestTestId: row.latestTestId,
      latestTestDate: row.latestTestDate,
      latestTestDateAr: this.formatArabicDate(row.latestTestDate),
      lastPushUps: row.lastPushUps,
      lastSitUps: row.lastSitUps,
      lastPullUps: row.lastPullUps,
      lastModifiedPushUps: row.lastModifiedPushUps,
      lastRunTimeSeconds: row.lastRunTimeSeconds,
      lastRunTimeFormatted: this.formatRunTime(row.lastRunTimeSeconds),
      overallPercent: row.overallPercent,
      level: this.getLevel(row.overallPercent),
    };
  }

  private roundAverage(value: number | null): number {
    return value === null ? 0 : Math.round(value);
  }

  private toPhaseStatsByUnitDto(
    row: FitnessSoldiersPhaseStatsByUnit,
  ): FitnessSoldierSummaryStatsByUnitDto {
    return {
      unitId: row.unitId,
      unitName: row.unitName,
      testsCount: row.testsCount,
      avgPushUps: this.roundAverage(row.avgPushUps),
      avgSitUps: this.roundAverage(row.avgSitUps),
      avgPullUps: this.roundAverage(row.avgPullUps),
      avgModifiedPushUps: this.roundAverage(row.avgModifiedPushUps),
      avgRunTimeSeconds: this.roundAverage(row.avgRunTimeSeconds),
      avgOverallPercent: this.roundAverage(row.avgOverallPercent),
      levels: row.levels,
      subUnits: row.subUnits.map((subUnit) => this.toPhaseStatsBySubUnitDto(subUnit)),
    };
  }

  private toPhaseStatsBySubUnitDto(row: FitnessSoldiersPhaseStatsBySubUnit) {
    return {
      unitId: row.unitId,
      subUnitId: row.subUnitId,
      subUnitName: row.subUnitName,
      testsCount: row.testsCount,
      avgPushUps: this.roundAverage(row.avgPushUps),
      avgSitUps: this.roundAverage(row.avgSitUps),
      avgPullUps: this.roundAverage(row.avgPullUps),
      avgModifiedPushUps: this.roundAverage(row.avgModifiedPushUps),
      avgRunTimeSeconds: this.roundAverage(row.avgRunTimeSeconds),
      avgOverallPercent: this.roundAverage(row.avgOverallPercent),
      levels: row.levels,
    };
  }

  private toPhaseStatsDto(stats: FitnessSoldiersPhaseStats): FitnessSoldierSummaryStatsDto {
    return {
      totalSoldiers: stats.totalSoldiers,
      testedSoldiers: stats.testedSoldiers,
      untestedSoldiers: stats.totalSoldiers - stats.testedSoldiers,
      totalTests: stats.totalTests,
      avgPushUps: this.roundAverage(stats.avgPushUps),
      avgSitUps: this.roundAverage(stats.avgSitUps),
      avgPullUps: this.roundAverage(stats.avgPullUps),
      avgModifiedPushUps: this.roundAverage(stats.avgModifiedPushUps),
      avgRunTimeSeconds: this.roundAverage(stats.avgRunTimeSeconds),
      avgOverallPercent: this.roundAverage(stats.avgOverallPercent),
      levels: stats.levels,
      byUnit: stats.byUnit.map((row) => this.toPhaseStatsByUnitDto(row)),
    };
  }

  async getStats(
    query: QueryFitnessStatsDto,
    currentUser?: AuthenticatedUser,
  ): Promise<FitnessSoldierSummaryStatsDto> {
    const phase = await this.prisma.phase.findUnique({
      where: { id: query.phaseId },
      select: { id: true },
    });

    if (!phase) {
      throw new NotFoundException("Phase not found");
    }

    const scopedUnitId = this.getRequiredUnitId(currentUser);

    if (scopedUnitId !== null && query.unitId !== undefined && query.unitId !== scopedUnitId) {
      throw new ForbiddenException("Cross-unit access is not allowed");
    }

    const stats = await this.fitnessTestsRepository.getPhaseStats(
      query.phaseId,
      query.unitId ?? scopedUnitId,
    );

    return this.toPhaseStatsDto(stats);
  }

  async getSoldiersSummary(
    query: QueryFitnessSoldiersSummaryDto,
    currentUser?: AuthenticatedUser,
  ): Promise<FitnessSoldiersSummaryResponseDto> {
    if (
      query.minPercent !== undefined &&
      query.maxPercent !== undefined &&
      query.minPercent > query.maxPercent
    ) {
      throw new BadRequestException("نسبة البداية لا يمكن أن تكون أكبر من نسبة النهاية");
    }

    const phase = await this.prisma.phase.findUnique({
      where: { id: query.phaseId },
      select: { id: true },
    });

    if (!phase) {
      throw new NotFoundException("Phase not found");
    }

    const scopedUnitId = this.getRequiredUnitId(currentUser);

    if (scopedUnitId !== null && query.unitId !== undefined && query.unitId !== scopedUnitId) {
      throw new ForbiddenException("Cross-unit access is not allowed");
    }

    const effectiveUnitId = query.unitId ?? scopedUnitId ?? undefined;

    const summaryQuery: FitnessSoldiersSummaryQuery = {
      phaseId: query.phaseId,
      page: query.page ?? 1,
      limit: query.limit ?? 25,
      search: query.search?.trim() || undefined,
      unitId: effectiveUnitId,
      level: query.level,
      testedStatus: query.testedStatus,
      minPercent: query.minPercent,
      maxPercent: query.maxPercent,
    };
    const statsQuery: FitnessSoldiersSummaryQuery = {
      phaseId: query.phaseId,
      page: 1,
      limit: 1,
      unitId: effectiveUnitId,
    };

    const [summaryResult, stats] = await Promise.all([
      this.fitnessTestsRepository.getSoldiersSummary(summaryQuery, null),
      this.fitnessTestsRepository.getSoldiersSummaryStats(statsQuery, null),
    ]);

    return {
      data: summaryResult.data.map((row) => this.toSoldierSummaryDto(row)),
      meta: summaryResult.meta,
      stats: this.toPhaseStatsDto(stats),
    };
  }

  async findAll(
    page = 1,
    limit = 25,
    soldierId?: number,
    grouped = false,
    unitId?: number,
    search?: string,
    minPercent?: number,
    maxPercent?: number,
  ): Promise<PaginatedResult<FitnessTestResponseDto | FitnessTestGroupedResponseDto>> {
    const where = this.buildFilters({
      soldierId,
      search,
      minPercent,
      maxPercent,
    });

    const finalWhere = Object.keys(where).length > 0 ? where : undefined;

    if (grouped) {
      return this.buildGroupedResponse(finalWhere, page, limit, unitId);
    }

    const result = await this.fitnessTestsRepository.paginate(
      {
        where: finalWhere,
        include: { soldier: { select: { id: true, name: true, militaryNumber: true } } },
        orderBy: { date: "desc" },
      },
      { page, limit },
    );

    return {
      ...result,
      data: result.data.map((test) => this.toResponseDto(test)),
    };
  }

  private async buildGroupedResponse(
    where: Prisma.FitnessTestWhereInput | undefined,
    page: number,
    limit: number,
    unitId?: number,
  ): Promise<PaginatedResult<FitnessTestGroupedResponseDto>> {
    const tests = await this.fitnessTestsRepository.findAllWithSoldierRelations(where);

    let filteredTests = tests;
    if (unitId) {
      filteredTests = tests.filter((t) => t.soldier?.unit?.id === unitId);
    }

    const groupedData = this.toGroupedResponseDto(filteredTests);
    const total = groupedData.length;
    const start = (page - 1) * limit;
    const pagedData = groupedData.slice(start, start + limit);

    return {
      data: pagedData,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasPreviousPage: page > 1,
        hasNextPage: page < Math.ceil(total / limit),
      },
    };
  }

  private buildFilters(filters: {
    soldierId?: number;
    search?: string;
    minPercent?: number;
    maxPercent?: number;
  }): Prisma.FitnessTestWhereInput {
    const where: Prisma.FitnessTestWhereInput = {};

    if (filters.soldierId) {
      where.soldierId = filters.soldierId;
    }
    if (filters.search) {
      where.soldier = {
        OR: [
          { name: { contains: filters.search, mode: "insensitive" } },
          { militaryNumber: { contains: filters.search, mode: "insensitive" } },
        ],
      };
    }
    if (filters.minPercent !== undefined || filters.maxPercent !== undefined) {
      where.overallPercent = {};
      if (filters.minPercent !== undefined) {
        where.overallPercent.gte = filters.minPercent;
      }
      if (filters.maxPercent !== undefined) {
        where.overallPercent.lte = filters.maxPercent;
      }
    }

    return where;
  }

  async findOne(id: number): Promise<FitnessTestResponseDto> {
    const test = await this.getTestOrThrow(id);
    return this.toResponseDto(test);
  }

  async create(dto: CreateFitnessTestDto): Promise<FitnessTestResponseDto> {
    if (!dto.soldierId || !dto.date) {
      throw new BadRequestException("soldierId and date are required");
    }

    const soldier = await this.prisma.soldier.findUnique({
      where: { id: dto.soldierId },
      select: { id: true, phaseId: true },
    });
    if (!soldier) throw new NotFoundException("Soldier not found");
    if (soldier.phaseId) await this.phasesService.ensurePhaseActive(soldier.phaseId);

    const pushUps = dto.pushUps ?? 0;
    const sitUps = dto.sitUps ?? 0;
    const pullUps = dto.pullUps ?? 0;
    const modifiedPushUps = dto.modifiedPushUps ?? 0;
    const runTimeSeconds = dto.runTimeSeconds ?? 0;
    const percents = this.computeFitnessPercents({
      pushUps,
      sitUps,
      pullUps,
      modifiedPushUps,
      runTimeSeconds,
    });

    const test = await this.fitnessTestsRepository.create({
      data: {
        soldierId: dto.soldierId,
        date: new Date(dto.date),
        pushUps,
        pushUpsPercent: percents.pushUpsPercent,
        sitUps,
        sitUpsPercent: percents.sitUpsPercent,
        pullUps,
        pullUpsPercent: percents.pullUpsPercent,
        modifiedPushUps,
        modifiedPushUpsPercent: percents.modifiedPushUpsPercent,
        runTimeSeconds,
        runPercent: percents.runPercent,
        overallPercent: percents.overallPercent,
        notes: dto.notes ?? null,
      },
      include: { soldier: { select: { id: true, name: true, militaryNumber: true } } },
    });

    return this.toResponseDto(test);
  }

  async bulkInsert(
    dto: BulkFitnessTestDto,
    currentUser?: AuthenticatedUser,
  ): Promise<BulkFitnessUpdateResult> {
    if (!dto.rows?.length) {
      throw new BadRequestException("rows are required");
    }

    const scopedUnitId = this.getRequiredUnitId(currentUser);
    await this.phasesService.ensurePhaseActive(dto.phaseId);

    const normalizedRows = dto.rows.map((row, index) => this.normalizeBulkRow(row, index + 2));
    const registryNumbers = normalizedRows
      .filter((row): row is ValidBulkFitnessRow => "date" in row)
      .map((row) => row.registryNumber);
    const soldiersByRegistry = await this.findBulkSoldiers(dto.phaseId, registryNumbers, scopedUnitId);
    const result: BulkFitnessUpdateResult = { created: 0, updated: 0, ignored: 0, failed: 0, rows: [] };

    for (const row of normalizedRows) {
      if (!("date" in row)) {
        this.addBulkResult(result, row);
        continue;
      }

      const soldiers = soldiersByRegistry.get(row.registryNumber) ?? [];
      if (soldiers.length === 0) {
        this.addBulkResult(result, {
          rowNumber: row.rowNumber,
          status: "failed",
          registryNumber: row.registryNumber,
          militaryNumber: row.militaryNumber,
          message: `رقم السجل "${row.registryNumber}" غير موجود في هذه المرحلة أو الوحدة`,
        });
        continue;
      }
      if (soldiers.length > 1) {
        this.addBulkResult(result, {
          rowNumber: row.rowNumber,
          status: "failed",
          registryNumber: row.registryNumber,
          militaryNumber: row.militaryNumber,
          message: `رقم السجل "${row.registryNumber}" مكرر لأكثر من جندي في هذه المرحلة`,
        });
        continue;
      }

      await this.upsertBulkFitnessTest(row, soldiers[0], result);
    }

    return result;
  }

  private normalizeBulkRow(
    row: BulkFitnessTestRowDto,
    rowNumber: number,
  ): ValidBulkFitnessRow | BulkFitnessRowResult {
    const registryNumber = this.normalizeBulkText(row.registryNumber);
    const militaryNumber = this.normalizeBulkText(row.militaryNumber);
    if (!registryNumber) return this.failedBulkRow(rowNumber, registryNumber, militaryNumber, "رقم السجل مطلوب");

    const date = this.parseBulkDate(row.date);
    if (!date) return this.failedBulkRow(rowNumber, registryNumber, militaryNumber, "التاريخ يجب أن يكون بصيغة YYYY-MM-DD أو YYYY/MM/DD");

    const pushUps = this.parseBulkInteger(row.pushUps);
    if (pushUps === null) return this.failedBulkRow(rowNumber, registryNumber, militaryNumber, "الضغط يجب أن يكون رقم صحيح فقط");

    const sitUps = this.parseBulkInteger(row.sitUps);
    if (sitUps === null) return this.failedBulkRow(rowNumber, registryNumber, militaryNumber, "البطن يجب أن يكون رقم صحيح فقط");

    const pullUps = this.parseBulkInteger(row.pullUps);
    if (pullUps === null) return this.failedBulkRow(rowNumber, registryNumber, militaryNumber, "العقلة يجب أن تكون رقم صحيح فقط");

    const modifiedPushUps = this.parseBulkInteger(row.modifiedPushUps);
    if (modifiedPushUps === null) return this.failedBulkRow(rowNumber, registryNumber, militaryNumber, "جري معدل يجب أن يكون رقم صحيح فقط");

    const runMinutes = this.parseOptionalBulkInteger(row.runMinutes);
    if (runMinutes === null) return this.failedBulkRow(rowNumber, registryNumber, militaryNumber, "الضاحية دقائق يجب أن تكون رقم صحيح فقط");

    const runSeconds = this.parseOptionalBulkInteger(row.runSeconds);
    if (runSeconds === null || runSeconds > 59) {
      return this.failedBulkRow(rowNumber, registryNumber, militaryNumber, "الضاحية ثواني يجب أن تكون رقم من 0 إلى 59");
    }

    return {
      rowNumber,
      registryNumber,
      militaryNumber,
      date,
      pushUps,
      sitUps,
      pullUps,
      modifiedPushUps,
      runTimeSeconds: runMinutes * 60 + runSeconds,
    };
  }

  private async findBulkSoldiers(
    phaseId: number,
    registryNumbers: string[],
    scopedUnitId: number | null,
  ): Promise<Map<string, BulkFitnessSoldierLookup[]>> {
    const uniqueRegistryNumbers = [...new Set(registryNumbers)];
    const soldiers = uniqueRegistryNumbers.length === 0
      ? []
      : await this.prisma.soldier.findMany({
          where: {
            phaseId,
            registryNumber: { in: uniqueRegistryNumbers },
            ...(scopedUnitId !== null ? { unitId: scopedUnitId } : {}),
          },
          select: { id: true, registryNumber: true, militaryNumber: true, unitId: true },
        });

    const soldiersByRegistry = new Map<string, BulkFitnessSoldierLookup[]>();
    for (const soldier of soldiers) {
      const registrySoldiers = soldiersByRegistry.get(soldier.registryNumber) ?? [];
      registrySoldiers.push(soldier);
      soldiersByRegistry.set(soldier.registryNumber, registrySoldiers);
    }
    return soldiersByRegistry;
  }

  private async upsertBulkFitnessTest(
    row: ValidBulkFitnessRow,
    soldier: BulkFitnessSoldierLookup,
    result: BulkFitnessUpdateResult,
  ): Promise<void> {
    const percents = this.computeFitnessPercents(row);
    const existing = await this.prisma.fitnessTest.findFirst({
      where: { soldierId: soldier.id, date: row.date },
      select: {
        id: true,
        pushUps: true,
        sitUps: true,
        pullUps: true,
        modifiedPushUps: true,
        runTimeSeconds: true,
      },
    });

    if (existing && this.isSameBulkFitnessTest(existing, row)) {
      this.addBulkResult(result, this.bulkRowMessage(row, "ignored", "تم تجاهل الصف لأنه مكرر بنفس التاريخ والدرجات"));
      return;
    }

    const data = {
      soldierId: soldier.id,
      date: row.date,
      pushUps: row.pushUps,
      pushUpsPercent: percents.pushUpsPercent,
      sitUps: row.sitUps,
      sitUpsPercent: percents.sitUpsPercent,
      pullUps: row.pullUps,
      pullUpsPercent: percents.pullUpsPercent,
      modifiedPushUps: row.modifiedPushUps,
      modifiedPushUpsPercent: percents.modifiedPushUpsPercent,
      runTimeSeconds: row.runTimeSeconds,
      runPercent: percents.runPercent,
      overallPercent: percents.overallPercent,
      notes: null,
    };

    if (existing) {
      await this.prisma.fitnessTest.update({ where: { id: existing.id }, data });
      this.addBulkResult(result, this.bulkRowMessage(row, "updated", "تم تحديث نتيجة موجودة لنفس التاريخ"));
      return;
    }

    await this.prisma.fitnessTest.create({ data });
    this.addBulkResult(result, this.bulkRowMessage(row, "created", "تمت إضافة نتيجة جديدة"));
  }

  private isSameBulkFitnessTest(
    existing: Pick<ValidBulkFitnessRow, "pushUps" | "sitUps" | "pullUps" | "modifiedPushUps" | "runTimeSeconds">,
    row: ValidBulkFitnessRow,
  ): boolean {
    return existing.pushUps === row.pushUps &&
      existing.sitUps === row.sitUps &&
      existing.pullUps === row.pullUps &&
      existing.modifiedPushUps === row.modifiedPushUps &&
      existing.runTimeSeconds === row.runTimeSeconds;
  }

  private parseBulkInteger(value: unknown): number | null {
    const text = this.normalizeBulkText(value);
    if (!/^\d+$/.test(text)) return null;
    return Number(text);
  }

  private parseOptionalBulkInteger(value: unknown): number | null {
    const text = this.normalizeBulkText(value);
    if (!text) return 0;
    if (!/^\d+$/.test(text)) return null;
    return Number(text);
  }

  private parseBulkDate(value: unknown): Date | null {
    const text = this.normalizeBulkText(value).replace(/\//g, "-");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return null;
    const date = new Date(`${text}T00:00:00.000Z`);
    if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== text) return null;
    return date;
  }

  private normalizeBulkText(value: unknown): string {
    return value === undefined || value === null ? "" : String(value).trim();
  }

  private failedBulkRow(
    rowNumber: number,
    registryNumber: string,
    militaryNumber: string,
    message: string,
  ): BulkFitnessRowResult {
    return { rowNumber, status: "failed", registryNumber, militaryNumber, message };
  }

  private bulkRowMessage(
    row: ValidBulkFitnessRow,
    status: "created" | "updated" | "ignored",
    message: string,
  ): BulkFitnessRowResult {
    return { rowNumber: row.rowNumber, status, registryNumber: row.registryNumber, militaryNumber: row.militaryNumber, message };
  }

  private addBulkResult(result: BulkFitnessUpdateResult, rowResult: BulkFitnessRowResult): void {
    result[rowResult.status] += 1;
    result.rows.push(rowResult);
  }

  private computeFitnessPercents(row: Pick<ValidBulkFitnessRow, "pushUps" | "sitUps" | "pullUps" | "modifiedPushUps" | "runTimeSeconds">) {
    const pushUpsPercent = this.pushUpsPercent(row.pushUps);
    const sitUpsPercent = this.sitUpsPercent(row.sitUps);
    const pullUpsPercent = this.pullUpsPercent(row.pullUps);
    const modifiedPushUpsPercent = this.modifiedPushUpsPercent(row.modifiedPushUps);
    const runPercent = row.runTimeSeconds > 0 ? this.runPercent(row.runTimeSeconds) : null;
    const exercisesAverage = (pushUpsPercent + sitUpsPercent + pullUpsPercent + modifiedPushUpsPercent) / 4;
    const overallPercent = runPercent === null
      ? Math.round(exercisesAverage)
      : Math.round(0.5 * runPercent + 0.5 * exercisesAverage);

    return { pushUpsPercent, sitUpsPercent, pullUpsPercent, modifiedPushUpsPercent, runPercent, overallPercent };
  }

  private pushUpsPercent(count: number): number {
    if (count >= 47) return 100;
    if (count >= 43) return 90;
    if (count >= 39) return 80;
    if (count >= 35) return 70;
    if (count >= 31) return 60;
    if (count >= 27) return 50;
    if (count >= 23) return 40;
    if (count >= 19) return 30;
    if (count >= 15) return 20;
    if (count >= 11) return 10;
    return 0;
  }

  private sitUpsPercent(count: number): number {
    if (count >= 70) return 100;
    if (count >= 65) return 90;
    if (count >= 60) return 80;
    if (count >= 55) return 70;
    if (count >= 50) return 60;
    if (count >= 45) return 50;
    if (count >= 40) return 40;
    if (count >= 35) return 30;
    if (count >= 30) return 20;
    if (count >= 25) return 10;
    return 0;
  }

  private pullUpsPercent(count: number): number {
    if (count >= 15) return 100;
    if (count === 14) return 90;
    if (count === 13) return 80;
    if (count === 12) return 70;
    if (count === 11) return 60;
    if (count === 10) return 50;
    if (count === 9) return 40;
    if (count === 8) return 30;
    if (count === 7) return 20;
    if (count === 6) return 10;
    return 0;
  }

  private modifiedPushUpsPercent(count: number): number {
    if (count >= 41) return 100;
    if (count >= 37) return 90;
    if (count >= 33) return 80;
    if (count >= 29) return 70;
    if (count >= 25) return 60;
    if (count >= 21) return 50;
    if (count >= 17) return 40;
    if (count >= 13) return 30;
    if (count >= 9) return 20;
    if (count >= 5) return 10;
    return 0;
  }

  private runPercent(totalSeconds: number): number {
    const minutes = totalSeconds / 60;
    if (minutes <= 12.33) return 100;
    if (minutes <= 12.67) return 90;
    if (minutes <= 13.00) return 80;
    if (minutes <= 13.33) return 70;
    if (minutes <= 13.67) return 60;
    if (minutes <= 14.00) return 50;
    if (minutes <= 14.33) return 40;
    if (minutes <= 14.67) return 30;
    if (minutes <= 15.00) return 20;
    if (minutes <= 15.33) return 10;
    return 0;
  }

  async update(id: number, dto: UpdateFitnessTestDto): Promise<FitnessTestResponseDto> {
    const test = await this.getTestOrThrow(id);
    if (test.soldierId) {
      const soldier = await this.prisma.soldier.findUnique({
        where: { id: test.soldierId },
        select: { phaseId: true },
      });
      if (soldier?.phaseId) await this.phasesService.ensurePhaseActive(soldier.phaseId);
    }

    const updateData: Record<string, unknown> = {};
    if (dto.pushUps !== undefined) updateData.pushUps = dto.pushUps;
    if (dto.pushUpsPercent !== undefined) updateData.pushUpsPercent = dto.pushUpsPercent;
    if (dto.sitUps !== undefined) updateData.sitUps = dto.sitUps;
    if (dto.sitUpsPercent !== undefined) updateData.sitUpsPercent = dto.sitUpsPercent;
    if (dto.pullUps !== undefined) updateData.pullUps = dto.pullUps;
    if (dto.pullUpsPercent !== undefined) updateData.pullUpsPercent = dto.pullUpsPercent;
    if (dto.modifiedPushUps !== undefined) updateData.modifiedPushUps = dto.modifiedPushUps;
    if (dto.modifiedPushUpsPercent !== undefined)
      updateData.modifiedPushUpsPercent = dto.modifiedPushUpsPercent;
    if (dto.runTimeSeconds !== undefined) updateData.runTimeSeconds = dto.runTimeSeconds;
    if (dto.runPercent !== undefined) updateData.runPercent = dto.runPercent;
    if (dto.overallPercent !== undefined) updateData.overallPercent = dto.overallPercent;
    if (dto.date !== undefined) updateData.date = new Date(dto.date);
    if (dto.notes !== undefined) updateData.notes = dto.notes;

    const shouldRecomputePercents = dto.pushUps !== undefined ||
      dto.sitUps !== undefined ||
      dto.pullUps !== undefined ||
      dto.modifiedPushUps !== undefined ||
      dto.runTimeSeconds !== undefined;
    if (shouldRecomputePercents) {
      const percents = this.computeFitnessPercents({
        pushUps: dto.pushUps ?? test.pushUps,
        sitUps: dto.sitUps ?? test.sitUps,
        pullUps: dto.pullUps ?? test.pullUps,
        modifiedPushUps: dto.modifiedPushUps ?? test.modifiedPushUps,
        runTimeSeconds: dto.runTimeSeconds ?? test.runTimeSeconds,
      });
      updateData.pushUpsPercent = percents.pushUpsPercent;
      updateData.sitUpsPercent = percents.sitUpsPercent;
      updateData.pullUpsPercent = percents.pullUpsPercent;
      updateData.modifiedPushUpsPercent = percents.modifiedPushUpsPercent;
      updateData.runPercent = percents.runPercent;
      updateData.overallPercent = percents.overallPercent;
    }

    const updated = await this.fitnessTestsRepository.update({
      where: { id },
      data: updateData,
      include: { soldier: { select: { id: true, name: true, militaryNumber: true } } },
    });

    return this.toResponseDto(updated);
  }

  async remove(id: number): Promise<SuccessResponse> {
    const test = await this.getTestOrThrow(id);
    if (test.soldierId) {
      const soldier = await this.prisma.soldier.findUnique({
        where: { id: test.soldierId },
        select: { phaseId: true },
      });
      if (soldier?.phaseId) await this.phasesService.ensurePhaseActive(soldier.phaseId);
    }
    await this.fitnessTestsRepository.delete({ where: { id } });
    return { success: true };
  }
}
