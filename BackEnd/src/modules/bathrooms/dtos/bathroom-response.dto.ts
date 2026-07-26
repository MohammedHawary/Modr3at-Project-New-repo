import { ApiProperty } from "@nestjs/swagger";

export class BathroomResourceItemResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  bathroomId!: number;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  totalCount!: number;

  @ApiProperty()
  workingCount!: number;

  @ApiProperty()
  brokenCount!: number;

  @ApiProperty()
  sortOrder!: number;
}

export class BathroomResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  subUnitId!: number;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  toiletsTotal!: number;

  @ApiProperty()
  toiletsBroken!: number;

  @ApiProperty()
  urinalsTotal!: number;

  @ApiProperty()
  urinalsBroken!: number;

  @ApiProperty()
  sinksTotal!: number;

  @ApiProperty()
  sinksBroken!: number;

  @ApiProperty({ type: () => [BathroomResourceItemResponseDto] })
  items!: BathroomResourceItemResponseDto[];

  @ApiProperty()
  createdAt!: Date;
}
