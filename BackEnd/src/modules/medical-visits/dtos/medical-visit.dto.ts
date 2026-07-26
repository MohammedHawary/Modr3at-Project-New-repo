import { IsString, IsNotEmpty, IsOptional, IsInt, IsDateString, IsEnum } from "class-validator";
import { Type } from "class-transformer";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { ClinicType } from "@/generated/prisma/enums.js";
import { TransformToEnum } from "@/common/decorators/transform-enum.decorator.js";

export class CreateMedicalVisitDto {
  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @IsNotEmpty()
  soldierId!: number;

  @ApiProperty({ enum: ClinicType })
  @TransformToEnum("ClinicType")
  @IsEnum(ClinicType)
  @IsNotEmpty()
  clinic!: ClinicType;

  @ApiProperty()
  @IsDateString()
  @IsNotEmpty()
  date!: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  diagnosis!: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  treatment?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  notes?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  externalNotes?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  emergencyNotes?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  committeeNotes?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  hospital?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  procedure?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  medicalStatus?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  resultProcedure?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  resultTreatment?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  resultMedicalStatus?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  resultNotes?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  referredTo?: string;

  @ApiPropertyOptional()
  @IsDateString()
  @IsOptional()
  referralDate?: string;
}

export class QueryMedicalVisitDto {
  @ApiPropertyOptional()
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  page?: number;

  @ApiPropertyOptional()
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  limit?: number;

  @ApiPropertyOptional()
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  soldierId?: number;

  @ApiPropertyOptional()
  @IsDateString()
  @IsOptional()
  startDate?: string;

  @ApiPropertyOptional()
  @IsDateString()
  @IsOptional()
  endDate?: string;

  @ApiPropertyOptional()
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  unitId?: number;

  @ApiPropertyOptional()
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  phaseId?: number;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  clinic?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  resultStatus?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  search?: string;
}

export class QueryMedicalStatisticsDto {
  @ApiPropertyOptional()
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  phaseId?: number;
}

export class UpdateMedicalVisitDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  diagnosis?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  treatment?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  notes?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  externalNotes?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  emergencyNotes?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  committeeNotes?: string;

  @ApiPropertyOptional()
  @IsDateString()
  @IsOptional()
  date?: string;

  @ApiPropertyOptional({ enum: ClinicType })
  @TransformToEnum("ClinicType")
  @IsEnum(ClinicType)
  @IsOptional()
  clinic?: ClinicType;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  hospital?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  procedure?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  medicalStatus?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  resultProcedure?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  resultTreatment?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  resultMedicalStatus?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  resultNotes?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  referredTo?: string;

  @ApiPropertyOptional()
  @IsDateString()
  @IsOptional()
  referralDate?: string;
}
