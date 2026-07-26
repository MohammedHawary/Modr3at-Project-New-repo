import { ApiProperty } from "@nestjs/swagger";
import { IsString, IsNotEmpty } from "class-validator";

export class VerifyLoginDto {
  @ApiProperty({ description: "Military ID" })
  @IsString()
  @IsNotEmpty()
  militaryId: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  password: string;
}
