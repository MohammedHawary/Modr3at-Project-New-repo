import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString, IsInt, IsEnum } from "class-validator";
import { Type } from "class-transformer";

export class QuerySupplyDistributionDto {
  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  soldierId?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  supplyItemId?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  unitId?: number;

  @ApiPropertyOptional({ enum: ["true", "false"] })
  @IsOptional()
  @IsEnum(["true", "false"])
  distributed?: "true" | "false";

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  distributedFrom?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  distributedTo?: string;

  @ApiPropertyOptional({ enum: ["createdAt", "distributedAt"] })
  @IsOptional()
  @IsEnum(["createdAt", "distributedAt"])
  sortBy?: "createdAt" | "distributedAt";

  @ApiPropertyOptional({ enum: ["asc", "desc"] })
  @IsOptional()
  @IsEnum(["asc", "desc"])
  sortOrder?: "asc" | "desc";
}
