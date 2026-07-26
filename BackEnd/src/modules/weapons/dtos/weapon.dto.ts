import { IsString, IsNotEmpty, IsOptional } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class CreateWeaponDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name: string;
}

export class UpdateWeaponDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  name?: string;
}
