import { Injectable, NotFoundException, BadRequestException } from "@nestjs/common";
import { CacheService } from "@/common/cache/cache.service.js";
import { ThemeColor } from "@/generated/prisma/client.js";
import { ThemeColorsRepository } from "./theme-colors.repository.js";
import { UpdateThemeColorDto } from "./dtos/theme-color.dto.js";
import { ThemeColorResponseDto } from "./dtos/theme-color-response.dto.js";
import { DEFAULT_GLOBAL_THEME, THEME_TEMPLATES } from "./types/theme.types.js";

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

const CACHE_KEY = "theme-colors";

@Injectable()
export class ThemeColorsService {
  constructor(
    private readonly repository: ThemeColorsRepository,
    private readonly cache: CacheService,
  ) {}

  async get(): Promise<ThemeColorResponseDto> {
    const cached = await this.cache.get<ThemeColorResponseDto>(CACHE_KEY);
    if (cached) return cached;

    let result = await this.repository.findFirst({});
    if (!result) {
      result = await this.repository.upsertRecord(DEFAULT_GLOBAL_THEME);
    }

    const formatted = this.formatResponse(result);
    await this.cache.set(CACHE_KEY, formatted);
    return formatted;
  }

  async update(dto: UpdateThemeColorDto): Promise<ThemeColorResponseDto> {
    this.validateDto(dto);

    const existing = (await this.repository.findFirst({})) as ThemeColor | null;
    const stored = (existing?.colors ?? {}) as Record<string, unknown>;

    const merged = this.deepMerge(stored, dto as unknown as Record<string, unknown>);
    const result = await this.repository.upsertRecord(merged);
    await this.cache.del(CACHE_KEY);
    return this.formatResponse(result);
  }

  async reset(): Promise<ThemeColorResponseDto> {
    const result = await this.repository.upsertRecord(DEFAULT_GLOBAL_THEME);
    await this.cache.del(CACHE_KEY);
    return this.formatResponse(result);
  }

  async applyTemplate(templateId: string): Promise<ThemeColorResponseDto> {
    const template = THEME_TEMPLATES[templateId];
    if (!template) {
      throw new NotFoundException(`Template "${templateId}" not found`);
    }

    const merged = this.deepMerge(
      {},
      template as unknown as Record<string, unknown>,
    );
    const result = await this.repository.upsertRecord(merged);
    await this.cache.del(CACHE_KEY);
    return this.formatResponse(result);
  }

  private validateDto(dto: UpdateThemeColorDto): void {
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

  private deepMerge(
    stored: Record<string, unknown>,
    incoming: Record<string, unknown>,
  ): Record<string, unknown> {
    const result: Record<string, unknown> = {};

    for (const key of Object.keys(stored)) {
      if (key === "colors") continue;
      result[key] = stored[key];
    }

    for (const [key, incomingVal] of Object.entries(incoming)) {
      if (key === "colors") {
        if (incomingVal && typeof incomingVal === "object" && !Array.isArray(incomingVal)) {
          const incomingColors = incomingVal as Record<string, unknown>;
          for (const [subKey, subVal] of Object.entries(incomingColors)) {
            if (subVal && typeof subVal === "object" && !Array.isArray(subVal)) {
              const storedSubVal = result[subKey] as Record<string, unknown> | undefined;
              result[subKey] = { ...storedSubVal, ...(subVal as Record<string, unknown>) };
            }
          }
        }
        continue;
      }

      if (incomingVal === null || incomingVal === undefined) continue;

      if (typeof incomingVal === "object" && !Array.isArray(incomingVal)) {
        const storedVal = result[key] as Record<string, unknown> | undefined;
        if (storedVal) {
          result[key] = { ...storedVal, ...(incomingVal as Record<string, unknown>) };
        } else {
          result[key] = incomingVal;
        }
      } else {
        result[key] = incomingVal;
      }
    }

    return result;
  }

  private formatResponse(record: ThemeColor): ThemeColorResponseDto {
    const data = this.normalizeStored(record?.colors as Record<string, unknown> | undefined ?? {});
    return {
      id: record.id,
      colors: {
        light: (data.light ?? {}) as Record<string, unknown>,
        dark: (data.dark ?? {}) as Record<string, unknown>,
      },
      designTokens: (data.designTokens ?? {}) as Record<string, unknown>,
    } as ThemeColorResponseDto;
  }

  private normalizeStored(data: Record<string, unknown>): Record<string, unknown> {
    const nested = data.colors as Record<string, unknown> | undefined;
    if (nested && (nested.light || nested.dark) && !data.light && !data.dark) {
      return nested;
    }
    return data;
  }
}
