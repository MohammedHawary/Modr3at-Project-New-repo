import { IsString, IsNotEmpty, IsOptional, IsDateString, IsArray, IsInt } from "class-validator";
import { Type } from "class-transformer";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class CreateSerumRecordDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  serumType!: string;

  @ApiProperty()
  @IsDateString()
  @IsNotEmpty()
  date!: string;

  @ApiProperty()
  @IsArray()
  @Type(() => Number)
  @IsInt({ each: true })
  @IsNotEmpty()
  soldierIds!: number[];

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  notes?: string;
}

export class UpdateSerumRecordDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  serumType?: string;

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
