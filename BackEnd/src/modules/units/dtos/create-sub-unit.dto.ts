import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { SubUnitType } from "@/generated/prisma/client.js";
import { IsEnum, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { TransformToEnum } from "@/common/decorators/transform-enum.decorator.js";

export class CreateUnitSubUnitDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    enum: ["PLATOON", "COMPANY", "BATTALION", "BRIGADE", "DIVISION", "SPECIAL"],
    default: "PLATOON",
  })
  @TransformToEnum("SubUnitType")
  @IsEnum(SubUnitType)
  type: SubUnitType;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  commander?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  description?: string;
}
