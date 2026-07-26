import { ApiProperty } from "@nestjs/swagger";

export class BloodDonationSoldierSummaryDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  militaryNumber!: string;

  @ApiProperty({ nullable: true })
  unitId!: number | null;

  @ApiProperty({ nullable: true })
  unitName!: string | null;
}

export class BloodDonationRecordResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  date!: Date;

  @ApiProperty({ type: [Number] })
  soldierIds!: number[];

  @ApiProperty({ type: [BloodDonationSoldierSummaryDto] })
  soldiers!: BloodDonationSoldierSummaryDto[];

  @ApiProperty({ nullable: true })
  notes!: string | null;

  @ApiProperty()
  createdAt!: Date;
}
