import { ApiProperty } from "@nestjs/swagger";

class PhaseInfoDto {
  @ApiProperty()
  expectedCount: number;

  @ApiProperty()
  arrivedCount: number;

  @ApiProperty()
  notArrivedCount: number;

  @ApiProperty()
  percentageOfArrived: number;
}

class CardsInfoDto {
  @ApiProperty()
  totalArrivedCount: number;

  @ApiProperty()
  unitsOccupiedCount: number;

  @ApiProperty()
  governmentsOccupiedCount: number;

  @ApiProperty()
  arrivedThisDayCount: number;
}

class AttendanceSubItemDto {
  @ApiProperty()
  name: string;

  @ApiProperty()
  count: number;
}

class AttendanceItemDto {
  @ApiProperty()
  name: string;

  @ApiProperty()
  count: number;

  @ApiProperty()
  affectsStrength: boolean;

  @ApiProperty({ type: [AttendanceSubItemDto] })
  subAttendance: AttendanceSubItemDto[];
}

class AttendanceCardsDto {
  @ApiProperty()
  actualPowerCount: number;

  @ApiProperty()
  outsidePowerCount: number;

  @ApiProperty()
  attendanceRate: number;
}

class ReligionDto {
  @ApiProperty()
  muslimsCount: number;

  @ApiProperty()
  christianCount: number;
}

class MaritalStatusDto {
  @ApiProperty()
  marriedCount: number;

  @ApiProperty()
  singleCount: number;
}

export class PersonnelResponseDto {
  @ApiProperty({ type: PhaseInfoDto })
  phase: PhaseInfoDto;

  @ApiProperty({ type: CardsInfoDto })
  cards: CardsInfoDto;

  @ApiProperty({ type: "object", additionalProperties: { type: "number" } })
  distributionByUnitCount: Record<string, number>;

  @ApiProperty({ type: "object", additionalProperties: { type: "number" } })
  distributionByGovernorate: Record<string, number>;

  @ApiProperty({ type: "object", additionalProperties: { type: "number" } })
  distributionByWeapon: Record<string, number>;

  @ApiProperty({ type: ReligionDto })
  religion: ReligionDto;

  @ApiProperty({ type: MaritalStatusDto })
  maritalStatus: MaritalStatusDto;

  @ApiProperty({ type: [AttendanceItemDto] })
  attendance: AttendanceItemDto[];

  @ApiProperty({ type: AttendanceCardsDto })
  attendanceCards: AttendanceCardsDto;
}
