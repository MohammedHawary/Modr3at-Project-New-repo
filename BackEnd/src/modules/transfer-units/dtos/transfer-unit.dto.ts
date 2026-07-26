import { IsString, IsNotEmpty, IsOptional, IsArray, ArrayMinSize } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class CreateTransferUnitDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name: string;
}

export class UpdateTransferUnitDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  name?: string;
}

export class BulkCreateTransferUnitDto {
  @ApiProperty({ type: [String], example: ["Unit 1", "Unit 2", "Unit 3"] })
  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  names!: string[];
}
