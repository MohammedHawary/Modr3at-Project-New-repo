import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class SoldierInfoDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  militaryNumber!: string;
}

export class FitnessTestResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  soldierId!: number;

  @ApiProperty({ type: SoldierInfoDto, nullable: true })
  soldier!: SoldierInfoDto | null;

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

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}
