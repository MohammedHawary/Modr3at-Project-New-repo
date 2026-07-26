import { ApiProperty } from "@nestjs/swagger";

class SoldierInfo {
  @ApiProperty()
  id!: number;

  @ApiProperty({ nullable: true })
  phaseId!: number | null;

  @ApiProperty({ nullable: true })
  unitId!: number | null;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  militaryNumber!: string;

  @ApiProperty({ nullable: true })
  governorate!: string | null;

  @ApiProperty()
  religion!: string;

  @ApiProperty({ nullable: true })
  unit!: { id: number; name: string } | null;

  @ApiProperty({ nullable: true })
  subUnit!: { name: string } | null;
}

class SocialStatusTypeInfo {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  name!: string;
}

export class SoldierSocialRecordResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  soldierId!: number;

  @ApiProperty({ type: SoldierInfo, nullable: true })
  soldier!: SoldierInfo | null;

  @ApiProperty()
  socialStatusTypeId!: number;

  @ApiProperty({ type: SocialStatusTypeInfo, nullable: true })
  socialStatusType!: SocialStatusTypeInfo | null;

  @ApiProperty()
  date!: Date;

  @ApiProperty({ nullable: true })
  notes!: string | null;

  @ApiProperty({ nullable: true })
  createdBy!: string | null;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}
