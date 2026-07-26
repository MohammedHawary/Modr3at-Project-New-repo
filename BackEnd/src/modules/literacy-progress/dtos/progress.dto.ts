import { IsString, IsNotEmpty, IsOptional, IsDateString, IsInt, IsEnum } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class CreateLiteracyProgressDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  enrollmentId: number;

  @ApiProperty()
  @IsDateString()
  @IsNotEmpty()
  date: string;

  @ApiPropertyOptional({
    enum: [
      "READING_BASICS",
      "READING_INTERMEDIATE",
      "READING_ADVANCED",
      "WRITING_BASICS",
      "WRITING_INTERMEDIATE",
      "WRITING_ADVANCED",
      "COMPREHENSION",
    ],
  })
  @IsEnum([
    "READING_BASICS",
    "READING_INTERMEDIATE",
    "READING_ADVANCED",
    "WRITING_BASICS",
    "WRITING_INTERMEDIATE",
    "WRITING_ADVANCED",
    "COMPREHENSION",
  ])
  @IsOptional()
  step?: string;

  @ApiPropertyOptional()
  @IsInt()
  @IsOptional()
  score?: number;

  @ApiPropertyOptional()
  @IsInt()
  @IsOptional()
  maxScore?: number;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  notes?: string;
}

export class UpdateLiteracyProgressDto {
  @ApiPropertyOptional()
  @IsDateString()
  @IsOptional()
  date?: string;

  @ApiPropertyOptional({
    enum: [
      "READING_BASICS",
      "READING_INTERMEDIATE",
      "READING_ADVANCED",
      "WRITING_BASICS",
      "WRITING_INTERMEDIATE",
      "WRITING_ADVANCED",
      "COMPREHENSION",
    ],
  })
  @IsEnum([
    "READING_BASICS",
    "READING_INTERMEDIATE",
    "READING_ADVANCED",
    "WRITING_BASICS",
    "WRITING_INTERMEDIATE",
    "WRITING_ADVANCED",
    "COMPREHENSION",
  ])
  @IsOptional()
  step?: string;

  @ApiPropertyOptional()
  @IsInt()
  @IsOptional()
  score?: number;

  @ApiPropertyOptional()
  @IsInt()
  @IsOptional()
  maxScore?: number;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  notes?: string;
}
