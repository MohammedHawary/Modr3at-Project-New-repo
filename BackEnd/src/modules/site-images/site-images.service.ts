import { Injectable } from "@nestjs/common";
import { CacheService } from "@/common/cache/cache.service.js";
import { SiteImages } from "@/generated/prisma/client.js";
import { SiteImagesRepository } from "./site-images.repository.js";
import { UpdateSiteImageDto, UpdateSiteImageGalleryDto } from "./dtos/site-images.dto.js";
import { SiteImageResponseDto } from "./dtos/site-image-response.dto.js";
import { DEFAULT_SITE_IMAGES } from "./types/site-images.types.js";
import { toFullUrl } from "@/common/utils/server.utils.js";

const CACHE_KEY = "site-images";

@Injectable()
export class SiteImagesService {
  constructor(
    private readonly repository: SiteImagesRepository,
    private readonly cache: CacheService,
  ) {}

  async get(): Promise<SiteImageResponseDto> {
    const cached = await this.cache.get<SiteImageResponseDto>(CACHE_KEY);
    if (cached) return cached;

    let result = await this.repository.findFirst({});
    if (!result) {
      result = await this.repository.upsert(
        DEFAULT_SITE_IMAGES as unknown as Record<string, unknown>,
      );
    }

    const filled = this.fillDefaults(result);
    const formatted = this.prefixImageUrls(result.id, filled);
    await this.cache.set(CACHE_KEY, formatted);
    return formatted;
  }

  async update(dto: UpdateSiteImageDto): Promise<SiteImageResponseDto> {
    const existing = (await this.repository.findFirst({})) as SiteImages | null;
    const current = (existing?.images as Record<string, unknown> | undefined) ?? {};
    const merged = { ...current, ...dto };
    const result = await this.repository.upsert(merged);
    await this.cache.del(CACHE_KEY);
    return this.toDto(result);
  }

  async updateGallery(dto: UpdateSiteImageGalleryDto): Promise<SiteImageResponseDto> {
    const existing = (await this.repository.findFirst({})) as SiteImages | null;
    const current = (existing?.images as Record<string, unknown> | undefined) ?? {};
    const merged = { ...current, gallery: dto.gallery };
    const result = await this.repository.upsert(merged);
    await this.cache.del(CACHE_KEY);
    return this.toDto(result);
  }

  async reset(): Promise<SiteImageResponseDto> {
    const result = await this.repository.upsert(
      DEFAULT_SITE_IMAGES as unknown as Record<string, unknown>,
    );
    await this.cache.del(CACHE_KEY);
    return this.toDto(result);
  }

  private fillDefaults(record: SiteImages): Record<string, unknown> {
    const stored = (record?.images ?? {}) as Record<string, unknown>;
    const defaults = DEFAULT_SITE_IMAGES as unknown as Record<string, unknown>;
    const filled: Record<string, unknown> = {};

    for (const key of Object.keys(defaults)) {
      const val = stored[key];
      if (val !== null && val !== undefined) {
        filled[key] = val;
      } else {
        filled[key] = defaults[key];
      }
    }

    return filled;
  }

  private toDto(record: SiteImages): SiteImageResponseDto {
    const filled = this.fillDefaults(record);
    return this.prefixImageUrls(record.id, filled);
  }

  private prefixImageUrls(id: number, images: Record<string, unknown>): SiteImageResponseDto {
    const prefixed: Record<string, unknown> = {};

    for (const [key, val] of Object.entries(images)) {
      if (typeof val === "string") {
        prefixed[key] = toFullUrl(val);
      } else if (Array.isArray(val)) {
        prefixed[key] = val.map((item) =>
          typeof item === "string" ? toFullUrl(item) : item,
        );
      } else {
        prefixed[key] = val;
      }
    }

    return { id, images: prefixed } as SiteImageResponseDto;
  }
}
