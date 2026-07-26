import { IsString, IsOptional, IsDateString, IsArray, IsInt } from "class-validator";
import { Type } from "class-transformer";
import { ApiPropertyOptional } from "@nestjs/swagger";

export class UpdateBloodDonationRecordDto {
  @ApiPropertyOptional()
  @IsDateString()
  @IsOptional()
  date?: string;

  @ApiPropertyOptional()
  @IsArray()
  @Type(() => Number)
  @IsInt({ each: true })
  @IsOptional()
  soldierIds?: number[];

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  notes?: string;
}
