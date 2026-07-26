import { ApiProperty } from "@nestjs/swagger";

export class ThemeColorResponseDto {
  @ApiProperty()
  id: number;

  @ApiProperty({ example: { light: { primary: "#4a7c3f" }, dark: { primary: "#4a7c3f" } } })
  colors: Record<string, unknown>;

  @ApiProperty({ example: { fontSizeBase: 16, borderRadius: 8 } })
  designTokens: Record<string, unknown>;
}
