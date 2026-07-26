import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@/generated/prisma/client.js";
import { PaginatedResult } from "@/common/utils/pagination.js";
import { BulkShootingTestDto, BulkShootingTestRowDto, CreateShootingTestDto, UpdateShootingTestDto } from "./dtos/shooting-test.dto.js";
import { ShootingTestResponseDto } from "./dtos/shooting-test-response.dto.js";
import { ShootingTestsRepository } from "./shooting-tests.repository.js";
import { PhasesService } from "@/modules/phases/phases.service.js";
import { PrismaService } from "@/common/db/prisma.service.js";
import type {
  BulkShootingRowResult,
  BulkShootingUpdateResult,
  DeleteShootingTestResult,
  GetSoldierSummaryParams,
  GradeDistributionEntry,
  ShootingTestFilters,
  ShootingTypeStats,
  ShootingTestWithRelations,
  SoldierHistoryResponse,
  SoldierHistoryShootingTypeGroup,
  SoldierHistoryTestEntry,
  SoldierSummaryItem,
  SoldierSummaryResponse,
  SoldierSummaryShootingTest,
  SoldierTypeProgressEntry,
  SubUnitStats,
  SoldierWithShootingTests,
  UnitStats,
} from "./types/shooting-tests.types.js";

type AuthenticatedUser = {
  userType: "SYSTEM" | "UNIT";
  unitId: number | null;
};

type BulkShootingTypeLookup = {
  id: number;
  name: string;
  maxScore: number;
};

type BulkShootingSoldierLookup = {
  id: number;
  registryNumber: string;
  militaryNumber: string;
  unitId: number | null;
};

type ValidBulkShootingRow = {
  rowNumber: number;
  registryNumber: string;
  militaryNumber?: string;
  score: number;
  shootingType: BulkShootingTypeLookup;
  date: Date;
  notes: string;
};

@Injectable()
export class ShootingTestsService {
  constructor(
    private readonly shootingTestsRepository: ShootingTestsRepository,
    private readonly phasesService: PhasesService,
    private readonly prisma: PrismaService,
  ) {}

  private calculateGrade(
    score: number,
    shootingType?: { isTrainingAuthority: boolean; maxScore: number; scoreRanges: unknown } | null,
  ): string | null {
    if (!shootingType) return null;

    if (shootingType.isTrainingAuthority) {
      const fixedGrades: Record<number, string> = {
        4: "ممتاز",
        3: "جيد جدًا",
        2: "جيد",
        1: "مقبول",
        0: "ضعيف",
      };
      return fixedGrades[score] ?? null;
    }

    const scoreRanges = shootingType.scoreRanges;
    if (Array.isArray(scoreRanges)) {
      for (const range of scoreRanges) {
        if (
          typeof range === "object" &&
          range !== null &&
          "from" in range &&
          "to" in range &&
          "label" in range &&
          score >= (range as { from: number }).from &&
          score <= (range as { to: number }).to
        ) {
          return (range as { label: string }).label;
        }
      }
    }

    if (
      scoreRanges &&
      typeof scoreRanges === "object" &&
      !Array.isArray(scoreRanges) &&
      "ranges" in (scoreRanges as Record<string, unknown>)
    ) {
      const legacyRanges = (scoreRanges as Record<string, unknown>).ranges;
      if (Array.isArray(legacyRanges)) {
        for (const range of legacyRanges) {
          if (
            typeof range === "object" &&
            range !== null &&
            "min" in range &&
            "max" in range &&
            "grade" in range &&
            score >= (range as { min: number }).min &&
            score <= (range as { max: number }).max
          ) {
            return (range as { grade: string }).grade;
          }
        }
      }
    }

    if (shootingType.maxScore === 4) {
      const fallback: Record<number, string> = {
        4: "ممتاز",
        3: "جيد جدًا",
        2: "جيد",
        1: "مقبول",
        0: "ضعيف",
      };
      return fallback[score] ?? null;
    }

    return null;
  }

  private toResponseDto(test: ShootingTestWithRelations): ShootingTestResponseDto {
    const grade = this.calculateGrade(test.score, test.shootingType);

    return {
      id: test.id,
      soldierId: test.soldierId,
      soldier: test.soldier
        ? {
            id: test.soldier.id,
            name: test.soldier.name,
            militaryNumber: test.soldier.militaryNumber,
            unit: test.soldier.unit ? { name: test.soldier.unit.name } : null,
          }
        : null,
      shootingTypeId: test.shootingTypeId,
      shootingType: test.shootingType
        ? { id: test.shootingType.id, name: test.shootingType.name }
        : null,
      score: test.score,
      date: test.date,
      grade,
      notes: test.notes,
      createdAt: test.createdAt,
    };
  }

  private async getTestOrThrow(id: number) {
    const test = await this.shootingTestsRepository.findByIdWithRelations(id);
    if (!test) {
      throw new NotFoundException("Shooting test not found");
    }
    return test;
  }

  private async assertUnitAccess(soldierId: number, currentUser?: AuthenticatedUser) {
    if (!currentUser || currentUser.userType !== "UNIT") return;
    if (!currentUser.unitId) throw new ForbiddenException("Unit access required");

    const soldier = await this.prisma.soldier.findUnique({
      where: { id: soldierId },
      select: { unitId: true },
    });
    if (!soldier || soldier.unitId !== currentUser.unitId) {
      throw new ForbiddenException("Cross-unit access is not allowed");
    }
  }

  async findAll(filters?: ShootingTestFilters): Promise<PaginatedResult<ShootingTestResponseDto>> {
    const page = filters?.page ?? 1;
    const limit = filters?.limit ?? 25;

    const andConditions = this.buildShootingFilters(filters);
    const where: Prisma.ShootingTestWhereInput =
      andConditions.length > 0 ? { AND: andConditions } : {};

    const sortBy = filters?.sortBy ?? "date";
    const sortOrder = filters?.sortOrder ?? "desc";
    const orderBy = { [sortBy]: sortOrder } as Prisma.ShootingTestOrderByWithRelationInput;

    const result = await this.shootingTestsRepository.paginate(
      {
        where: Object.keys(where).length > 0 ? where : undefined,
        include: {
          soldier: { include: { unit: { select: { id: true, name: true } } } },
          shootingType: { select: { id: true, name: true, scoreRanges: true } },
        },
        orderBy,
      },
      { page, limit },
    );

    return {
      ...result,
      data: result.data.map((test) => this.toResponseDto(test)),
    };
  }

  private buildShootingFilters(filters?: ShootingTestFilters): Prisma.ShootingTestWhereInput[] {
    const andConditions: Prisma.ShootingTestWhereInput[] = [];

    if (filters?.soldierId) {
      andConditions.push({ soldierId: filters.soldierId });
    }
    if (filters?.shootingTypeId) {
      andConditions.push({ shootingTypeId: filters.shootingTypeId });
    }
    if (filters?.search) {
      andConditions.push({
        OR: [
          { notes: { contains: filters.search, mode: "insensitive" } },
          { soldier: { name: { contains: filters.search, mode: "insensitive" } } },
          { soldier: { militaryNumber: { contains: filters.search, mode: "insensitive" } } },
        ],
      });
    }
    if (filters?.dateFrom || filters?.dateTo) {
      const dateCondition: Prisma.DateTimeFilter = {};
      if (filters.dateFrom) {
        dateCondition.gte = new Date(filters.dateFrom);
      }
      if (filters.dateTo) {
        dateCondition.lte = new Date(filters.dateTo);
      }
      andConditions.push({ date: dateCondition });
    }
    if (filters?.minScore !== undefined || filters?.maxScore !== undefined) {
      const scoreCondition: Prisma.IntFilter = {};
      if (filters.minScore !== undefined) {
        scoreCondition.gte = filters.minScore;
      }
      if (filters.maxScore !== undefined) {
        scoreCondition.lte = filters.maxScore;
      }
      andConditions.push({ score: scoreCondition });
    }

    return andConditions;
  }

  async findOne(id: number): Promise<ShootingTestResponseDto> {
    const test = await this.getTestOrThrow(id);
    return this.toResponseDto(test);
  }

  async create(dto: CreateShootingTestDto, currentUser?: AuthenticatedUser): Promise<ShootingTestResponseDto> {
    if (!dto.soldierId || !dto.shootingTypeId || dto.score === undefined || !dto.date) {
      throw new BadRequestException("soldierId, shootingTypeId, score, and date are required");
    }

    const soldier = await this.prisma.soldier.findUnique({
      where: { id: dto.soldierId },
      select: { id: true, phaseId: true, unitId: true },
    });
    if (!soldier) {
      throw new NotFoundException("Soldier not found");
    }
    await this.assertUnitAccess(soldier.id, currentUser);
    if (soldier.phaseId) await this.phasesService.ensurePhaseActive(soldier.phaseId);

    const shootingType = await this.shootingTestsRepository.findShootingTypeById(
      dto.shootingTypeId,
    );
    if (!shootingType) {
      throw new NotFoundException("Shooting type not found");
    }

    if (dto.score > shootingType.maxScore) {
      throw new BadRequestException("Score exceeds maximum for this shooting type");
    }

    const test = await this.shootingTestsRepository.create({
      data: {
        soldierId: dto.soldierId,
        shootingTypeId: dto.shootingTypeId,
        score: dto.score,
        date: new Date(dto.date),
        notes: dto.notes ?? "",
      },
    });

    return this.toResponseDto(test);
  }

  async bulkUpdate(dto: BulkShootingTestDto, currentUser?: AuthenticatedUser): Promise<BulkShootingUpdateResult> {
    if (!dto.rows?.length) {
      throw new BadRequestException("rows are required");
    }
    if (currentUser?.userType === "UNIT" && !currentUser.unitId) {
      throw new ForbiddenException("Unit access required");
    }

    await this.phasesService.ensurePhaseActive(dto.phaseId);

    const shootingTypes = await this.prisma.shootingType.findMany({
      select: { id: true, name: true, maxScore: true },
    });
    const typeByName = new Map(shootingTypes.map((type) => [this.normalizeBulkText(type.name), type]));

    const normalizedRows = dto.rows.map((row, index) => this.normalizeBulkRow(row, index + 2, typeByName));
    const registryNumbers = normalizedRows
      .filter((row): row is ValidBulkShootingRow => "score" in row)
      .map((row) => row.registryNumber);
    const soldiers = await this.findBulkSoldiers(dto.phaseId, registryNumbers, currentUser);
    const soldierByRegistry = new Map(soldiers.map((soldier) => [soldier.registryNumber, soldier]));
    const result: BulkShootingUpdateResult = { created: 0, updated: 0, ignored: 0, failed: 0, rows: [] };

    for (const row of normalizedRows) {
      if (!("score" in row)) {
        this.addBulkResult(result, row);
        continue;
      }
      const soldier = soldierByRegistry.get(row.registryNumber);
      if (!soldier) {
        this.addBulkResult(result, {
          rowNumber: row.rowNumber,
          status: "failed",
          registryNumber: row.registryNumber,
          militaryNumber: row.militaryNumber,
          message: `رقم التسجيل "${row.registryNumber}" غير موجود في هذه المرحلة أو الوحدة`,
        });
        continue;
      }
      await this.upsertBulkShootingTest(row, soldier, result);
    }

    return result;
  }

  private async findBulkSoldiers(
    phaseId: number,
    registryNumbers: string[],
    currentUser?: AuthenticatedUser,
  ): Promise<BulkShootingSoldierLookup[]> {
    const uniqueRegistryNumbers = [...new Set(registryNumbers)];
    if (uniqueRegistryNumbers.length === 0) return [];

    return this.prisma.soldier.findMany({
      where: {
        phaseId,
        registryNumber: { in: uniqueRegistryNumbers },
        ...(currentUser?.userType === "UNIT" ? { unitId: currentUser.unitId ?? undefined } : {}),
      },
      select: { id: true, registryNumber: true, militaryNumber: true, unitId: true },
    });
  }

  private normalizeBulkRow(
    row: BulkShootingTestRowDto,
    rowNumber: number,
    typeByName: Map<string, BulkShootingTypeLookup>,
  ): ValidBulkShootingRow | BulkShootingRowResult {
    const registryNumber = this.normalizeBulkText(row.registryNumber);
    const militaryNumber = this.normalizeBulkText(row.militaryNumber);
    const shootingTypeName = this.normalizeBulkText(row.shootingTypeName);
    const scoreText = this.normalizeBulkText(row.score);
    const notes = this.normalizeBulkText(row.notes);

    if (!registryNumber) return this.failedBulkRow(rowNumber, registryNumber, militaryNumber, "رقم التسجيل مطلوب");
    if (!shootingTypeName) return this.failedBulkRow(rowNumber, registryNumber, militaryNumber, "نوع الرماية مطلوب");
    const shootingType = typeByName.get(shootingTypeName);
    if (!shootingType) return this.failedBulkRow(rowNumber, registryNumber, militaryNumber, `نوع الرماية "${shootingTypeName}" غير موجود`);
    const score = this.parseBulkScore(scoreText);
    if (score === null) return this.failedBulkRow(rowNumber, registryNumber, militaryNumber, "الدرجة يجب أن تكون رقم صحيح فقط");
    if (score < 0) return this.failedBulkRow(rowNumber, registryNumber, militaryNumber, "الدرجة لا يمكن أن تكون سالبة");
    if (score > shootingType.maxScore) return this.failedBulkRow(rowNumber, registryNumber, militaryNumber, `الدرجة أكبر من الحد الأقصى (${shootingType.maxScore})`);
    const date = this.parseBulkDate(row.date);
    if (!date) return this.failedBulkRow(rowNumber, registryNumber, militaryNumber, "التاريخ يجب أن يكون بصيغة YYYY-MM-DD");

    return { rowNumber, registryNumber, militaryNumber, score, shootingType, date, notes };
  }

  private async upsertBulkShootingTest(
    row: ValidBulkShootingRow,
    soldier: BulkShootingSoldierLookup,
    result: BulkShootingUpdateResult,
  ) {
    const existing = await this.prisma.shootingTest.findFirst({
      where: { soldierId: soldier.id, shootingTypeId: row.shootingType.id, date: row.date },
      select: { id: true, score: true, notes: true },
    });

    if (existing) {
      if (existing.score === row.score && (existing.notes ?? "") === row.notes) {
        this.addBulkResult(result, this.bulkRowMessage(row, "ignored", "تم تجاهل الصف لأنه مكرر بنفس البيانات"));
        return;
      }
      await this.prisma.shootingTest.update({
        where: { id: existing.id },
        data: { score: row.score, notes: row.notes },
      });
      this.addBulkResult(result, this.bulkRowMessage(row, "updated", "تم تحديث الدرجة الموجودة لنفس التاريخ ونوع الرماية"));
      return;
    }

    await this.prisma.shootingTest.create({
      data: { soldierId: soldier.id, shootingTypeId: row.shootingType.id, score: row.score, date: row.date, notes: row.notes },
    });
    this.addBulkResult(result, this.bulkRowMessage(row, "created", "تمت إضافة درجة جديدة"));
  }

  private parseBulkScore(scoreText: string) {
    if (!/^-?\d+$/.test(scoreText)) return null;
    return Number(scoreText);
  }

  private parseBulkDate(value: unknown) {
    const text = this.normalizeBulkText(value);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return null;
    const date = new Date(`${text}T00:00:00.000Z`);
    if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== text) return null;
    return date;
  }

  private normalizeBulkText(value: unknown) {
    return value === undefined || value === null ? "" : String(value).trim();
  }

  private failedBulkRow(
    rowNumber: number,
    registryNumber: string,
    militaryNumber: string,
    message: string,
  ): BulkShootingRowResult {
    return { rowNumber, status: "failed", registryNumber, militaryNumber, message };
  }

  private bulkRowMessage(
    row: ValidBulkShootingRow,
    status: "created" | "updated" | "ignored",
    message: string,
  ): BulkShootingRowResult {
    return { rowNumber: row.rowNumber, status, registryNumber: row.registryNumber, militaryNumber: row.militaryNumber, message };
  }

  private addBulkResult(result: BulkShootingUpdateResult, rowResult: BulkShootingRowResult) {
    result[rowResult.status] += 1;
    result.rows.push(rowResult);
  }

  async remove(id: number, currentUser?: AuthenticatedUser): Promise<DeleteShootingTestResult> {
    const test = await this.getTestOrThrow(id);
    await this.assertUnitAccess(test.soldierId, currentUser);
    if (test.soldierId) {
      const soldier = await this.prisma.soldier.findUnique({
        where: { id: test.soldierId },
        select: { phaseId: true },
      });
      if (soldier?.phaseId) await this.phasesService.ensurePhaseActive(soldier.phaseId);
    }
    await this.shootingTestsRepository.delete({ where: { id } });
    return { success: true };
  }

  async getSoldierSummary(
    params: GetSoldierSummaryParams,
    currentUser?: AuthenticatedUser,
  ): Promise<SoldierSummaryResponse> {
    const scopedParams = this.applyUnitScope(params, currentUser);
    const { page: rawPage, limit: rawLimit, unitId, subUnitId, shootingTypeId, grade, testedOnly, testedStatus, search, phaseId } = scopedParams;
    const page = rawPage ?? 1;
    const limit = rawLimit ?? 25;

    const soldiers = await this.shootingTestsRepository.findSoldiersWithShootingTests({
      unitId,
      subUnitId,
      shootingTypeId,
      search,
      phaseId,
    });

    const scopedSoldiers = testedOnly || testedStatus || grade
      ? soldiers
        .map((soldier) => ({
          ...soldier,
          shootingTests: grade
            ? soldier.shootingTests.filter(
                (test) => this.calculateGrade(test.score, test.shootingType) === grade,
              )
            : soldier.shootingTests,
        }))
        .filter((soldier) => {
          if (testedStatus === "untested") return soldier.shootingTests.length === 0;
          return (!testedOnly && !testedStatus && !grade) || soldier.shootingTests.length > 0;
        })
      : soldiers;

    const results: SoldierSummaryItem[] = [];

    for (const soldier of scopedSoldiers) {
      const testsByType = new Map<number, SoldierTypeProgressEntry[]>();

      for (const test of soldier.shootingTests) {
        const grade = this.calculateGrade(test.score, test.shootingType);

        const typeId = test.shootingTypeId;
        if (!testsByType.has(typeId)) {
          testsByType.set(typeId, []);
        }
        testsByType.get(typeId)!.push({
          id: test.id,
          score: test.score,
          grade,
          date: test.date,
          notes: test.notes,
          createdAt: test.createdAt,
          updatedAt: test.updatedAt,
        });
      }

      const shootingTests: SoldierSummaryShootingTest[] = [];

      for (const [typeId, tests] of testsByType) {
        const sortedTests = tests.sort((a, b) => {
          const dateDiff = a.date.getTime() - b.date.getTime();
          if (dateDiff !== 0) return dateDiff;
          const createdAtDiff = a.createdAt.getTime() - b.createdAt.getTime();
          if (createdAtDiff !== 0) return createdAtDiff;
          return a.id - b.id;
        });

        const latestTest = sortedTests[sortedTests.length - 1];
        const previousTest = sortedTests.length > 1 ? sortedTests[sortedTests.length - 2] : null;

        const shootingType = soldier.shootingTests.find(
          (t) => t.shootingTypeId === typeId,
        )?.shootingType;

        const improvement = previousTest ? latestTest.score - previousTest.score : null;

        shootingTests.push({
          id: latestTest.id,
          shootingTypeId: typeId,
          shootingTypeName: shootingType?.name ?? "Unknown",
          score: latestTest.score,
          grade: latestTest.grade,
          date: latestTest.date,
          improvement,
          notes: latestTest.notes,
          createdAt: latestTest.createdAt,
          updatedAt: latestTest.updatedAt,
        });
      }

      results.push({
        soldierId: soldier.id,
        name: soldier.name,
        militaryNumber: soldier.militaryNumber,
        registryNumber: soldier.registryNumber,
        unitName: soldier.unit?.name ?? null,
        subUnitName: soldier.subUnit?.name ?? null,
        totalTests: soldier.shootingTests.length,
        shootingTests,
      });
    }

    const totalSoldiers = scopedSoldiers.length;
    const testedSoldiers = scopedSoldiers.filter((soldier) => soldier.shootingTests.length > 0).length;
    const totalTests = scopedSoldiers.reduce((sum, soldier) => sum + soldier.shootingTests.length, 0);
    const shootingTypeIds = new Set<number>();

    for (const soldier of scopedSoldiers) {
      for (const test of soldier.shootingTests) {
        shootingTypeIds.add(test.shootingTypeId);
      }
    }

    const averageScore = this.computeAverageScore(scopedSoldiers);
    const byType = this.computeByType(scopedSoldiers);
    const byUnit = this.computeByUnit(scopedSoldiers);

    const totalPages = Math.max(1, Math.ceil(totalSoldiers / limit));
    const hasPreviousPage = page > 1;
    const hasNextPage = page < totalPages;
    const startIndex = (page - 1) * limit;
    const paginatedResults = results.slice(startIndex, startIndex + limit);

    return {
      statistics: {
        totalSoldiers,
        testedSoldiers,
        totalTests,
        shootingTypes: shootingTypeIds.size,
        averageScore,
        byType,
        byUnit,
      },
      meta: {
        total: totalSoldiers,
        page,
        limit,
        totalPages,
        hasPreviousPage,
        hasNextPage,
      },
      data: paginatedResults,
    };
  }

  async getStatistics(params: GetSoldierSummaryParams, currentUser?: AuthenticatedUser) {
    const summary = await this.getSoldierSummary({ ...params, page: 1, limit: 1 }, currentUser);
    return summary.statistics;
  }

  private applyUnitScope(
    params: GetSoldierSummaryParams,
    currentUser?: AuthenticatedUser,
  ): GetSoldierSummaryParams {
    if (!currentUser || currentUser.userType !== "UNIT") {
      return params;
    }

    if (!currentUser.unitId) {
      throw new ForbiddenException("Unit access required");
    }

    return { ...params, unitId: currentUser.unitId };
  }

  private computeAverageScore(soldiers: SoldierWithShootingTests[]): number | null {
    let totalScore = 0;
    let testCount = 0;

    for (const soldier of soldiers) {
      for (const test of soldier.shootingTests) {
        totalScore += test.score;
        testCount++;
      }
    }

    if (testCount === 0) return null;
    return Math.ceil(totalScore / testCount);
  }

  private computeByType(soldiers: SoldierWithShootingTests[]): ShootingTypeStats[] {
    const typeMap = new Map<
      number,
      {
        name: string;
        isTrainingAuthority: boolean;
        maxScore: number;
        scores: number[];
        gradeLabels: string[];
      }
    >();

    for (const soldier of soldiers) {
      for (const test of soldier.shootingTests) {
        if (!typeMap.has(test.shootingTypeId)) {
          typeMap.set(test.shootingTypeId, {
            name: test.shootingType.name,
            isTrainingAuthority: test.shootingType.isTrainingAuthority,
            maxScore: test.shootingType.maxScore,
            scores: [],
            gradeLabels: [],
          });
        }

        const entry = typeMap.get(test.shootingTypeId)!;
        entry.scores.push(test.score);
        const grade = this.calculateGrade(test.score, test.shootingType);
        entry.gradeLabels.push(grade ?? "—");
      }
    }

    const result: ShootingTypeStats[] = [];

    for (const [typeId, data] of typeMap) {
      const totalTestsForType = data.scores.length;
      const sumScore = data.scores.reduce((a, b) => a + b, 0);
      const avgScore =
        totalTestsForType > 0
          ? Math.ceil(sumScore / totalTestsForType)
          : null;

      const gradeCountMap = new Map<string, number>();
      for (const label of data.gradeLabels) {
        gradeCountMap.set(label, (gradeCountMap.get(label) ?? 0) + 1);
      }

      const gradeDistribution: GradeDistributionEntry[] = [];
      for (const [grade, count] of gradeCountMap) {
        gradeDistribution.push({
          grade,
          count,
          percent: Math.round((count / totalTestsForType) * 100),
        });
      }

      gradeDistribution.sort((a, b) => {
        const order = ["ممتاز", "جيد جدًا", "جيد جداً", "جيد", "مقبول", "ضعيف", "—"];
        return (order.indexOf(a.grade) !== -1 ? order.indexOf(a.grade) : 99) -
               (order.indexOf(b.grade) !== -1 ? order.indexOf(b.grade) : 99);
      });

      result.push({
        shootingTypeId: typeId,
        shootingTypeName: data.name,
        isTrainingAuthority: data.isTrainingAuthority,
        maxScore: data.maxScore,
        totalTests: totalTestsForType,
        averageScore: avgScore,
        gradeDistribution,
      });
    }

    result.sort((a, b) => a.shootingTypeId - b.shootingTypeId);
    return result;
  }

  private computeByUnit(soldiers: SoldierWithShootingTests[]): UnitStats[] {
    const unitMap = new Map<
      number | string,
      { unitId: number | null; unitName: string; soldiers: SoldierWithShootingTests[] }
    >();

    for (const soldier of soldiers) {
      const unitId = soldier.unit?.id ?? null;
      const unitName = soldier.unit?.name ?? "—";
      const key = unitId !== null ? unitId : "__null__";

      if (!unitMap.has(key)) {
        unitMap.set(key, { unitId, unitName, soldiers: [] });
      }

      unitMap.get(key)!.soldiers.push(soldier);
    }

    const result: UnitStats[] = [];

    for (const [, unitStats] of unitMap) {
      result.push({
        unitId: unitStats.unitId,
        unitName: unitStats.unitName,
        totalSoldiers: unitStats.soldiers.length,
        testedSoldiers: this.countTestedSoldiers(unitStats.soldiers),
        totalTests: this.countTests(unitStats.soldiers),
        averageScore: this.computeAverageScore(unitStats.soldiers),
        gradeDistribution: this.computeGradeDistribution(unitStats.soldiers),
        byType: this.computeByType(unitStats.soldiers),
        subUnits: this.computeBySubUnit(unitStats.soldiers, unitStats.unitId),
      });
    }

    result.sort((a, b) => this.compareShootingStats(
      { averageScore: a.averageScore, totalTests: a.totalTests, name: a.unitName },
      { averageScore: b.averageScore, totalTests: b.totalTests, name: b.unitName },
    ));
    return result;
  }

  private computeBySubUnit(
    soldiers: SoldierWithShootingTests[],
    unitId: number | null,
  ): SubUnitStats[] {
    const subUnitMap = new Map<
      number | string,
      { subUnitId: number | null; subUnitName: string; soldiers: SoldierWithShootingTests[] }
    >();

    for (const soldier of soldiers) {
      const subUnitId = soldier.subUnit?.id ?? null;
      const subUnitName = soldier.subUnit?.name ?? "—";
      const key = subUnitId !== null ? subUnitId : "__null__";

      if (!subUnitMap.has(key)) {
        subUnitMap.set(key, { subUnitId, subUnitName, soldiers: [] });
      }

      subUnitMap.get(key)!.soldiers.push(soldier);
    }

    const result: SubUnitStats[] = [];

    for (const [, subUnitStats] of subUnitMap) {
      result.push({
        unitId,
        subUnitId: subUnitStats.subUnitId,
        subUnitName: subUnitStats.subUnitName,
        totalSoldiers: subUnitStats.soldiers.length,
        testedSoldiers: this.countTestedSoldiers(subUnitStats.soldiers),
        totalTests: this.countTests(subUnitStats.soldiers),
        averageScore: this.computeAverageScore(subUnitStats.soldiers),
        gradeDistribution: this.computeGradeDistribution(subUnitStats.soldiers),
        byType: this.computeByType(subUnitStats.soldiers),
      });
    }

    result.sort((a, b) => this.compareShootingStats(
      { averageScore: a.averageScore, totalTests: a.totalTests, name: a.subUnitName },
      { averageScore: b.averageScore, totalTests: b.totalTests, name: b.subUnitName },
    ));
    return result;
  }

  private countTests(soldiers: SoldierWithShootingTests[]): number {
    return soldiers.reduce((sum, soldier) => sum + soldier.shootingTests.length, 0);
  }

  private countTestedSoldiers(soldiers: SoldierWithShootingTests[]): number {
    return soldiers.filter((soldier) => soldier.shootingTests.length > 0).length;
  }

  private computeGradeDistribution(soldiers: SoldierWithShootingTests[]): GradeDistributionEntry[] {
    const gradeCounts = new Map<string, number>();
    const totalTests = this.countTests(soldiers);

    for (const soldier of soldiers) {
      for (const test of soldier.shootingTests) {
        const grade = this.calculateGrade(test.score, test.shootingType) ?? "—";
        gradeCounts.set(grade, (gradeCounts.get(grade) ?? 0) + 1);
      }
    }

    const result: GradeDistributionEntry[] = [];
    for (const [grade, count] of gradeCounts) {
      result.push({
        grade,
        count,
        percent: totalTests > 0 ? Math.round((count / totalTests) * 100) : 0,
      });
    }

    result.sort((a, b) => this.getGradeOrder(a.grade) - this.getGradeOrder(b.grade));
    return result;
  }

  private compareShootingStats(
    first: { averageScore: number | null; totalTests: number; name: string },
    second: { averageScore: number | null; totalTests: number; name: string },
  ): number {
    const firstAverage = first.averageScore ?? -1;
    const secondAverage = second.averageScore ?? -1;
    if (firstAverage !== secondAverage) return secondAverage - firstAverage;
    if (first.totalTests !== second.totalTests) return second.totalTests - first.totalTests;
    return first.name.localeCompare(second.name);
  }

  private getGradeOrder(grade: string): number {
    const order = ["ممتاز", "جيد جدًا", "جيد جداً", "جيد", "مقبول", "ضعيف", "—"];
    const index = order.indexOf(grade);
    return index === -1 ? 99 : index;
  }

  async getSoldierHistory(soldierId: number, currentUser?: AuthenticatedUser): Promise<SoldierHistoryResponse> {
    await this.assertUnitAccess(soldierId, currentUser);
    const soldier = await this.shootingTestsRepository.findSoldierByIdWithUnit(soldierId);
    if (!soldier) {
      throw new NotFoundException("Soldier not found");
    }

    const tests = await this.shootingTestsRepository.findAllTestsBySoldierId(soldierId);

    const typeMap = new Map<number, SoldierHistoryTestEntry[]>();

    for (const test of tests) {
      const grade = this.calculateGrade(test.score, test.shootingType);
      if (!typeMap.has(test.shootingTypeId)) {
        typeMap.set(test.shootingTypeId, []);
      }
      typeMap.get(test.shootingTypeId)!.push({
        id: test.id,
        score: test.score,
        grade,
        date: test.date,
        improvement: null,
        notes: test.notes,
        createdAt: test.createdAt,
        updatedAt: test.updatedAt,
      });
    }

    const shootingTypes: SoldierHistoryShootingTypeGroup[] = [];
    const sortedTypeIds = Array.from(typeMap.keys()).sort((a, b) => a - b);

    for (const typeId of sortedTypeIds) {
      const entries = typeMap.get(typeId)!;

      entries.sort((a, b) => a.date.getTime() - b.date.getTime() ||
        a.createdAt.getTime() - b.createdAt.getTime() ||
        a.id - b.id);

      for (let i = 1; i < entries.length; i++) {
        entries[i].improvement = entries[i].score - entries[i - 1].score;
      }

      entries.reverse();

      const firstTest = tests.find(t => t.shootingTypeId === typeId);
      const shootingType = firstTest?.shootingType;

      shootingTypes.push({
        shootingTypeId: typeId,
        shootingTypeName: shootingType?.name ?? "Unknown",
        isTrainingAuthority: shootingType?.isTrainingAuthority ?? false,
        maxScore: shootingType?.maxScore ?? 0,
        tests: entries,
      });
    }

    return { soldier, shootingTypes };
  }

  async update(id: number, dto: UpdateShootingTestDto, currentUser?: AuthenticatedUser): Promise<ShootingTestResponseDto> {
    const test = await this.getTestOrThrow(id);
    await this.assertUnitAccess(test.soldierId, currentUser);
    if (test.soldierId) {
      const soldier = await this.prisma.soldier.findUnique({
        where: { id: test.soldierId },
        select: { phaseId: true },
      });
      if (soldier?.phaseId) await this.phasesService.ensurePhaseActive(soldier.phaseId);
    }
    const updateData = await this.buildUpdateDataWithValidation(test, dto);

    const updated = await this.shootingTestsRepository.update({
      where: { id },
      data: updateData,
    });

    return this.toResponseDto(updated);
  }

  private async buildUpdateDataWithValidation(
    test: ShootingTestWithRelations,
    dto: UpdateShootingTestDto,
  ): Promise<Record<string, unknown>> {
    const updateData: Record<string, unknown> = {};

    if (dto.score !== undefined) {
      const shootingType = await this.shootingTestsRepository.findShootingTypeById(
        test.shootingTypeId,
      );
      if (shootingType && dto.score > shootingType.maxScore) {
        throw new BadRequestException("Score exceeds maximum for this shooting type");
      }
      updateData.score = dto.score;
    }
    if (dto.date) updateData.date = new Date(dto.date);
    if (dto.notes !== undefined) updateData.notes = dto.notes;

    return updateData;
  }
}
