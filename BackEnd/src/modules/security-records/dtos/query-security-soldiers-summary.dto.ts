import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsEnum, IsInt, IsOptional, IsString, Max, Min } from "class-validator";
import { Government } from "@/generated/prisma/enums.js";
import { SecurityStatus } from "@/generated/prisma/client.js";

export class QuerySecuritySoldiersSummaryDto {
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

  @ApiPropertyOptional({ enum: SecurityStatus, enumName: "SecurityStatus" })
  @IsEnum(SecurityStatus)
  @IsOptional()
  status?: SecurityStatus;

  @ApiPropertyOptional({ enum: Government, enumName: "Government" })
  @IsEnum(Government)
  @IsOptional()
  governorate?: Government;
}
