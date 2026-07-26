import { Injectable } from "@nestjs/common";
import { PrismaService } from "@/common/db/prisma.service.js";
import { BaseRepository } from "@/common/repositories/base.repository.js";
import type {
  FitnessSoldiersPhaseStats,
  FitnessSoldiersPhaseStatsBySubUnit,
  FitnessSoldiersPhaseStatsByUnit,
  FitnessSoldiersSummaryQuery,
  FitnessSoldierSummaryRow,
  FitnessTestWithRelations,
} from "./types/fitness-tests.types.js";
import { Prisma } from "@/generated/prisma/client.js";
import { PaginatedResult } from "@/common/utils/pagination.js";

@Injectable()
export class FitnessTestsRepository extends BaseRepository<FitnessTestWithRelations> {
  constructor(prisma: PrismaService) {
    super(prisma, "fitnessTest");
  }

  async findBySoldierId(soldierId: number): Promise<FitnessTestWithRelations[]> {
    return this.prisma.fitnessTest.findMany({
      where: { soldierId },
      orderBy: { date: "desc" },
    });
  }

  async findAllWithSoldierRelations(
    where?: Prisma.FitnessTestWhereInput,
    orderBy?: Prisma.FitnessTestOrderByWithRelationInput,
  ): Promise<FitnessTestWithRelations[]> {
    return this.prisma.fitnessTest.findMany({
      where,
      include: {
        soldier: {
          include: { unit: { select: { id: true, name: true } } },
        },
      },
      orderBy: orderBy ?? { date: "desc" },
    });
  }

  async findByIdWithSoldier(id: number): Promise<FitnessTestWithRelations | null> {
    return this.prisma.fitnessTest.findUnique({
      where: { id },
      include: {
        soldier: { select: { id: true, name: true, militaryNumber: true } },
      },
    });
  }

  async findSoldierById(soldierId: number): Promise<{ id: number } | null> {
    return this.prisma.soldier.findUnique({
      where: { id: soldierId },
      select: { id: true },
    });
  }

  async getSoldiersSummary(
    query: FitnessSoldiersSummaryQuery,
    scopedUnitId: number | null,
  ): Promise<PaginatedResult<FitnessSoldierSummaryRow>> {
    const filteredCountRows = await this.prisma.$queryRaw<Array<{ total: number }>>(
      this.buildSoldiersSummaryCountQuery(query, scopedUnitId),
    );
    const total = filteredCountRows[0]?.total ?? 0;

    const rows = await this.prisma.$queryRaw<FitnessSoldierSummaryRow[]>(
      this.buildSoldiersSummaryDataQuery(query, scopedUnitId),
    );

    const totalPages = Math.ceil(total / query.limit);

    return {
      data: rows,
      meta: {
        total,
        page: query.page,
        limit: query.limit,
        totalPages,
        hasPreviousPage: query.page > 1,
        hasNextPage: query.page < totalPages,
      },
    };
  }

  async getPhaseStats(
    phaseId: number,
    scopedUnitId: number | null,
  ): Promise<FitnessSoldiersPhaseStats> {
    const [rows, unitRows, subUnitRows] = await Promise.all([
      this.prisma.$queryRaw<Omit<FitnessSoldiersPhaseStats, "byUnit">[]>(
        this.buildPhaseStatsQuery(phaseId, scopedUnitId),
      ),
      this.prisma.$queryRaw<FitnessSoldiersPhaseStatsByUnit[]>(
        this.buildPhaseStatsByUnitQuery(phaseId, scopedUnitId),
      ),
      this.prisma.$queryRaw<FitnessSoldiersPhaseStatsBySubUnit[]>(
        this.buildPhaseStatsBySubUnitQuery(phaseId, scopedUnitId),
      ),
    ]);

    const subUnitsByUnit = new Map<number, FitnessSoldiersPhaseStatsBySubUnit[]>();
    for (const subUnit of subUnitRows) {
      const unitSubUnits = subUnitsByUnit.get(subUnit.unitId) ?? [];
      unitSubUnits.push(subUnit);
      subUnitsByUnit.set(subUnit.unitId, unitSubUnits);
    }

    const byUnit = unitRows.map((unit) => ({
      ...unit,
      subUnits: subUnitsByUnit.get(unit.unitId) ?? [],
    }));

    return {
      ...(rows[0] ?? {
        totalSoldiers: 0,
        testedSoldiers: 0,
        totalTests: 0,
        avgPushUps: null,
        avgSitUps: null,
        avgPullUps: null,
        avgModifiedPushUps: null,
        avgRunTimeSeconds: null,
        avgOverallPercent: null,
        levels: { levelA: 0, levelB: 0, levelC: 0, untested: 0 },
      }),
      byUnit,
    };
  }

  async getSoldiersSummaryStats(
    query: FitnessSoldiersSummaryQuery,
    scopedUnitId: number | null,
  ): Promise<FitnessSoldiersPhaseStats> {
    const rows = await this.prisma.$queryRaw<Omit<FitnessSoldiersPhaseStats, "byUnit">[]>(
      this.buildSoldiersSummaryStatsQuery(query, scopedUnitId),
    );

    return {
      ...(rows[0] ?? {
        totalSoldiers: 0,
        testedSoldiers: 0,
        totalTests: 0,
        avgPushUps: null,
        avgSitUps: null,
        avgPullUps: null,
        avgModifiedPushUps: null,
        avgRunTimeSeconds: null,
        avgOverallPercent: null,
        levels: { levelA: 0, levelB: 0, levelC: 0, untested: 0 },
      }),
      byUnit: [],
    };
  }

  private buildEffectiveOverallPercentExpression(): Prisma.Sql {
    return Prisma.sql`CASE
      WHEN ft.run_time_seconds > 0 THEN ft.overall_percent
      ELSE ROUND((
        COALESCE(ft.push_ups_percent, 0) +
        COALESCE(ft.sit_ups_percent, 0) +
        COALESCE(ft.pull_ups_percent, 0) +
        COALESCE(ft.modified_push_ups_percent, 0)
      ) / 4.0)
    END`;
  }

  private buildSoldiersSummaryDataQuery(
    query: FitnessSoldiersSummaryQuery,
    scopedUnitId: number | null,
  ): Prisma.Sql {
    const offset = (query.page - 1) * query.limit;

    return Prisma.sql`
      WITH scoped_soldiers AS (
        SELECT
          s.id,
          s.name,
          s.military_number AS "militaryNumber",
          s.registry_number AS "registryNumber",
          s.unit_id AS "unitId",
          u.name AS "unitName"
        FROM soldiers s
        LEFT JOIN units u ON u.id = s.unit_id
        WHERE ${this.buildBaseSoldierConditions(query, scopedUnitId, true)}
      ),
      test_counts AS (
        SELECT
          ft.soldier_id AS "soldierId",
          COUNT(*)::int AS "testsCount"
        FROM fitness_tests ft
        INNER JOIN scoped_soldiers ss ON ss.id = ft.soldier_id
        GROUP BY ft.soldier_id
      ),
      current_round AS (
        SELECT GREATEST(COALESCE(MAX("testsCount"), 0), 1)::int AS "testRound"
        FROM test_counts
      ),
      latest_tests AS (
        SELECT
          ranked.id,
          ranked."soldierId",
          ranked.date,
          ranked."lastPushUps",
          ranked."lastSitUps",
          ranked."lastPullUps",
          ranked."lastModifiedPushUps",
          ranked."lastRunTimeSeconds",
          ranked."overallPercent"
        FROM (
          SELECT
            ft.id,
            ft.soldier_id AS "soldierId",
            ft.date,
            ft.push_ups AS "lastPushUps",
            ft.sit_ups AS "lastSitUps",
            ft.pull_ups AS "lastPullUps",
            ft.modified_push_ups AS "lastModifiedPushUps",
            ft.run_time_seconds AS "lastRunTimeSeconds",
            ${this.buildEffectiveOverallPercentExpression()} AS "overallPercent",
            ROW_NUMBER() OVER (
              PARTITION BY ft.soldier_id
              ORDER BY ft.date ASC, ft.created_at ASC, ft.id ASC
            ) AS rn
          FROM fitness_tests ft
          INNER JOIN scoped_soldiers ss ON ss.id = ft.soldier_id
        ) ranked
        CROSS JOIN current_round cr
        WHERE ranked.rn = cr."testRound"
      ),
      filtered_soldiers AS (
        SELECT
          ss.id,
          ss.name,
          ss."militaryNumber",
          ss."registryNumber",
          ss."unitId",
          ss."unitName",
          COALESCE(tc."testsCount", 0) AS "testsCount",
          lt.id AS "latestTestId",
          lt.date AS "latestTestDate",
          lt."lastPushUps",
          lt."lastSitUps",
          lt."lastPullUps",
          lt."lastModifiedPushUps",
          lt."lastRunTimeSeconds",
          lt."overallPercent"
        FROM scoped_soldiers ss
        LEFT JOIN test_counts tc ON tc."soldierId" = ss.id
        LEFT JOIN latest_tests lt ON lt."soldierId" = ss.id
        WHERE ${this.buildDerivedConditions(query)}
      )
      SELECT
        fs.id,
        fs.name,
        fs."militaryNumber",
        fs."registryNumber",
        fs."unitId",
        fs."unitName",
        fs."testsCount",
        fs."latestTestId",
        fs."latestTestDate",
        fs."lastPushUps",
        fs."lastSitUps",
        fs."lastPullUps",
        fs."lastModifiedPushUps",
        fs."lastRunTimeSeconds",
        fs."overallPercent"
      FROM filtered_soldiers fs
      ORDER BY fs.name ASC, fs.id ASC
      OFFSET ${offset}
      LIMIT ${query.limit}
    `;
  }

  private buildSoldiersSummaryCountQuery(
    query: FitnessSoldiersSummaryQuery,
    scopedUnitId: number | null,
  ): Prisma.Sql {
    return Prisma.sql`
      WITH scoped_soldiers AS (
        SELECT
          s.id,
          s.name,
          s.military_number AS "militaryNumber",
          s.registry_number AS "registryNumber"
        FROM soldiers s
        WHERE ${this.buildBaseSoldierConditions(query, scopedUnitId, true)}
      ),
      test_counts AS (
        SELECT
          ft.soldier_id AS "soldierId",
          COUNT(*)::int AS "testsCount"
        FROM fitness_tests ft
        INNER JOIN scoped_soldiers ss ON ss.id = ft.soldier_id
        GROUP BY ft.soldier_id
      ),
      current_round AS (
        SELECT GREATEST(COALESCE(MAX("testsCount"), 0), 1)::int AS "testRound"
        FROM test_counts
      ),
      latest_tests AS (
        SELECT
          ranked."soldierId",
          ranked."overallPercent"
        FROM (
          SELECT
            ft.soldier_id AS "soldierId",
            ${this.buildEffectiveOverallPercentExpression()} AS "overallPercent",
            ROW_NUMBER() OVER (
              PARTITION BY ft.soldier_id
              ORDER BY ft.date ASC, ft.created_at ASC, ft.id ASC
            ) AS rn
          FROM fitness_tests ft
          INNER JOIN scoped_soldiers ss ON ss.id = ft.soldier_id
        ) ranked
        CROSS JOIN current_round cr
        WHERE ranked.rn = cr."testRound"
      )
      SELECT COUNT(*)::int AS total
      FROM scoped_soldiers ss
      LEFT JOIN latest_tests lt ON lt."soldierId" = ss.id
      WHERE ${this.buildDerivedConditions(query)}
    `;
  }

  private buildPhaseStatsQuery(phaseId: number, scopedUnitId: number | null): Prisma.Sql {
    return Prisma.sql`
      WITH scoped_soldiers AS (
        SELECT s.id
        FROM soldiers s
        WHERE ${this.buildBaseSoldierConditions({ phaseId }, scopedUnitId, false)}
      ),
      test_counts AS (
        SELECT
          ft.soldier_id AS "soldierId",
          COUNT(*)::int AS "testsCount"
        FROM fitness_tests ft
        INNER JOIN scoped_soldiers ss ON ss.id = ft.soldier_id
        GROUP BY ft.soldier_id
      ),
      current_round AS (
        SELECT GREATEST(COALESCE(MAX("testsCount"), 0), 1)::int AS "testRound"
        FROM test_counts
      ),
      latest_tests AS (
        SELECT
          ranked."soldierId",
          ranked."pushUps",
          ranked."sitUps",
          ranked."pullUps",
          ranked."modifiedPushUps",
          ranked."runTimeSeconds",
          ranked."overallPercent"
        FROM (
          SELECT
            ft.soldier_id AS "soldierId",
            ft.push_ups AS "pushUps",
            ft.sit_ups AS "sitUps",
            ft.pull_ups AS "pullUps",
            ft.modified_push_ups AS "modifiedPushUps",
            ft.run_time_seconds AS "runTimeSeconds",
            ${this.buildEffectiveOverallPercentExpression()} AS "overallPercent",
            ROW_NUMBER() OVER (
              PARTITION BY ft.soldier_id
              ORDER BY ft.date ASC, ft.created_at ASC, ft.id ASC
            ) AS rn
          FROM fitness_tests ft
          INNER JOIN scoped_soldiers ss ON ss.id = ft.soldier_id
        ) ranked
        CROSS JOIN current_round cr
        WHERE ranked.rn = cr."testRound"
      )
      SELECT
        (SELECT COUNT(*)::int FROM scoped_soldiers) AS "totalSoldiers",
        (
          SELECT COUNT(*)::int
          FROM latest_tests lt
        ) AS "testedSoldiers",
        (
          SELECT COUNT(*)::int
          FROM latest_tests lt
        ) AS "totalTests",
        (
          SELECT AVG(lt."pushUps")::float8
          FROM latest_tests lt
        ) AS "avgPushUps",
        (
          SELECT AVG(lt."sitUps")::float8
          FROM latest_tests lt
        ) AS "avgSitUps",
        (
          SELECT AVG(lt."pullUps")::float8
          FROM latest_tests lt
        ) AS "avgPullUps",
        (
          SELECT AVG(lt."modifiedPushUps")::float8
          FROM latest_tests lt
        ) AS "avgModifiedPushUps",
        (
          SELECT AVG(NULLIF(lt."runTimeSeconds", 0))::float8
          FROM latest_tests lt
        ) AS "avgRunTimeSeconds",
        (
          SELECT AVG(lt."overallPercent")::float8
          FROM latest_tests lt
        ) AS "avgOverallPercent",
        jsonb_build_object(
          'levelA', (SELECT COUNT(*)::int FROM latest_tests lt WHERE lt."overallPercent" >= 70),
          'levelB', (SELECT COUNT(*)::int FROM latest_tests lt WHERE lt."overallPercent" >= 50 AND lt."overallPercent" < 70),
          'levelC', (SELECT COUNT(*)::int FROM latest_tests lt WHERE lt."overallPercent" < 50),
          'untested', (
            SELECT COUNT(*)::int
            FROM scoped_soldiers ss
            LEFT JOIN latest_tests lt ON lt."soldierId" = ss.id
            WHERE lt."soldierId" IS NULL
          )
        ) AS levels
    `;
  }

  private buildSoldiersSummaryStatsQuery(
    query: FitnessSoldiersSummaryQuery,
    scopedUnitId: number | null,
  ): Prisma.Sql {
    return Prisma.sql`
      WITH scoped_soldiers AS (
        SELECT
          s.id,
          s.name,
          s.military_number AS "militaryNumber",
          s.registry_number AS "registryNumber"
        FROM soldiers s
        WHERE ${this.buildBaseSoldierConditions(query, scopedUnitId, true)}
      ),
      test_counts AS (
        SELECT
          ft.soldier_id AS "soldierId",
          COUNT(*)::int AS "testsCount"
        FROM fitness_tests ft
        INNER JOIN scoped_soldiers ss ON ss.id = ft.soldier_id
        GROUP BY ft.soldier_id
      ),
      current_round AS (
        SELECT GREATEST(COALESCE(MAX("testsCount"), 0), 1)::int AS "testRound"
        FROM test_counts
      ),
      latest_tests AS (
        SELECT
          ranked."soldierId",
          ranked."pushUps",
          ranked."sitUps",
          ranked."pullUps",
          ranked."modifiedPushUps",
          ranked."runTimeSeconds",
          ranked."overallPercent"
        FROM (
          SELECT
            ft.soldier_id AS "soldierId",
            ft.push_ups AS "pushUps",
            ft.sit_ups AS "sitUps",
            ft.pull_ups AS "pullUps",
            ft.modified_push_ups AS "modifiedPushUps",
            ft.run_time_seconds AS "runTimeSeconds",
            ${this.buildEffectiveOverallPercentExpression()} AS "overallPercent",
            ROW_NUMBER() OVER (
              PARTITION BY ft.soldier_id
              ORDER BY ft.date ASC, ft.created_at ASC, ft.id ASC
            ) AS rn
          FROM fitness_tests ft
          INNER JOIN scoped_soldiers ss ON ss.id = ft.soldier_id
        ) ranked
        CROSS JOIN current_round cr
        WHERE ranked.rn = cr."testRound"
      ),
      filtered_soldiers AS (
        SELECT
          ss.id,
          COALESCE(tc."testsCount", 0) AS "testsCount",
          lt."soldierId" AS "roundTestSoldierId",
          lt."pushUps",
          lt."sitUps",
          lt."pullUps",
          lt."modifiedPushUps",
          lt."runTimeSeconds",
          lt."overallPercent"
        FROM scoped_soldiers ss
        LEFT JOIN test_counts tc ON tc."soldierId" = ss.id
        LEFT JOIN latest_tests lt ON lt."soldierId" = ss.id
        WHERE ${this.buildDerivedConditions(query)}
      )
      SELECT
        (SELECT COUNT(*)::int FROM filtered_soldiers) AS "totalSoldiers",
        (SELECT COUNT(*)::int FROM filtered_soldiers fs WHERE fs."roundTestSoldierId" IS NOT NULL) AS "testedSoldiers",
        (
          SELECT COUNT(*)::int
          FROM filtered_soldiers fs
          WHERE fs."roundTestSoldierId" IS NOT NULL
        ) AS "totalTests",
        (
          SELECT AVG(fs."pushUps")::float8
          FROM filtered_soldiers fs
        ) AS "avgPushUps",
        (
          SELECT AVG(fs."sitUps")::float8
          FROM filtered_soldiers fs
        ) AS "avgSitUps",
        (
          SELECT AVG(fs."pullUps")::float8
          FROM filtered_soldiers fs
        ) AS "avgPullUps",
        (
          SELECT AVG(fs."modifiedPushUps")::float8
          FROM filtered_soldiers fs
        ) AS "avgModifiedPushUps",
        (
          SELECT AVG(NULLIF(fs."runTimeSeconds", 0))::float8
          FROM filtered_soldiers fs
        ) AS "avgRunTimeSeconds",
        (
          SELECT AVG(fs."overallPercent")::float8
          FROM filtered_soldiers fs
        ) AS "avgOverallPercent",
        jsonb_build_object(
          'levelA', (SELECT COUNT(*)::int FROM filtered_soldiers fs WHERE fs."overallPercent" >= 70),
          'levelB', (SELECT COUNT(*)::int FROM filtered_soldiers fs WHERE fs."overallPercent" >= 50 AND fs."overallPercent" < 70),
          'levelC', (SELECT COUNT(*)::int FROM filtered_soldiers fs WHERE fs."overallPercent" < 50),
          'untested', (SELECT COUNT(*)::int FROM filtered_soldiers fs WHERE fs."roundTestSoldierId" IS NULL)
        ) AS levels
    `;
  }

  private buildPhaseStatsByUnitQuery(
    phaseId: number,
    scopedUnitId: number | null,
  ): Prisma.Sql {
    return Prisma.sql`
      WITH scoped_soldiers AS (
        SELECT
          s.id,
          s.unit_id AS "unitId",
          u.name AS "unitName"
        FROM soldiers s
        LEFT JOIN units u ON u.id = s.unit_id
        WHERE ${this.buildBaseSoldierConditions({ phaseId }, scopedUnitId, false)}
      ),
      units_with_soldiers AS (
        SELECT DISTINCT ss."unitId", ss."unitName"
        FROM scoped_soldiers ss
        WHERE ss."unitId" IS NOT NULL AND ss."unitName" IS NOT NULL
      ),
      test_counts AS (
        SELECT
          ft.soldier_id AS "soldierId",
          COUNT(*)::int AS "testsCount"
        FROM fitness_tests ft
        INNER JOIN scoped_soldiers ss ON ss.id = ft.soldier_id
        GROUP BY ft.soldier_id
      ),
      current_round AS (
        SELECT GREATEST(COALESCE(MAX("testsCount"), 0), 1)::int AS "testRound"
        FROM test_counts
      ),
      latest_tests AS (
        SELECT
          ranked."soldierId",
          ranked."unitId",
          ranked."pushUps",
          ranked."sitUps",
          ranked."pullUps",
          ranked."modifiedPushUps",
          ranked."runTimeSeconds",
          ranked."overallPercent"
        FROM (
          SELECT
            ft.soldier_id AS "soldierId",
            ss."unitId" AS "unitId",
            ft.push_ups AS "pushUps",
            ft.sit_ups AS "sitUps",
            ft.pull_ups AS "pullUps",
            ft.modified_push_ups AS "modifiedPushUps",
            ft.run_time_seconds AS "runTimeSeconds",
            ${this.buildEffectiveOverallPercentExpression()} AS "overallPercent",
            ROW_NUMBER() OVER (
              PARTITION BY ft.soldier_id
              ORDER BY ft.date ASC, ft.created_at ASC, ft.id ASC
            ) AS rn
          FROM fitness_tests ft
          INNER JOIN scoped_soldiers ss ON ss.id = ft.soldier_id
        ) ranked
        CROSS JOIN current_round cr
        WHERE ranked.rn = cr."testRound"
      ),
      test_stats AS (
        SELECT
          lt."unitId" AS "unitId",
          COUNT(*)::int AS "testsCount",
          AVG(lt."pushUps")::float8 AS "avgPushUps",
          AVG(lt."sitUps")::float8 AS "avgSitUps",
          AVG(lt."pullUps")::float8 AS "avgPullUps",
          AVG(lt."modifiedPushUps")::float8 AS "avgModifiedPushUps",
          AVG(NULLIF(lt."runTimeSeconds", 0))::float8 AS "avgRunTimeSeconds",
          AVG(lt."overallPercent")::float8 AS "avgOverallPercent"
        FROM latest_tests lt
        WHERE lt."unitId" IS NOT NULL
        GROUP BY lt."unitId"
      ),
      level_stats AS (
        SELECT
          ss."unitId" AS "unitId",
          COUNT(*) FILTER (WHERE lt."overallPercent" >= 70)::int AS "levelA",
          COUNT(*) FILTER (WHERE lt."overallPercent" >= 50 AND lt."overallPercent" < 70)::int AS "levelB",
          COUNT(*) FILTER (WHERE lt."overallPercent" < 50)::int AS "levelC",
          COUNT(*) FILTER (WHERE lt."soldierId" IS NULL)::int AS "untested"
        FROM scoped_soldiers ss
        LEFT JOIN latest_tests lt ON lt."soldierId" = ss.id
        WHERE ss."unitId" IS NOT NULL AND ss."unitName" IS NOT NULL
        GROUP BY ss."unitId"
      )
      SELECT
        uws."unitId" AS "unitId",
        uws."unitName" AS "unitName",
        COALESCE(ts."testsCount", 0)::int AS "testsCount",
        ts."avgPushUps" AS "avgPushUps",
        ts."avgSitUps" AS "avgSitUps",
        ts."avgPullUps" AS "avgPullUps",
        ts."avgModifiedPushUps" AS "avgModifiedPushUps",
        ts."avgRunTimeSeconds" AS "avgRunTimeSeconds",
        ts."avgOverallPercent" AS "avgOverallPercent",
        jsonb_build_object(
          'levelA', COALESCE(ls."levelA", 0),
          'levelB', COALESCE(ls."levelB", 0),
          'levelC', COALESCE(ls."levelC", 0),
          'untested', COALESCE(ls."untested", 0)
        ) AS levels
      FROM units_with_soldiers uws
      LEFT JOIN test_stats ts ON ts."unitId" = uws."unitId"
      LEFT JOIN level_stats ls ON ls."unitId" = uws."unitId"
      ORDER BY COALESCE(ts."avgOverallPercent", -1) DESC, COALESCE(ls."levelA", 0) DESC, COALESCE(ls."levelB", 0) DESC, COALESCE(ls."levelC", 0) ASC, COALESCE(ls."untested", 0) ASC, uws."unitName" ASC, uws."unitId" ASC
    `;
  }

  private buildPhaseStatsBySubUnitQuery(
    phaseId: number,
    scopedUnitId: number | null,
  ): Prisma.Sql {
    return Prisma.sql`
      WITH scoped_soldiers AS (
        SELECT
          s.id,
          s.unit_id AS "unitId",
          s.sub_unit_id AS "subUnitId",
          su.name AS "subUnitName"
        FROM soldiers s
        LEFT JOIN sub_units su ON su.id = s.sub_unit_id
        WHERE ${this.buildBaseSoldierConditions({ phaseId }, scopedUnitId, false)}
      ),
      sub_units_with_soldiers AS (
        SELECT DISTINCT ss."unitId", ss."subUnitId", ss."subUnitName"
        FROM scoped_soldiers ss
        WHERE ss."unitId" IS NOT NULL AND ss."subUnitId" IS NOT NULL AND ss."subUnitName" IS NOT NULL
      ),
      test_counts AS (
        SELECT
          ft.soldier_id AS "soldierId",
          COUNT(*)::int AS "testsCount"
        FROM fitness_tests ft
        INNER JOIN scoped_soldiers ss ON ss.id = ft.soldier_id
        GROUP BY ft.soldier_id
      ),
      current_round AS (
        SELECT GREATEST(COALESCE(MAX("testsCount"), 0), 1)::int AS "testRound"
        FROM test_counts
      ),
      latest_tests AS (
        SELECT
          ranked."soldierId",
          ranked."unitId",
          ranked."subUnitId",
          ranked."pushUps",
          ranked."sitUps",
          ranked."pullUps",
          ranked."modifiedPushUps",
          ranked."runTimeSeconds",
          ranked."overallPercent"
        FROM (
          SELECT
            ft.soldier_id AS "soldierId",
            ss."unitId" AS "unitId",
            ss."subUnitId" AS "subUnitId",
            ft.push_ups AS "pushUps",
            ft.sit_ups AS "sitUps",
            ft.pull_ups AS "pullUps",
            ft.modified_push_ups AS "modifiedPushUps",
            ft.run_time_seconds AS "runTimeSeconds",
            ${this.buildEffectiveOverallPercentExpression()} AS "overallPercent",
            ROW_NUMBER() OVER (
              PARTITION BY ft.soldier_id
              ORDER BY ft.date ASC, ft.created_at ASC, ft.id ASC
            ) AS rn
          FROM fitness_tests ft
          INNER JOIN scoped_soldiers ss ON ss.id = ft.soldier_id
        ) ranked
        CROSS JOIN current_round cr
        WHERE ranked.rn = cr."testRound"
      ),
      test_stats AS (
        SELECT
          lt."unitId" AS "unitId",
          lt."subUnitId" AS "subUnitId",
          COUNT(*)::int AS "testsCount",
          AVG(lt."pushUps")::float8 AS "avgPushUps",
          AVG(lt."sitUps")::float8 AS "avgSitUps",
          AVG(lt."pullUps")::float8 AS "avgPullUps",
          AVG(lt."modifiedPushUps")::float8 AS "avgModifiedPushUps",
          AVG(NULLIF(lt."runTimeSeconds", 0))::float8 AS "avgRunTimeSeconds",
          AVG(lt."overallPercent")::float8 AS "avgOverallPercent"
        FROM latest_tests lt
        WHERE lt."unitId" IS NOT NULL AND lt."subUnitId" IS NOT NULL
        GROUP BY lt."unitId", lt."subUnitId"
      ),
      level_stats AS (
        SELECT
          ss."unitId" AS "unitId",
          ss."subUnitId" AS "subUnitId",
          COUNT(*) FILTER (WHERE lt."overallPercent" >= 70)::int AS "levelA",
          COUNT(*) FILTER (WHERE lt."overallPercent" >= 50 AND lt."overallPercent" < 70)::int AS "levelB",
          COUNT(*) FILTER (WHERE lt."overallPercent" < 50)::int AS "levelC",
          COUNT(*) FILTER (WHERE lt."soldierId" IS NULL)::int AS "untested"
        FROM scoped_soldiers ss
        LEFT JOIN latest_tests lt ON lt."soldierId" = ss.id
        WHERE ss."unitId" IS NOT NULL AND ss."subUnitId" IS NOT NULL AND ss."subUnitName" IS NOT NULL
        GROUP BY ss."unitId", ss."subUnitId"
      )
      SELECT
        suws."unitId" AS "unitId",
        suws."subUnitId" AS "subUnitId",
        suws."subUnitName" AS "subUnitName",
        COALESCE(ts."testsCount", 0)::int AS "testsCount",
        ts."avgPushUps" AS "avgPushUps",
        ts."avgSitUps" AS "avgSitUps",
        ts."avgPullUps" AS "avgPullUps",
        ts."avgModifiedPushUps" AS "avgModifiedPushUps",
        ts."avgRunTimeSeconds" AS "avgRunTimeSeconds",
        ts."avgOverallPercent" AS "avgOverallPercent",
        jsonb_build_object(
          'levelA', COALESCE(ls."levelA", 0),
          'levelB', COALESCE(ls."levelB", 0),
          'levelC', COALESCE(ls."levelC", 0),
          'untested', COALESCE(ls."untested", 0)
        ) AS levels
      FROM sub_units_with_soldiers suws
      LEFT JOIN test_stats ts ON ts."unitId" = suws."unitId" AND ts."subUnitId" = suws."subUnitId"
      LEFT JOIN level_stats ls ON ls."unitId" = suws."unitId" AND ls."subUnitId" = suws."subUnitId"
      ORDER BY suws."unitId" ASC, COALESCE(ts."avgOverallPercent", -1) DESC, COALESCE(ls."levelA", 0) DESC, COALESCE(ls."levelB", 0) DESC, COALESCE(ls."levelC", 0) ASC, COALESCE(ls."untested", 0) ASC, suws."subUnitName" ASC, suws."subUnitId" ASC
    `;
  }

  private buildBaseSoldierConditions(
    query: Pick<FitnessSoldiersSummaryQuery, "phaseId" | "search" | "unitId">,
    scopedUnitId: number | null,
    includeSearch: boolean,
  ): Prisma.Sql {
    const conditions: Prisma.Sql[] = [Prisma.sql`s.phase_id = ${query.phaseId}`];

    if (scopedUnitId !== null) {
      conditions.push(Prisma.sql`s.unit_id = ${scopedUnitId}`);
    }

    if (query.unitId !== undefined) {
      conditions.push(Prisma.sql`s.unit_id = ${query.unitId}`);
    }

    if (includeSearch && query.search?.trim()) {
      const searchTerm = `%${query.search.trim()}%`;
      conditions.push(Prisma.sql`(
        s.name ILIKE ${searchTerm}
        OR s.military_number ILIKE ${searchTerm}
        OR s.registry_number ILIKE ${searchTerm}
      )`);
    }

    return this.joinConditions(conditions);
  }

  private buildDerivedConditions(
    query: Pick<FitnessSoldiersSummaryQuery, "level" | "testedStatus" | "minPercent" | "maxPercent">,
  ): Prisma.Sql {
    const conditions: Prisma.Sql[] = [Prisma.sql`1 = 1`];

    if (query.testedStatus === "tested") {
      conditions.push(Prisma.sql`lt."soldierId" IS NOT NULL`);
    }

    if (query.testedStatus === "untested") {
      conditions.push(Prisma.sql`lt."soldierId" IS NULL`);
    }

    if (query.minPercent !== undefined) {
      conditions.push(Prisma.sql`lt."overallPercent" >= ${query.minPercent}`);
    }

    if (query.maxPercent !== undefined) {
      conditions.push(Prisma.sql`lt."overallPercent" <= ${query.maxPercent}`);
    }

    if (query.level === "أ") {
      conditions.push(Prisma.sql`lt."overallPercent" >= 70`);
    }

    if (query.level === "ب") {
      conditions.push(Prisma.sql`lt."overallPercent" >= 50 AND lt."overallPercent" < 70`);
    }

    if (query.level === "ج") {
      conditions.push(Prisma.sql`lt."overallPercent" < 50`);
    }

    return this.joinConditions(conditions);
  }

  private joinConditions(conditions: Prisma.Sql[]): Prisma.Sql {
    if (conditions.length === 0) {
      return Prisma.sql`1 = 1`;
    }

    return Prisma.join(conditions, " AND ");
  }
}
