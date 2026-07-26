import { IsString, IsNotEmpty, IsOptional } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class CreateLiteracyEnrollmentDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  soldierId!: number;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  courseId!: number;
}

export class UpdateEnrollmentStatusDto {
  @ApiProperty()
  @IsString()
  status!: string;
}

export class UpdateEnrollmentLevelsDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  readingLevel?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  writingLevel?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  readingWritingLevel?: string;
}
