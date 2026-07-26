import { IsString, IsNotEmpty, IsOptional, IsDateString, IsArray, IsInt } from "class-validator";
import { Type } from "class-transformer";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class CreateBloodDonationRecordDto {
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
