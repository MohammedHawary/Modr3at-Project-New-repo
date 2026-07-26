import { ApiProperty } from "@nestjs/swagger";

export class UserUnitResponseDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  name: string;
}

export class UserResponseDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  militaryId: string;

  @ApiProperty()
  label: string;

  @ApiProperty()
  role: string;

  @ApiProperty({ enum: ["SYSTEM", "UNIT"] })
  userType: "SYSTEM" | "UNIT";

  @ApiProperty()
  unitId: number | null;

  @ApiProperty({ type: UserUnitResponseDto, nullable: true })
  unit: UserUnitResponseDto | null;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

export class UsersListResponseDto {
  @ApiProperty({ type: [UserResponseDto] })
  users: UserResponseDto[];

  @ApiProperty()
  total: number;
}
