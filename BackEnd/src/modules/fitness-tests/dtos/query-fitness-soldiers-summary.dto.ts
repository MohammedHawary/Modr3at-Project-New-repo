import { ApiPropertyOptional, ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from "class-validator";

export class QueryFitnessSoldiersSummaryDto {
  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  phaseId!: number;

  @ApiPropertyOptional({ default: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  page?: number = 1;

  @ApiPropertyOptional({ default: 25, maximum: 100 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  @IsOptional()
  limit?: number = 25;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  search?: string;

  @ApiPropertyOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  unitId?: number;

  @ApiPropertyOptional({ enum: ["أ", "ب", "ج"] })
  @IsIn(["أ", "ب", "ج"])
  @IsOptional()
  level?: "أ" | "ب" | "ج";

  @ApiPropertyOptional({ enum: ["tested", "untested"] })
  @IsIn(["tested", "untested"])
  @IsOptional()
  testedStatus?: "tested" | "untested";

  @ApiPropertyOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @IsOptional()
  minPercent?: number;

  @ApiPropertyOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @IsOptional()
  maxPercent?: number;
}
