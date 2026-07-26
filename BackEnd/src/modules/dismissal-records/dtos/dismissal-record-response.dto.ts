import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class DismissalRecordResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  soldierId!: number;

  @ApiProperty()
  scheduledDate!: Date;

  @ApiProperty()
  reason!: string;

  @ApiPropertyOptional()
  result!: string | null;

  @ApiPropertyOptional()
  resultDate!: Date | null;

  @ApiPropertyOptional()
  notes!: string | null;

  @ApiProperty()
  createdAt!: Date;
}
