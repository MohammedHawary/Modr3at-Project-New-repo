import { ApiProperty } from "@nestjs/swagger";

export class MedicalStatisticsByClinicDto {
  @ApiProperty()
  "داخلية"!: number;

  @ApiProperty()
  "خارجية"!: number;

  @ApiProperty()
  "طوارئ"!: number;

  @ApiProperty()
  "لجنة عليا"!: number;
}

export class MedicalStatisticsResponseDto {
  @ApiProperty({ type: MedicalStatisticsByClinicDto })
  byClinic!: MedicalStatisticsByClinicDto;

  @ApiProperty()
  totalVisits!: number;

  @ApiProperty()
  totalDismissals!: number;

  @ApiProperty()
  pendingDismissals!: number;

  @ApiProperty()
  approvedDismissals!: number;

  @ApiProperty()
  rejectedDismissals!: number;

  @ApiProperty()
  otherResults!: number;

  @ApiProperty()
  todayVisits!: number;

  @ApiProperty()
  todayDismissals!: number;
}
