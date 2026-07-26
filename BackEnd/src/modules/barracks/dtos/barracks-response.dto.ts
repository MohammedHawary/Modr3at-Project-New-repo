import { ApiProperty } from "@nestjs/swagger";

export class BarracksResourceItemResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  barracksId!: number;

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

export class BarracksResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  subUnitId!: number;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  capacity!: number;

  @ApiProperty()
  brokenBeds!: number;

  @ApiProperty()
  brokenLockers!: number;

  @ApiProperty()
  usableCapacity!: number;

  @ApiProperty()
  occupiedCount!: number;

  @ApiProperty()
  availableCapacity!: number;

  @ApiProperty({ type: () => [BarracksResourceItemResponseDto] })
  items!: BarracksResourceItemResponseDto[];

  @ApiProperty()
  createdAt!: Date;
}
