import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString, IsEnum } from "class-validator";
import { TransformToEnum } from "@/common/decorators/transform-enum.decorator.js";

export class QueryUserDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ enum: ["SYSTEM", "UNIT"] })
  @TransformToEnum("UserType")
  @IsOptional()
  @IsEnum(["SYSTEM", "UNIT"])
  type?: "SYSTEM" | "UNIT";
}
