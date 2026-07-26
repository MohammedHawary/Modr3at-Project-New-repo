import { ApiPropertyOptional } from "@nestjs/swagger";
import { SubUnitType } from "@/generated/prisma/client.js";
import { IsEnum, IsOptional, IsString } from "class-validator";
import { TransformToEnum } from "@/common/decorators/transform-enum.decorator.js";

export class UpdateSubUnitDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({
    enum: ["PLATOON", "COMPANY", "BATTALION", "BRIGADE", "DIVISION", "SPECIAL"],
  })
  @TransformToEnum("SubUnitType")
  @IsEnum(SubUnitType)
  @IsOptional()
  type?: SubUnitType;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  commander?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  description?: string;
}
