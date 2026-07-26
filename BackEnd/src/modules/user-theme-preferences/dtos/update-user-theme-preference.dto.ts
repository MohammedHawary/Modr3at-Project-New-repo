import { IsObject, IsOptional } from "class-validator";
import { ApiPropertyOptional } from "@nestjs/swagger";

export class UpdateUserThemePreferenceDto {
  @ApiPropertyOptional({
    example: { light: { primary: "#4a7c3f" }, dark: { primary: "#d4a520" } },
    description: "Partial theme colors (light and/or dark mode)",
  })
  @IsOptional()
  @IsObject()
  colors?: Record<string, unknown>;

  @ApiPropertyOptional({
    example: { borderRadius: 8, fontSizeBase: 16 },
    description: "Partial design tokens",
  })
  @IsOptional()
  @IsObject()
  designTokens?: Record<string, unknown>;
}
