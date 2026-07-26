import { IsObject, IsOptional, IsString } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class UpdateThemeColorDto {
  @ApiPropertyOptional({ description: "Ignored — always uses id=1" })
  @IsOptional()
  id?: number;

  @ApiPropertyOptional({
    example: { dark: { primary: "#d4a520" } },
    description: "Partial theme colors (light and/or dark mode)",
  })
  @IsOptional()
  @IsObject()
  colors?: Record<string, unknown>;

  @ApiPropertyOptional({
    example: { borderRadius: 14, hoverScale: 1.03 },
    description: "Partial design tokens",
  })
  @IsOptional()
  @IsObject()
  designTokens?: Record<string, unknown>;
}

export class ApplyTemplateDto {
  @ApiProperty({ example: "classic" })
  @IsString()
  templateId: string;
}
