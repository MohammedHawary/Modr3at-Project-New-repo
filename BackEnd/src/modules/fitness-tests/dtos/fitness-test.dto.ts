import {
  Allow,
  IsArray,
  IsString,
  IsNotEmpty,
  IsOptional,
  IsInt,
  Min,
  IsDateString,
  IsNumber,
  ValidateNested,
} from "class-validator";
import { Type } from "class-transformer";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class CreateFitnessTestDto {
  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @IsNotEmpty()
  soldierId!: number;

  @ApiProperty()
  @IsDateString()
  @IsNotEmpty()
  date!: string;

  @ApiPropertyOptional()
  @IsInt()
  @Min(0)
  @IsOptional()
  pushUps?: number;

  @ApiPropertyOptional()
  @IsNumber()
  @Min(0)
  @IsOptional()
  pushUpsPercent?: number;

  @ApiPropertyOptional()
  @IsInt()
  @Min(0)
  @IsOptional()
  sitUps?: number;

  @ApiPropertyOptional()
  @IsNumber()
  @Min(0)
  @IsOptional()
  sitUpsPercent?: number;

  @ApiPropertyOptional()
  @IsInt()
  @Min(0)
  @IsOptional()
  pullUps?: number;

  @ApiPropertyOptional()
  @IsNumber()
  @Min(0)
  @IsOptional()
  pullUpsPercent?: number;

  @ApiPropertyOptional()
  @IsInt()
  @Min(0)
  @IsOptional()
  modifiedPushUps?: number;

  @ApiPropertyOptional()
  @IsNumber()
  @Min(0)
  @IsOptional()
  modifiedPushUpsPercent?: number;

  @ApiPropertyOptional()
  @IsInt()
  @Min(0)
  @IsOptional()
  runTimeSeconds?: number;

  @ApiPropertyOptional()
  @IsNumber()
  @Min(0)
  @IsOptional()
  runPercent?: number;

  @ApiPropertyOptional()
  @IsNumber()
  @Min(0)
  @IsOptional()
  overallPercent?: number;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  notes?: string;
}

export class UpdateFitnessTestDto {
  @ApiPropertyOptional()
  @IsInt()
  @Min(0)
  @IsOptional()
  pushUps?: number;

  @ApiPropertyOptional()
  @IsNumber()
  @Min(0)
  @IsOptional()
  pushUpsPercent?: number;

  @ApiPropertyOptional()
  @IsInt()
  @Min(0)
  @IsOptional()
  sitUps?: number;

  @ApiPropertyOptional()
  @IsNumber()
  @Min(0)
  @IsOptional()
  sitUpsPercent?: number;

  @ApiPropertyOptional()
  @IsInt()
  @Min(0)
  @IsOptional()
  pullUps?: number;

  @ApiPropertyOptional()
  @IsNumber()
  @Min(0)
  @IsOptional()
  pullUpsPercent?: number;

  @ApiPropertyOptional()
  @IsInt()
  @Min(0)
  @IsOptional()
  modifiedPushUps?: number;

  @ApiPropertyOptional()
  @IsNumber()
  @Min(0)
  @IsOptional()
  modifiedPushUpsPercent?: number;

  @ApiPropertyOptional()
  @IsInt()
  @Min(0)
  @IsOptional()
  runTimeSeconds?: number;

  @ApiPropertyOptional()
  @IsNumber()
  @Min(0)
  @IsOptional()
  runPercent?: number;

  @ApiPropertyOptional()
  @IsNumber()
  @Min(0)
  @IsOptional()
  overallPercent?: number;

  @ApiPropertyOptional()
  @IsDateString()
  @IsOptional()
  date?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  notes?: string;
}

export class BulkFitnessTestRowDto {
  @ApiPropertyOptional()
  @Allow()
  registryNumber?: unknown;

  @ApiPropertyOptional()
  @Allow()
  militaryNumber?: unknown;

  @ApiPropertyOptional()
  @Allow()
  name?: unknown;

  @ApiPropertyOptional()
  @Allow()
  unitName?: unknown;

  @ApiPropertyOptional()
  @Allow()
  date?: unknown;

  @ApiPropertyOptional()
  @Allow()
  pushUps?: unknown;

  @ApiPropertyOptional()
  @Allow()
  sitUps?: unknown;

  @ApiPropertyOptional()
  @Allow()
  pullUps?: unknown;

  @ApiPropertyOptional()
  @Allow()
  modifiedPushUps?: unknown;

  @ApiPropertyOptional()
  @Allow()
  runMinutes?: unknown;

  @ApiPropertyOptional()
  @Allow()
  runSeconds?: unknown;
}

export class BulkFitnessTestDto {
  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @IsNotEmpty()
  phaseId!: number;

  @ApiProperty({ type: () => [BulkFitnessTestRowDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BulkFitnessTestRowDto)
  rows!: BulkFitnessTestRowDto[];
}
