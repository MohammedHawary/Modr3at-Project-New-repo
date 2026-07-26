import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { MaritalStatus, Religion, EconomicStatus, Qualification, Government } from "@/generated/prisma/enums.js";

export class UnitInfoDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  name!: string;
}

export class SubUnitInfoDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  name!: string;
}

export class BarracksInfoDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  name!: string;
}

export class WeaponInfoDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  name!: string;
}

export class SpecializationInfoDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  name!: string;
}

export class AttendanceTypeInfoDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  color!: string;

  @ApiProperty()
  affectsStrength!: boolean;

  @ApiProperty()
  sortOrder!: number;
}

export class SubAttendanceTypeInfoDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  color!: string;

  @ApiProperty()
  sortOrder!: number;
}

export class TransferUnitInfoDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  name!: string;
}

export class SoldierResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  militaryNumber!: string;

  @ApiProperty()
  registryNumber!: string;

  @ApiProperty({ type: UnitInfoDto, nullable: true })
  unit!: UnitInfoDto | null;

  @ApiPropertyOptional()
  unitId!: number | null;

  @ApiPropertyOptional()
  subUnitId!: number | null;

  @ApiProperty({ type: SubUnitInfoDto, nullable: true })
  subUnit!: SubUnitInfoDto | null;

  @ApiPropertyOptional()
  barracksId!: number | null;

  @ApiProperty({ type: BarracksInfoDto, nullable: true })
  barracks!: BarracksInfoDto | null;

  @ApiPropertyOptional()
  phaseId!: number | null;

  @ApiProperty({ type: WeaponInfoDto, nullable: true })
  weapon!: WeaponInfoDto | null;

  @ApiProperty({ type: SpecializationInfoDto, nullable: true })
  specialization!: SpecializationInfoDto | null;

  @ApiProperty({ enum: Religion })
  religion!: Religion;

  @ApiProperty({ enum: Government, nullable: true })
  governorate!: Government | null;

  @ApiProperty({ enum: MaritalStatus })
  maritalStatus!: MaritalStatus;

  @ApiProperty({ enum: EconomicStatus })
  economicStatus!: EconomicStatus;

  @ApiProperty({ enum: Qualification })
  qualification!: Qualification;

  @ApiProperty({ type: AttendanceTypeInfoDto, nullable: true })
  attendanceType!: AttendanceTypeInfoDto | null;

  @ApiProperty({ type: SubAttendanceTypeInfoDto, nullable: true })
  subAttendanceType!: SubAttendanceTypeInfoDto | null;

  @ApiProperty({ type: TransferUnitInfoDto, nullable: true })
  transferUnit!: TransferUnitInfoDto | null;

  @ApiPropertyOptional()
  transferDate!: Date | null;

  @ApiProperty()
  arrivalDate!: Date;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}
