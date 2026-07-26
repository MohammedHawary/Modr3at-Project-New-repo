import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";

export class QuerySubAttendanceTypeDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  search?: string;
}
