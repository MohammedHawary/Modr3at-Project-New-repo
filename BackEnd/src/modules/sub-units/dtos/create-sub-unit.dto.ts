import { IsString, IsNotEmpty, IsOptional, IsEnum, IsNumber } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { SubUnitType } from "@/generated/prisma/client.js";
import { TransformToEnum } from "@/common/decorators/transform-enum.decorator.js";

export class CreateSubUnitDto {
  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  unitId: number;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({ enum: SubUnitType })
  @TransformToEnum("SubUnitType")
  @IsOptional()
  @IsEnum(SubUnitType)
  type?: SubUnitType;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  commander?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;
}
