import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsArray, IsInt } from "class-validator";
import { Type } from "class-transformer";

export class BulkAttendanceDto {
  @ApiProperty({ type: [Number] })
  @IsArray()
  @Type(() => Number)
  @IsInt({ each: true })
  @IsNotEmpty()
  soldierIds!: number[];

  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @IsNotEmpty()
  attendanceTypeId: number;

  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @IsNotEmpty()
  subAttendanceTypeId!: number;
}
