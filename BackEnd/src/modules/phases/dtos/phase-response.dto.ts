import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class PhaseResponseDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  name: string;

  @ApiProperty()
  year: string;

  @ApiProperty({ enum: ["ACTIVE", "ENDED"] })
  status: string;

  @ApiProperty()
  expectedCount: number;

  @ApiProperty()
  arrivedCount: number;

  @ApiPropertyOptional()
  endedAt?: Date | null;

  @ApiProperty()
  createdAt: Date;
}
