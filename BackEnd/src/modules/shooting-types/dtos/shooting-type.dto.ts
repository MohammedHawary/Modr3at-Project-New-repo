import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsInt,
  Min,
  IsArray,
  ValidateNested,
} from "class-validator";
import { Type } from "class-transformer";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

class ScoreRangeDto {
  @ApiProperty()
  @IsInt()
  @Min(0)
  from!: number;

  @ApiProperty()
  @IsInt()
  @Min(0)
  to!: number;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  label!: string;
}

export class CreateShootingTypeDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiPropertyOptional()
  @IsBoolean()
  @IsOptional()
  isTrainingAuthority?: boolean;

  @ApiPropertyOptional()
  @IsInt()
  @Min(1)
  @IsOptional()
  maxScore?: number;

  @ApiPropertyOptional({ type: [ScoreRangeDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ScoreRangeDto)
  @IsOptional()
  scoreRanges?: ScoreRangeDto[];

  @ApiPropertyOptional()
  @IsInt()
  @Min(0)
  @IsOptional()
  sortOrder?: number;
}

export class UpdateShootingTypeDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional()
  @IsBoolean()
  @IsOptional()
  isTrainingAuthority?: boolean;

  @ApiPropertyOptional()
  @IsInt()
  @Min(1)
  @IsOptional()
  maxScore?: number;

  @ApiPropertyOptional({ type: [ScoreRangeDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ScoreRangeDto)
  @IsOptional()
  scoreRanges?: ScoreRangeDto[];

  @ApiPropertyOptional()
  @IsInt()
  @Min(0)
  @IsOptional()
  sortOrder?: number;
}
