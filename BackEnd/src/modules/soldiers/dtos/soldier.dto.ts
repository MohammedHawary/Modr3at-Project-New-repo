import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsInt,
  IsEnum,
  IsDateString,
  IsArray,
  ArrayMinSize,
  ValidateNested,
} from "class-validator";
import { Type, Transform } from "class-transformer";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
  MaritalStatus,
  Religion,
  EconomicStatus,
  Qualification,
  Government,
} from "@/generated/prisma/enums.js";
import { TransformToEnum } from "@/common/decorators/transform-enum.decorator.js";

export class CreateSoldierDto {
  @ApiProperty()
  @IsString({ message: "name must be a string" })
  @IsNotEmpty({ message: "name is required" })
  name!: string;

  @ApiProperty()
  @IsString({ message: "militaryNumber must be a string" })
  @IsNotEmpty({ message: "militaryNumber is required" })
  militaryNumber!: string;

  @ApiProperty()
  @IsString({ message: "registryNumber must be a string" })
  @IsNotEmpty({ message: "registryNumber is required" })
  registryNumber!: string;

  @ApiPropertyOptional({ default: 1 })
  @Type(() => Number)
  @IsInt({ message: "unitId must be an integer" })
  @IsOptional()
  unitId?: number | null;

  @ApiPropertyOptional({ default: 1 })
  @Type(() => Number)
  @IsInt({ message: "phaseId must be an integer" })
  @IsOptional()
  phaseId?: number | null;

  @ApiPropertyOptional({ default: 1 })
  @Type(() => Number)
  @IsInt({ message: "weaponId must be an integer" })
  @IsOptional()
  weaponId?: number | null;

  @ApiPropertyOptional()
  @Type(() => Number)
  @IsInt({ message: "specializationId must be an integer" })
  @IsOptional()
  specializationId?: number | null;

  @ApiPropertyOptional({ enum: Religion, default: "MUSLIM" })
  @TransformToEnum("Religion")
  @IsEnum(Religion, { message: "religion must be a valid value" })
  @IsOptional()
  religion?: Religion;

  @ApiPropertyOptional({ enum: Government })
  @TransformToEnum("Government")
  @IsEnum(Government, { message: "governorate must be a valid value" })
  @IsOptional()
  governorate?: Government;

  @ApiPropertyOptional({ enum: MaritalStatus, default: "SINGLE" })
  @TransformToEnum("MaritalStatus")
  @IsEnum(MaritalStatus, { message: "maritalStatus must be a valid value" })
  @IsOptional()
  maritalStatus?: MaritalStatus;

  @ApiPropertyOptional({ enum: EconomicStatus, default: "MEDIUM" })
  @TransformToEnum("EconomicStatus")
  @IsEnum(EconomicStatus, { message: "economicStatus must be a valid value" })
  @IsOptional()
  economicStatus?: EconomicStatus;

  @ApiPropertyOptional({ enum: Qualification, default: "NORMAL" })
  @TransformToEnum("Qualification")
  @IsEnum(Qualification, { message: "qualification must be a valid value" })
  @IsOptional()
  qualification?: Qualification;

  @ApiPropertyOptional()
  @Type(() => Number)
  @IsInt({ message: "attendanceTypeId must be an integer" })
  @IsOptional()
  attendanceTypeId?: number | null;
}

export class UpdateSoldierDto {
  @IsString({ message: "name must be a string" })
  @IsOptional()
  name?: string;

  @IsString({ message: "militaryNumber must be a string" })
  @IsOptional()
  militaryNumber?: string;

  @IsString({ message: "registryNumber must be a string" })
  @IsOptional()
  registryNumber?: string;

  @Type(() => Number)
  @IsInt({ message: "unitId must be an integer" })
  @IsOptional()
  unitId?: number | null;

  @Type(() => Number)
  @IsInt({ message: "subUnitId must be an integer" })
  @IsOptional()
  subUnitId?: number | null;

  @Type(() => Number)
  @IsInt({ message: "barracksId must be an integer" })
  @IsOptional()
  barracksId?: number | null;

  @Type(() => Number)
  @IsInt({ message: "phaseId must be an integer" })
  @IsOptional()
  phaseId?: number | null;

  @Type(() => Number)
  @IsInt({ message: "weaponId must be an integer" })
  @IsOptional()
  weaponId?: number | null;

  @Type(() => Number)
  @IsInt({ message: "specializationId must be an integer" })
  @IsOptional()
  specializationId?: number | null;

  @TransformToEnum("Religion")
  @IsEnum(Religion, { message: "religion must be a valid value" })
  @IsOptional()
  religion?: Religion;

  @TransformToEnum("Government")
  @IsEnum(Government, { message: "governorate must be a valid value" })
  @IsOptional()
  governorate?: Government;

  @TransformToEnum("MaritalStatus")
  @IsEnum(MaritalStatus, { message: "maritalStatus must be a valid value" })
  @IsOptional()
  maritalStatus?: MaritalStatus;

  @TransformToEnum("EconomicStatus")
  @IsEnum(EconomicStatus, { message: "economicStatus must be a valid value" })
  @IsOptional()
  economicStatus?: EconomicStatus;

  @TransformToEnum("Qualification")
  @IsEnum(Qualification, { message: "qualification must be a valid value" })
  @IsOptional()
  qualification?: Qualification;

  @Type(() => Number)
  @IsInt({ message: "attendanceTypeId must be an integer" })
  @IsOptional()
  attendanceTypeId?: number | null;

  @Type(() => Number)
  @IsInt({ message: "subAttendanceTypeId must be an integer" })
  @IsOptional()
  subAttendanceTypeId?: number | null;

  @IsString({ message: "secondaryAttendance must be a string" })
  @IsOptional()
  secondaryAttendance?: string | null;

  @Type(() => Number)
  @IsInt({ message: "transferUnitId must be an integer" })
  @IsOptional()
  transferUnitId?: number | null;

  @Transform(({ value }) => {
    if (value === undefined || value === null || value === "" || (typeof value === "object" && Object.keys(value).length === 0)) return undefined;
    return value;
  }, { toClassOnly: true })
  @IsDateString({}, { message: "transferDate must be a valid date string" })
  @IsOptional()
  transferDate?: string | null;

  @Transform(({ value }) => {
    if (value === undefined || value === null || value === "" || (typeof value === "object" && Object.keys(value).length === 0)) return undefined;
    return value;
  }, { toClassOnly: true })
  @IsDateString({}, { message: "arrivalDate must be a valid date string" })
  @IsOptional()
  arrivalDate?: string | null;
}

export class BulkCreateSoldierEntryDto {
  @ApiProperty()
  @IsString({ message: "name must be a string" })
  @IsNotEmpty({ message: "name is required" })
  name!: string;

  @ApiProperty()
  @IsString({ message: "militaryNumber must be a string" })
  @IsNotEmpty({ message: "militaryNumber is required" })
  militaryNumber!: string;

  @ApiProperty()
  @IsString({ message: "registryNumber must be a string" })
  @IsNotEmpty({ message: "registryNumber is required" })
  registryNumber!: string;

  @ApiPropertyOptional({ default: 1 })
  @Type(() => Number)
  @IsInt({ message: "unitId must be an integer" })
  @IsOptional()
  unitId?: number | null;

  @ApiPropertyOptional({ default: 1 })
  @Type(() => Number)
  @IsInt({ message: "phaseId must be an integer" })
  @IsOptional()
  phaseId?: number | null;

  @ApiPropertyOptional({ default: 1 })
  @Type(() => Number)
  @IsInt({ message: "weaponId must be an integer" })
  @IsOptional()
  weaponId?: number | null;

  @ApiPropertyOptional({ enum: Religion, default: "MUSLIM" })
  @TransformToEnum("Religion")
  @IsEnum(Religion, { message: "religion must be a valid value" })
  @IsOptional()
  religion?: Religion;

  @ApiPropertyOptional()
  @IsString({ message: "governorate must be a string" })
  @IsOptional()
  governorate?: string;

  @ApiPropertyOptional({ enum: MaritalStatus, default: "SINGLE" })
  @TransformToEnum("MaritalStatus")
  @IsEnum(MaritalStatus, { message: "maritalStatus must be a valid value" })
  @IsOptional()
  maritalStatus?: MaritalStatus;

  @ApiPropertyOptional({ enum: Qualification, default: "NORMAL" })
  @TransformToEnum("Qualification")
  @IsEnum(Qualification, { message: "qualification must be a valid value" })
  @IsOptional()
  qualification?: Qualification;
}

export class BulkCreateSoldierDto {
  @ApiProperty({ type: [BulkCreateSoldierEntryDto] })
  @IsArray()
  @ArrayMinSize(1, { message: "At least one soldier is required" })
  @ValidateNested({ each: true })
  @Type(() => BulkCreateSoldierEntryDto)
  soldiers!: BulkCreateSoldierEntryDto[];
}

export class BulkUpdateSoldierEntryDto {
  @ApiProperty({ description: "Registry number to identify the soldier" })
  @IsString()
  @IsNotEmpty()
  registryNumber!: string;

  @ApiPropertyOptional()
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  unitId?: number | null;

  @ApiPropertyOptional()
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  subUnitId?: number | null;

  @ApiPropertyOptional()
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  barracksId?: number | null;

  @ApiPropertyOptional()
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  phaseId?: number | null;

  @ApiPropertyOptional()
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  weaponId?: number | null;

  @ApiPropertyOptional()
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  specializationId?: number | null;

  @ApiPropertyOptional()
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  attendanceTypeId?: number | null;

  @ApiPropertyOptional()
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  subAttendanceTypeId?: number | null;

  @ApiPropertyOptional()
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  transferUnitId?: number | null;

  @ApiPropertyOptional({ enum: EconomicStatus })
  @TransformToEnum("EconomicStatus")
  @IsEnum(EconomicStatus)
  @IsOptional()
  economicStatus?: EconomicStatus | null;

  @ApiPropertyOptional({ enum: Qualification })
  @TransformToEnum("Qualification")
  @IsEnum(Qualification)
  @IsOptional()
  qualification?: Qualification | null;

  @ApiPropertyOptional({ enum: Religion })
  @TransformToEnum("Religion")
  @IsEnum(Religion)
  @IsOptional()
  religion?: Religion | null;

  @ApiPropertyOptional({ enum: MaritalStatus })
  @TransformToEnum("MaritalStatus")
  @IsEnum(MaritalStatus)
  @IsOptional()
  maritalStatus?: MaritalStatus | null;

  @ApiPropertyOptional({ enum: Government })
  @TransformToEnum("Government")
  @IsEnum(Government)
  @IsOptional()
  governorate?: Government | null;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  name?: string | null;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  militaryNumber?: string | null;
}

export class BulkUpdateSoldierDto {
  @ApiProperty({ type: [BulkUpdateSoldierEntryDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => BulkUpdateSoldierEntryDto)
  updates!: BulkUpdateSoldierEntryDto[];
}

export class BulkHousingDto {
  @ApiProperty({ type: [Number] })
  @IsArray()
  @ArrayMinSize(1)
  @Type(() => Number)
  @IsInt({ each: true })
  soldierIds!: number[];

  @ApiPropertyOptional()
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  subUnitId?: number | null;

  @ApiPropertyOptional()
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  barracksId?: number | null;
}

export class BulkUpdateResponseDto {
  @ApiProperty()
  success!: boolean;

  @ApiProperty()
  updated!: number;
}
