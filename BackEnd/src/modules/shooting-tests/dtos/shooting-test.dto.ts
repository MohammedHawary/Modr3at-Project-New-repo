import { Allow, IsArray, IsDateString, IsInt, IsNotEmpty, IsOptional, IsString, Min, ValidateNested } from "class-validator";
import { Type } from "class-transformer";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class CreateShootingTestDto {
  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @IsNotEmpty()
  soldierId!: number;

  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @IsNotEmpty()
  shootingTypeId!: number;

  @ApiProperty()
  @IsInt()
  @Min(0)
  @IsNotEmpty()
  score!: number;

  @ApiProperty()
  @IsDateString()
  @IsNotEmpty()
  date!: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  notes?: string;
}

export class UpdateShootingTestDto {
  @ApiPropertyOptional()
  @IsInt()
  @Min(0)
  @IsOptional()
  score?: number;

  @ApiPropertyOptional()
  @IsDateString()
  @IsOptional()
  date?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  notes?: string;
}

export class BulkShootingTestRowDto {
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
  score?: unknown;

  @ApiPropertyOptional()
  @Allow()
  shootingTypeName?: unknown;

  @ApiPropertyOptional()
  @Allow()
  date?: unknown;

  @ApiPropertyOptional()
  @Allow()
  notes?: unknown;
}

export class BulkShootingTestDto {
  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @IsNotEmpty()
  phaseId!: number;

  @ApiProperty({ type: () => [BulkShootingTestRowDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BulkShootingTestRowDto)
  rows!: BulkShootingTestRowDto[];
}
