import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class SoldierInfoWithUnitDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  militaryNumber!: string;

  @ApiProperty({ type: () => UnitInfoDto, nullable: true })
  unit!: UnitInfoDto | null;
}

export class UnitInfoDto {
  @ApiProperty()
  name!: string;
}

export class FitnessTestItemDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  date!: Date;

  @ApiProperty()
  pushUps!: number;

  @ApiPropertyOptional()
  pushUpsPercent!: number | null;

  @ApiProperty()
  sitUps!: number;

  @ApiPropertyOptional()
  sitUpsPercent!: number | null;

  @ApiProperty()
  pullUps!: number;

  @ApiPropertyOptional()
  pullUpsPercent!: number | null;

  @ApiProperty()
  modifiedPushUps!: number;

  @ApiPropertyOptional()
  modifiedPushUpsPercent!: number | null;

  @ApiProperty()
  runTimeSeconds!: number;

  @ApiPropertyOptional()
  runPercent!: number | null;

  @ApiPropertyOptional()
  overallPercent!: number | null;

  @ApiPropertyOptional()
  notes!: string | null;
}

export class FitnessTestGroupedResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty({ type: SoldierInfoWithUnitDto })
  soldier!: SoldierInfoWithUnitDto;

  @ApiProperty({ type: [FitnessTestItemDto] })
  tests!: FitnessTestItemDto[];
}
