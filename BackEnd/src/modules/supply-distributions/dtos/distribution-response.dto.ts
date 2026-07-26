import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class SupplyDistributionResponseDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  soldierId: number;

  @ApiProperty()
  supplyItemId: number;

  @ApiProperty()
  distributed: boolean;

  @ApiPropertyOptional()
  distributedAt: Date | null;

  @ApiPropertyOptional()
  notes: string | null;

  @ApiProperty()
  createdAt: Date;
}
