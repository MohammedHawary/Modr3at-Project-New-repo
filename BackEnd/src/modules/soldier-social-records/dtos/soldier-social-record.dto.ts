import { IsNumber, IsString, IsOptional, IsDateString } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class CreateSoldierSocialRecordDto {
  @ApiProperty({ description: "ID of the soldier" })
  @IsNumber()
  soldierId!: number;

  @ApiProperty({ description: "ID of the social status type" })
  @IsNumber()
  socialStatusTypeId!: number;

  @ApiProperty({ description: "Date of the record" })
  @IsDateString()
  date!: string;

  @ApiPropertyOptional({ description: "Notes about the social status" })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({ description: "User who created this record" })
  @IsOptional()
  @IsString()
  createdBy?: string;
}

export class UpdateSoldierSocialRecordDto {
  @ApiPropertyOptional({ description: "ID of the social status type" })
  @IsOptional()
  @IsNumber()
  socialStatusTypeId?: number;

  @ApiPropertyOptional({ description: "Date of the record" })
  @IsOptional()
  @IsDateString()
  date?: string;

  @ApiPropertyOptional({ description: "Notes about the social status" })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({ description: "User who created this record" })
  @IsOptional()
  @IsString()
  createdBy?: string;
}
