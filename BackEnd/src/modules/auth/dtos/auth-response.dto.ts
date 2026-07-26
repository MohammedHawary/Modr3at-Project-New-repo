import { ApiProperty } from "@nestjs/swagger";

export class AuthUserUnitResponseDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  name: string;
}

export class AuthenticatedUserResponseDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  label: string;

  @ApiProperty()
  role: string;

  @ApiProperty()
  unitId: number | null;

  @ApiProperty({ type: AuthUserUnitResponseDto, nullable: true })
  unit: AuthUserUnitResponseDto | null;
}

export class AuthResponseDto {
  @ApiProperty()
  accessToken: string;

  @ApiProperty({ enum: ["SYSTEM", "UNIT"] })
  userType: "SYSTEM" | "UNIT";

  @ApiProperty({ type: AuthenticatedUserResponseDto })
  user: AuthenticatedUserResponseDto;
}
