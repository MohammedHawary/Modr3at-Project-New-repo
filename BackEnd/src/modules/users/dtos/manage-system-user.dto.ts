import { ApiProperty } from "@nestjs/swagger";
import { IsString, IsNotEmpty, IsOptional, IsEnum } from "class-validator";
import { UserRole } from "@/generated/prisma/client.js";
import { roles } from "../enums/roles.enum.js";
import { TransformToEnum } from "@/common/decorators/transform-enum.decorator.js";

export class ManageSystemUserDto {
  @ApiProperty({ enum: ["create", "update", "delete"] })
  @IsString()
  @IsNotEmpty()
  action: "create" | "update" | "delete";

  @ApiProperty({ required: false })
  @IsString()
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
}
