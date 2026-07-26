import { ApiProperty } from "@nestjs/swagger";

export class TransferUnitResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  createdAt!: Date;
}
