import { IsString, IsOptional, IsEnum, IsInt } from "class-validator";
import { ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { UserType, UserRole } from "@/generated/prisma/client.js";
import { roles } from "../enums/roles.enum.js";
import { TransformToEnum } from "@/common/decorators/transform-enum.decorator.js";

export class UpdateUserDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  militaryId?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  label?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  password?: string;

  @ApiPropertyOptional({ enum: roles })
  @TransformToEnum("UserRole")
  @IsEnum(UserRole)
  @IsOptional()
  role?: UserRole;

  @ApiPropertyOptional({ enum: ["SYSTEM", "UNIT"] })
  @TransformToEnum("UserType")
  @IsEnum(UserType)
  @IsOptional()
  userType?: UserType;

  @ApiPropertyOptional()
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  unitId?: number;
}
