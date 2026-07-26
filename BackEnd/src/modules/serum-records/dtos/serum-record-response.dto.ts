import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class SerumRecordSoldierSummaryDto {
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

export class SerumRecordResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  serumType!: string;

  @ApiProperty()
  date!: Date;

  @ApiProperty()
  soldierIds!: number[];

  @ApiProperty({ type: [SerumRecordSoldierSummaryDto] })
  soldiers!: SerumRecordSoldierSummaryDto[];

  @ApiPropertyOptional()
  notes!: string | null;

  @ApiProperty()
  createdAt!: Date;
}
