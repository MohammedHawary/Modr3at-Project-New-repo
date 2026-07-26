import { ApiProperty } from "@nestjs/swagger";

export class LiteracyCourseResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  description!: string;

  @ApiProperty()
  createdAt!: Date;
}
