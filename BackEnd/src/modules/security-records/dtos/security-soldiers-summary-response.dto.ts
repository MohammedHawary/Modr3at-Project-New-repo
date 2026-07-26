import { ApiProperty } from "@nestjs/swagger";
import { Government } from "@/generated/prisma/enums.js";
import { SecurityStatus } from "@/generated/prisma/client.js";

export class SecuritySoldierSummaryUnitDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  name!: string;
}

export class SecuritySoldierSummaryItemDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  militaryNumber!: string;

  @ApiProperty()
  registryNumber!: string;

  @ApiProperty({ enum: Government, nullable: true })
  governorate!: Government | null;

  @ApiProperty({ type: () => SecuritySoldierSummaryUnitDto, nullable: true })
  unit!: SecuritySoldierSummaryUnitDto | null;

  @ApiProperty({ enum: SecurityStatus, enumName: "SecurityStatus" })
  securityStatus!: SecurityStatus;

  @ApiProperty()
  hasSecurityRecord!: boolean;

  @ApiProperty({ nullable: true })
  securityRecordId!: number | null;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}

export class SecuritySoldierSummaryMetaDto {
  @ApiProperty()
  total!: number;

  @ApiProperty()
  page!: number;

  @ApiProperty()
  limit!: number;

  @ApiProperty()
  totalPages!: number;

  @ApiProperty()
  hasPreviousPage!: boolean;

  @ApiProperty()
  hasNextPage!: boolean;
}

export class SecuritySoldierSummaryStatsDto {
  @ApiProperty()
  totalSoldiers!: number;

  @ApiProperty()
  tracked!: number;

  @ApiProperty()
  underReview!: number;

  @ApiProperty()
  notMonitored!: number;
}

export class SecuritySoldiersSummaryResponseDto {
  @ApiProperty({ type: [SecuritySoldierSummaryItemDto] })
  data!: SecuritySoldierSummaryItemDto[];

  @ApiProperty({ type: SecuritySoldierSummaryMetaDto })
  meta!: SecuritySoldierSummaryMetaDto;

  @ApiProperty({ type: SecuritySoldierSummaryStatsDto })
  stats!: SecuritySoldierSummaryStatsDto;
}
