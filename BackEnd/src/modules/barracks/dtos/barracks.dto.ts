import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsString, IsNotEmpty, IsOptional, IsInt, Min, IsArray, ValidateNested } from "class-validator";

export class BarracksResourceItemDto {
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  @ApiPropertyOptional()
  id?: number;

  @Type(() => Number)
  @IsInt()
  @IsOptional()
  @ApiPropertyOptional()
  barracksId?: number;

  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  name!: string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @IsOptional()
  @ApiPropertyOptional()
  totalCount?: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @ApiProperty()
  workingCount!: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @ApiProperty()
  brokenCount!: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @IsOptional()
  @ApiPropertyOptional()
  sortOrder?: number;
}

export class CreateBarracksDto {
  @Type(() => Number)
  @IsInt()
  @IsNotEmpty()
  @ApiProperty()
  subUnitId!: number;

  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  name!: string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @IsOptional()
  @ApiPropertyOptional()
  capacity?: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @IsOptional()
  @ApiPropertyOptional()
  brokenBeds?: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @IsOptional()
  @ApiPropertyOptional()
  brokenLockers?: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BarracksResourceItemDto)
  @IsOptional()
  @ApiPropertyOptional({ type: () => [BarracksResourceItemDto] })
  items?: BarracksResourceItemDto[];
}

export class UpdateBarracksDto {
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  @ApiPropertyOptional()
  subUnitId?: number;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional()
  name?: string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @IsOptional()
  @ApiPropertyOptional()
  capacity?: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @IsOptional()
  @ApiPropertyOptional()
  brokenBeds?: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @IsOptional()
  @ApiPropertyOptional()
  brokenLockers?: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BarracksResourceItemDto)
  @IsOptional()
  @ApiPropertyOptional({ type: () => [BarracksResourceItemDto] })
  items?: BarracksResourceItemDto[];
}
