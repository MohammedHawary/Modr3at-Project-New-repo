import { ApiProperty } from "@nestjs/swagger";

export class UserThemePreferenceResponseDto {
  @ApiProperty()
  userId: number;

  @ApiProperty({ nullable: true })
  colors: Record<string, unknown> | null;

  @ApiProperty({ nullable: true })
  designTokens: Record<string, unknown> | null;
}
