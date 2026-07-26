import { IsString, IsOptional, IsEnum } from "class-validator";
import { ApiPropertyOptional } from "@nestjs/swagger";
import { SecurityStatus } from "@/generated/prisma/client.js";
import { TransformToEnum } from "@/common/decorators/transform-enum.decorator.js";

export class UpdateSecurityRecordDto {
  @ApiPropertyOptional({ enum: SecurityStatus })
  @TransformToEnum("SecurityStatus")
  @IsEnum(SecurityStatus)
  @IsOptional()
  status?: SecurityStatus;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  notes?: string;
}
