import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";

export class QueryAttendanceTypeDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  search?: string;
}
