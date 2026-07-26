import { ApiProperty } from "@nestjs/swagger";

export class MedicalSettingResponseDto {
  @ApiProperty()
  key!: string;

  @ApiProperty({ type: [String] })
  items!: string[];

  @ApiProperty()
  updatedAt!: Date;
}
