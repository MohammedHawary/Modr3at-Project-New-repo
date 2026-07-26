import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsIn, IsInt, IsOptional, IsString, Min } from "class-validator";
import { Type } from "class-transformer";

export class QueryDashboardMedicalSummaryDto {
  @ApiPropertyOptional({ type: Number })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ type: Number })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number;

  @ApiPropertyOptional({ type: Number })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  phaseId?: number;

  @ApiPropertyOptional({ type: Number })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  unitId?: number;

  @ApiPropertyOptional({ enum: ["داخلية", "خارجية", "طوارئ", "لجنة عليا"] })
  @IsOptional()
  @IsIn(["داخلية", "خارجية", "طوارئ", "لجنة عليا"])
  clinic?: "داخلية" | "خارجية" | "طوارئ" | "لجنة عليا";

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  specialty?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  hospital?: string;

  @ApiPropertyOptional({ enum: ["done", "pending"] })
  @IsOptional()
  @IsIn(["done", "pending"])
  resultStatus?: "done" | "pending";

  @ApiPropertyOptional({ enum: ["committee", "external"] })
  @IsOptional()
  @IsIn(["committee", "external"])
  pendingClinic?: "committee" | "external";

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ enum: ["totalVisits", "name", "militaryNumber"] })
  @IsOptional()
  @IsIn(["totalVisits", "name", "militaryNumber"])
  sortBy?: "totalVisits" | "name" | "militaryNumber";

  @ApiPropertyOptional({ enum: ["asc", "desc"] })
  @IsOptional()
  @IsIn(["asc", "desc"])
  sortOrder?: "asc" | "desc";
}

export class QueryDashboardMedicalHistoryDto {
  @ApiPropertyOptional({ type: Number })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  phaseId?: number;
}
