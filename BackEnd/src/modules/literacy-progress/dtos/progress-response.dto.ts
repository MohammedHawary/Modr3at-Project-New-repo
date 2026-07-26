import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class LiteracyProgressResponseDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  enrollmentId: number;

  @ApiProperty()
  date: Date;

  @ApiProperty()
  step: string;

  @ApiProperty()
  score: number;

  @ApiProperty()
  maxScore: number;

  @ApiPropertyOptional()
  notes: string | null;

  @ApiProperty()
  createdAt: Date;
}
