import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";

export class QueryUnitDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  search?: string;
}
