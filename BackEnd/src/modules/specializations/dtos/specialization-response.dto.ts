import { ApiProperty } from "@nestjs/swagger";

export class SpecializationResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  createdAt!: Date;
}
