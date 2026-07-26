import { Type } from "class-transformer";
import { IsString, IsNotEmpty, IsOptional, IsDateString, IsInt } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class CreateDismissalRecordDto {
  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @IsNotEmpty()
  soldierId!: number;

  @ApiProperty()
  @IsDateString()
  @IsNotEmpty()
  scheduledDate!: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  reason!: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  notes?: string;
}

export class UpdateDismissalRecordDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  result?: string;

  @ApiPropertyOptional()
  @IsDateString()
  @IsOptional()
  resultDate?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  notes?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  reason?: string;

  @ApiPropertyOptional()
  @IsDateString()
  @IsOptional()
  scheduledDate?: string;
}

export class QueryDismissalRecordDto {
  @ApiPropertyOptional()
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  page?: number;

  @ApiPropertyOptional()
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  limit?: number;

  @ApiPropertyOptional()
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  soldierId?: number;

  @ApiPropertyOptional()
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  phaseId?: number;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  resultStatus?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  search?: string;
}
