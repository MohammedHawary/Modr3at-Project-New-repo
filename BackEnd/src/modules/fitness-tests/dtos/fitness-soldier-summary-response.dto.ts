import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class FitnessSoldierSummaryUnitDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  name!: string;
}

export class FitnessSoldierSummaryItemDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  militaryNumber!: string;

  @ApiProperty()
  registryNumber!: string;

  @ApiProperty({ type: FitnessSoldierSummaryUnitDto, nullable: true })
  unit!: FitnessSoldierSummaryUnitDto | null;

  @ApiProperty()
  testsCount!: number;

  @ApiPropertyOptional({ nullable: true })
  latestTestId!: number | null;

  @ApiPropertyOptional({ nullable: true })
  latestTestDate!: Date | null;

  @ApiPropertyOptional({ nullable: true })
  latestTestDateAr!: string | null;

  @ApiPropertyOptional({ nullable: true })
  lastPushUps!: number | null;

  @ApiPropertyOptional({ nullable: true })
  lastSitUps!: number | null;

  @ApiPropertyOptional({ nullable: true })
  lastPullUps!: number | null;

  @ApiPropertyOptional({ nullable: true })
  lastModifiedPushUps!: number | null;

  @ApiPropertyOptional({ nullable: true })
  lastRunTimeSeconds!: number | null;

  @ApiPropertyOptional({ nullable: true })
  lastRunTimeFormatted!: string | null;

  @ApiPropertyOptional({ nullable: true })
  overallPercent!: number | null;

  @ApiPropertyOptional({ enum: ["أ", "ب", "ج"], nullable: true })
  level!: "أ" | "ب" | "ج" | null;
}

export class FitnessSoldierSummaryMetaDto {
  @ApiProperty()
  total!: number;

  @ApiProperty()
  page!: number;

  @ApiProperty()
  limit!: number;

  @ApiProperty()
  totalPages!: number;

  @ApiProperty()
  hasPreviousPage!: boolean;

  @ApiProperty()
  hasNextPage!: boolean;
}

export class FitnessLevelDistributionDto {
  @ApiProperty()
  levelA!: number;

  @ApiProperty()
  levelB!: number;

  @ApiProperty()
  levelC!: number;

  @ApiProperty()
  untested!: number;
}

export class FitnessSoldierSummaryStatsBySubUnitDto {
  @ApiProperty()
  unitId!: number;

  @ApiProperty()
  subUnitId!: number;

  @ApiProperty()
  subUnitName!: string;

  @ApiProperty()
  testsCount!: number;

  @ApiProperty()
  avgPushUps!: number;

  @ApiProperty()
  avgSitUps!: number;

  @ApiProperty()
  avgPullUps!: number;

  @ApiProperty()
  avgModifiedPushUps!: number;

  @ApiProperty()
  avgRunTimeSeconds!: number;

  @ApiProperty()
  avgOverallPercent!: number;

  @ApiProperty({ type: () => FitnessLevelDistributionDto })
  levels!: FitnessLevelDistributionDto;
}

export class FitnessSoldierSummaryStatsByUnitDto {
  @ApiProperty()
  unitId!: number;

  @ApiProperty()
  unitName!: string;

  @ApiProperty()
  testsCount!: number;

  @ApiProperty()
  avgPushUps!: number;

  @ApiProperty()
  avgSitUps!: number;

  @ApiProperty()
  avgPullUps!: number;

  @ApiProperty()
  avgModifiedPushUps!: number;

  @ApiProperty()
  avgRunTimeSeconds!: number;

  @ApiProperty()
  avgOverallPercent!: number;

  @ApiProperty({ type: () => FitnessLevelDistributionDto })
  levels!: FitnessLevelDistributionDto;

  @ApiProperty({ type: () => [FitnessSoldierSummaryStatsBySubUnitDto] })
  subUnits!: FitnessSoldierSummaryStatsBySubUnitDto[];
}

export class FitnessSoldierSummaryStatsDto {
  @ApiProperty()
  totalSoldiers!: number;

  @ApiProperty()
  testedSoldiers!: number;

  @ApiProperty()
  untestedSoldiers!: number;

  @ApiProperty()
  totalTests!: number;

  @ApiProperty()
  avgPushUps!: number;

  @ApiProperty()
  avgSitUps!: number;

  @ApiProperty()
  avgPullUps!: number;

  @ApiProperty()
  avgModifiedPushUps!: number;

  @ApiProperty()
  avgRunTimeSeconds!: number;

  @ApiProperty()
  avgOverallPercent!: number;

  @ApiProperty({ type: () => FitnessLevelDistributionDto })
  levels!: FitnessLevelDistributionDto;

  @ApiProperty({ type: () => [FitnessSoldierSummaryStatsByUnitDto] })
  byUnit!: FitnessSoldierSummaryStatsByUnitDto[];
}

export class FitnessSoldiersSummaryResponseDto {
  @ApiProperty({ type: [FitnessSoldierSummaryItemDto] })
  data!: FitnessSoldierSummaryItemDto[];

  @ApiProperty({ type: FitnessSoldierSummaryMetaDto })
  meta!: FitnessSoldierSummaryMetaDto;

  @ApiProperty({ type: FitnessSoldierSummaryStatsDto })
  stats!: FitnessSoldierSummaryStatsDto;
}
