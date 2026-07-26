import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class GradeDistributionEntryDto {
  @ApiProperty()
  grade!: string;

  @ApiProperty()
  count!: number;

  @ApiProperty()
  percent!: number;
}

export class ShootingTypeStatsDto {
  @ApiProperty()
  shootingTypeId!: number;

  @ApiProperty()
  shootingTypeName!: string;

  @ApiProperty()
  isTrainingAuthority!: boolean;

  @ApiProperty()
  maxScore!: number;

  @ApiProperty()
  totalTests!: number;

  @ApiProperty({ nullable: true })
  averageScore!: number | null;

  @ApiProperty({ type: [GradeDistributionEntryDto] })
  gradeDistribution!: GradeDistributionEntryDto[];
}

export class UnitStatsDto {
  @ApiProperty({ nullable: true })
  unitId!: number | null;

  @ApiProperty()
  unitName!: string;

  @ApiProperty()
  totalTests!: number;

  @ApiProperty({ nullable: true })
  averageScore!: number | null;
}

export class SoldierShootingInfoDto {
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

export class ShootingTypeInfoDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  name!: string;
}

export class ShootingTestResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  soldierId!: number;

  @ApiProperty({ type: () => SoldierShootingInfoDto, nullable: true })
  soldier!: SoldierShootingInfoDto | null;

  @ApiProperty()
  shootingTypeId!: number;

  @ApiProperty({ type: () => ShootingTypeInfoDto, nullable: true })
  shootingType!: ShootingTypeInfoDto | null;

  @ApiProperty()
  score!: number;

  @ApiProperty()
  date!: Date;

  @ApiPropertyOptional()
  grade!: string | null;

  @ApiPropertyOptional()
  notes!: string | null;

  @ApiProperty()
  createdAt!: Date;
}
