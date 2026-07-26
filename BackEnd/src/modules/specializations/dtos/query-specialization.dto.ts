import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString, IsInt } from "class-validator";
import { Type } from "class-transformer";

export class QuerySpecializationDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  page?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  limit?: number;
}
