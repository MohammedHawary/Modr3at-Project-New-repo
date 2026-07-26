import { ApiProperty } from "@nestjs/swagger";

export class WeaponResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  createdAt!: Date;
}
