import { ApiProperty } from "@nestjs/swagger";

export class ShootingTypeResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  isTrainingAuthority!: boolean;

  @ApiProperty()
  maxScore!: number;

  @ApiProperty()
  scoreRanges!: { from: number; to: number; label: string }[];

  @ApiProperty()
  sortOrder!: number;

  @ApiProperty()
  createdAt!: Date;
}
