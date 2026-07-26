import { ApiPropertyOptional } from "@nestjs/swagger";
import { PhaseStatus } from "@/generated/prisma/client.js";
import { Type } from "class-transformer";
import { IsDateString, IsEnum, IsInt, IsOptional, Min } from "class-validator";
import { TransformToEnum } from "@/common/decorators/transform-enum.decorator.js";

export class UpdatePhaseDto {
  @ApiPropertyOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @IsOptional()
  expectedCount?: number;

  @ApiPropertyOptional({ enum: ["ACTIVE", "ENDED"] })
  @TransformToEnum("PhaseStatus")
  @IsEnum(PhaseStatus)
  @IsOptional()
  status?: PhaseStatus;

  @ApiPropertyOptional()
  @IsDateString()
  @IsOptional()
  endedAt?: string | null;
}
