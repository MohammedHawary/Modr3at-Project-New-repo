import { ApiProperty } from "@nestjs/swagger";

export class SubAttendanceTypeBasicDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  color!: string;

  @ApiProperty()
  sortOrder!: number;
}

export class AttendanceTypeResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  affectsStrength!: boolean;

  @ApiProperty()
  color!: string;

  @ApiProperty()
  sortOrder!: number;

  @ApiProperty({ type: [SubAttendanceTypeBasicDto] })
  subTypes!: SubAttendanceTypeBasicDto[];

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}
