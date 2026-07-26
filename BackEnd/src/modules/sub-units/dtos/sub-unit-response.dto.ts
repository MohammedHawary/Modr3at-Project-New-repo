import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class SubUnitResponseDto {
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

  @ApiPropertyOptional()
  unit?: { id: number; name: string };
}
