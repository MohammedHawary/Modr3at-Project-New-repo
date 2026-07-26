import { Injectable, BadRequestException } from "@nestjs/common";
import { UserThemePreferenceRepository } from "./user-theme-preferences.repository.js";
import { UpdateUserThemePreferenceDto } from "./dtos/update-user-theme-preference.dto.js";
import { UserThemePreferenceResponseDto } from "./dtos/user-theme-preference-response.dto.js";

const HEX_REGEX = /^#[0-9a-fA-F]{6}$/;
const TOKEN_RANGES: Record<string, { min: number; max: number }> = {
  fontSizeBase: { min: 12, max: 22 },
  fontSizeHeading: { min: 16, max: 40 },
  fontSizeSmall: { min: 10, max: 16 },
  fontWeightBody: { min: 300, max: 700 },
  fontWeightHeading: { min: 400, max: 900 },
  borderRadius: { min: 0, max: 24 },
  buttonRadius: { min: 0, max: 24 },
  cardRadius: { min: 0, max: 32 },
  hoverOpacity: { min: 0.5, max: 1 },
  hoverScale: { min: 1, max: 1.15 },
  shadowIntensity: { min: 0, max: 1 },
  letterSpacing: { min: -5, max: 15 },
  lineHeight: { min: 1.2, max: 2.2 },
};

@Injectable()
export class UserThemePreferenceService {
  constructor(
    private readonly repository: UserThemePreferenceRepository,
  ) {}

  async get(userId: number): Promise<UserThemePreferenceResponseDto> {
    const result = await this.repository.findFirst({ where: { userId } });
    if (!result) {
      return { userId, colors: null, designTokens: null };
    }
    return {
      userId: result.userId,
      colors: (result.colors as Record<string, unknown> | null) ?? null,
      designTokens: (result.designTokens as Record<string, unknown> | null) ?? null,
    };
  }

  async update(
    userId: number,
    dto: UpdateUserThemePreferenceDto,
  ): Promise<UserThemePreferenceResponseDto> {
    this.validateDto(dto);

    const existing = await this.repository.findFirst({ where: { userId } });
    const currentColors = (existing?.colors as Record<string, unknown> | null) ?? undefined;
    const currentTokens =
      (existing?.designTokens as Record<string, unknown> | null) ?? undefined;

    const mergedColors = dto.colors
      ? { ...currentColors, ...dto.colors }
      : currentColors;
    const mergedTokens = dto.designTokens
      ? { ...currentTokens, ...dto.designTokens }
      : currentTokens;

    const result = await this.repository.upsert(userId, {
      ...(mergedColors !== undefined && { colors: mergedColors }),
      ...(mergedTokens !== undefined && { designTokens: mergedTokens }),
    });

    return {
      userId: result.userId,
      colors: (result.colors as Record<string, unknown> | null) ?? null,
      designTokens: (result.designTokens as Record<string, unknown> | null) ?? null,
    };
  }

  private validateDto(dto: UpdateUserThemePreferenceDto): void {
    if (dto.colors) {
      const colors = dto.colors as Record<string, unknown>;
      for (const [modeName, modeColors] of Object.entries(colors)) {
        if (modeColors && typeof modeColors === "object") {
          for (const [key, value] of Object.entries(modeColors as Record<string, unknown>)) {
            if (typeof value === "string" && !HEX_REGEX.test(value)) {
              throw new BadRequestException(
                `Invalid hex color in ${modeName}.${key}: "${value}". Must be #RRGGBB format`,
              );
            }
          }
        }
      }
    }

    if (dto.designTokens) {
      const tokens = dto.designTokens as Record<string, unknown>;
      for (const [key, value] of Object.entries(tokens)) {
        const range = TOKEN_RANGES[key];
        if (range) {
          if (typeof value !== "number" || value < range.min || value > range.max) {
            throw new BadRequestException(
              `Invalid value for ${key}: ${value}. Must be a number between ${range.min} and ${range.max}`,
            );
          }
        }
      }
    }
  }

  async delete(userId: number): Promise<void> {
    await this.repository.delete({ where: { userId } });
  }

  async deleteColors(userId: number): Promise<UserThemePreferenceResponseDto> {
    const existing = await this.repository.findFirst({ where: { userId } });
    if (!existing) {
      return { userId, colors: null, designTokens: null };
    }
    const result = await this.repository.upsert(userId, {
      colors: undefined,
      designTokens:
        (existing.designTokens as Record<string, unknown>) ?? undefined,
    });
    return {
      userId: result.userId,
      colors: null,
      designTokens: (result.designTokens as Record<string, unknown> | null) ?? null,
    };
  }

  async deleteTokens(userId: number): Promise<UserThemePreferenceResponseDto> {
    const existing = await this.repository.findFirst({ where: { userId } });
    if (!existing) {
      return { userId, colors: null, designTokens: null };
    }
    const result = await this.repository.upsert(userId, {
      colors: (existing.colors as Record<string, unknown>) ?? undefined,
      designTokens: undefined,
    });
    return {
      userId: result.userId,
      colors: (result.colors as Record<string, unknown> | null) ?? null,
      designTokens: null,
    };
  }
}
