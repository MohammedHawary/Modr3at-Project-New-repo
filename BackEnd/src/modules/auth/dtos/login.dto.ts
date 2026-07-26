import { IsString, IsNotEmpty } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class LoginDto {
  @ApiProperty({ description: "Username", default: "admin" })
  @IsString()
  @IsNotEmpty()
  username: string;

  @ApiProperty({ description: "Password", default: "admin" })
  @IsString()
  @IsNotEmpty()
  password: string;
}
