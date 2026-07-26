import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";

export class QueryWeaponDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  search?: string;
}
