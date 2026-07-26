import { ApiProperty } from "@nestjs/swagger";

export class SubAttendanceTypeResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  attendanceTypeId!: number;

  @ApiProperty()
  color!: string;

  @ApiProperty()
  sortOrder!: number;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}
