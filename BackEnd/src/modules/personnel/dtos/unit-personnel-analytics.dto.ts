import { ApiProperty } from "@nestjs/swagger";

class NamedCountDto {
  @ApiProperty()
  name!: string;

  @ApiProperty()
  count!: number;
}

class UnitBarracksStatsDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  subUnitName!: string;

  @ApiProperty()
  capacity!: number;

  @ApiProperty()
  usableCapacity!: number;

  @ApiProperty()
  occupied!: number;

  @ApiProperty()
  available!: number;
}

export class UnitPersonnelAnalyticsResponseDto {
  @ApiProperty()
  totalSoldiers!: number;

  @ApiProperty()
  effectiveStrength!: number;

  @ApiProperty()
  absentCount!: number;

  @ApiProperty()
  housed!: number;

  @ApiProperty()
  unhoused!: number;

  @ApiProperty()
  totalBeds!: number;

  @ApiProperty()
  totalBrokenBeds!: number;

  @ApiProperty()
  totalBrokenLockers!: number;

  @ApiProperty()
  bathroomCount!: number;

  @ApiProperty()
  totalToilets!: number;

  @ApiProperty()
  brokenToilets!: number;

  @ApiProperty()
  totalUrinals!: number;

  @ApiProperty()
  brokenUrinals!: number;

  @ApiProperty()
  totalSinks!: number;

  @ApiProperty()
  brokenSinks!: number;

  @ApiProperty({ type: [NamedCountDto] })
  byAttendance!: NamedCountDto[];

  @ApiProperty({ type: [NamedCountDto] })
  byEconomic!: NamedCountDto[];

  @ApiProperty({ type: [NamedCountDto] })
  bySubUnit!: NamedCountDto[];

  @ApiProperty({ type: [UnitBarracksStatsDto] })
  barracks!: UnitBarracksStatsDto[];
}
