import { IsArray, IsBoolean, IsOptional, IsString, ValidateNested } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";

export class BulkDistributionUpdateItemDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  @IsBoolean()
  distributed: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  distributedAt?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}

export class BulkUpdateDistributionDto {
  @ApiProperty({ type: [BulkDistributionUpdateItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BulkDistributionUpdateItemDto)
  updates: BulkDistributionUpdateItemDto[];
}
