import { ApiProperty } from "@nestjs/swagger";

export class CustomBrokenItemResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  subUnitId!: number;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  total!: number;

  @ApiProperty()
  broken!: number;

  @ApiProperty()
  createdAt!: Date;
}
