import { IsString, IsNotEmpty, IsOptional, IsEnum, IsInt, MinLength } from "class-validator";
import { Type } from "class-transformer";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { UserType, UserRole } from "@/generated/prisma/client.js";
import { roles } from "../enums/roles.enum.js";
import { TransformToEnum } from "@/common/decorators/transform-enum.decorator.js";

export class CreateUserDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  militaryId: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  username: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  label: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  password: string;

  @ApiProperty({ enum: roles })
  @TransformToEnum("UserRole")
  @IsEnum(UserRole)
  role: UserRole;

  @ApiPropertyOptional({ enum: ["SYSTEM", "UNIT"], default: "UNIT" })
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
