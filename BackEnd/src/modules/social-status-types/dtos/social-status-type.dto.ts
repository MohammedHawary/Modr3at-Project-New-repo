import { IsString, IsOptional, IsBoolean, IsNumber } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class CreateSocialStatusTypeDto {
  @ApiProperty({ description: "Name of the social status type" })
  @IsString()
  name!: string;

  @ApiPropertyOptional({ description: "Description of the social status type" })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: "Whether this status is critical", default: false })
  @IsOptional()
  @IsBoolean()
  isCritical?: boolean;

  @ApiPropertyOptional({ description: "Sort order", default: 0 })
  @IsOptional()
  @IsNumber()
  sortOrder?: number;
}

export class UpdateSocialStatusTypeDto {
  @ApiPropertyOptional({ description: "Name of the social status type" })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: "Description of the social status type" })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: "Whether this status is critical" })
  @IsOptional()
  @IsBoolean()
  isCritical?: boolean;

  @ApiPropertyOptional({ description: "Sort order" })
  @IsOptional()
  @IsNumber()
  sortOrder?: number;
}
