import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsInt, IsOptional, Min } from "class-validator";

export class QueryFitnessStatsDto {
  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  phaseId!: number;

  @ApiPropertyOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  unitId?: number;
}
