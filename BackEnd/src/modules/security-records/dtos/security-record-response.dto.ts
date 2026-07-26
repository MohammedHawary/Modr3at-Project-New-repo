import { ApiProperty } from "@nestjs/swagger";
import { Government } from "@/generated/prisma/enums.js";

export class SoldierSecurityInfoDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  militaryNumber!: string;

  @ApiProperty({ type: () => UnitInfoDto, nullable: true })
  unit!: UnitInfoDto | null;

  @ApiProperty({ enum: Government, nullable: true })
  governorate!: Government | null;
}

export class UnitInfoDto {
  @ApiProperty()
  name!: string;
}

export class SecurityRecordResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  soldierId!: number;

  @ApiProperty({ type: () => SoldierSecurityInfoDto, nullable: true })
  soldier!: SoldierSecurityInfoDto | null;

  @ApiProperty({ enum: ["CLEAR", "UNDER_REVIEW", "RESTRICTED", "CLEARED_WITH_NOTES"] })
  status!: string;

  @ApiProperty()
  notes!: string;

  @ApiProperty({ nullable: true })
  updatedBy!: string | null;

  @ApiProperty()
  updatedAt!: Date;
}
