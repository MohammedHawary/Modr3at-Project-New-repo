import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class UnitSubUnitResponseDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  unitId: number;

  @ApiProperty()
  name: string;

  @ApiProperty({ enum: ["PLATOON", "COMPANY", "BATTALION", "BRIGADE", "DIVISION", "SPECIAL"] })
  type: string;

  @ApiPropertyOptional()
  commander?: string | null;

  @ApiPropertyOptional()
  description?: string | null;

  @ApiProperty()
  createdAt: Date;
}

export class UnitResponseDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  name: string;

  @ApiPropertyOptional()
  commander?: string | null;

  @ApiPropertyOptional()
  description?: string | null;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty({ type: [UnitSubUnitResponseDto] })
  subUnits: UnitSubUnitResponseDto[];
}
