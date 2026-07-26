import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class PunishmentRecordResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  soldierId!: number;

  @ApiProperty()
  soldierName!: string;

  @ApiProperty()
  militaryNumber!: string;

  @ApiProperty()
  punishmentTypeId!: number;

  @ApiProperty()
  punishmentTypeName!: string;

  @ApiProperty()
  reason!: string;

  @ApiProperty()
  date!: Date;

  @ApiPropertyOptional()
  notes!: string | null;

  @ApiProperty()
  createdAt!: Date;
}
