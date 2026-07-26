import { ApiProperty } from "@nestjs/swagger";

export class SupplyItemResponseDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  name: string;

  @ApiProperty()
  sortOrder: number;

  @ApiProperty()
  createdAt: Date;
}
