import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsString, IsNotEmpty, IsOptional, IsEnum, IsInt } from "class-validator";
import { UserRole } from "@/generated/prisma/client.js";
import { roles } from "../enums/roles.enum.js";
import { TransformToEnum } from "@/common/decorators/transform-enum.decorator.js";

export class ManageUnitUserDto {
  @ApiProperty({ enum: ["create", "update", "delete"] })
  @IsString()
  @IsNotEmpty()
  action: "create" | "update" | "delete";

  @ApiProperty({ required: false })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  id?: number;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  militaryId?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  password?: string;

  @ApiProperty({ enum: roles, required: false })
  @TransformToEnum("UserRole")
  @IsEnum(UserRole)
  @IsOptional()
  role?: UserRole;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  label?: string;

  @ApiProperty({ required: false })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  unitId?: number;
}
