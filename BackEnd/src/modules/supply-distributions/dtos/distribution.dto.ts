import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsDateString } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class CreateSupplyDistributionDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  soldierId: number;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  supplyItemId: number;

  @ApiPropertyOptional()
  @IsBoolean()
  @IsOptional()
  distributed?: boolean;

  @ApiPropertyOptional()
  @IsDateString()
  @IsOptional()
  distributedAt?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  notes?: string;
}

export class UpdateSupplyDistributionDto {
  @ApiPropertyOptional()
  @IsBoolean()
  @IsOptional()
  distributed?: boolean;

  @ApiPropertyOptional()
  @IsDateString()
  @IsOptional()
  distributedAt?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  notes?: string;
}
