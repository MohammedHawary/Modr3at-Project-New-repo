import { Injectable } from "@nestjs/common";
import { CacheService } from "@/common/cache/cache.service.js";
import { SiteContent } from "@/generated/prisma/client.js";
import { SiteContentRepository } from "./site-content.repository.js";
import { UpdateSiteContentDto } from "./dtos/site-content.dto.js";
import { SiteContentResponseDto } from "./dtos/site-content-response.dto.js";
import { DEFAULT_SITE_CONTENT } from "./types/site-content.types.js";

const CACHE_KEY = "site-content";

@Injectable()
export class SiteContentService {
  constructor(
    private readonly repository: SiteContentRepository,
    private readonly cache: CacheService,
  ) {}

  async get(): Promise<SiteContentResponseDto> {
    const cached = await this.cache.get<SiteContentResponseDto>(CACHE_KEY);
    if (cached) return cached;

    let result = await this.repository.findFirst({});
    if (!result) {
      result = await this.repository.upsert(
        DEFAULT_SITE_CONTENT as unknown as Record<string, unknown>,
      );
    }

    await this.cache.set(CACHE_KEY, result);
    return result as SiteContentResponseDto;
  }

  async update(dto: UpdateSiteContentDto): Promise<SiteContentResponseDto> {
    const existing = (await this.repository.findFirst({})) as SiteContent | null;
    const current = (existing?.content as Record<string, unknown> | undefined) ?? {};
    const merged = { ...current, ...dto };
    const result = await this.repository.upsert(merged);
    await this.cache.del(CACHE_KEY);
    return result as SiteContentResponseDto;
  }

  async reset(): Promise<SiteContentResponseDto> {
    const result = await this.repository.upsert(
      DEFAULT_SITE_CONTENT as unknown as Record<string, unknown>,
    );
    await this.cache.del(CACHE_KEY);
    return result as SiteContentResponseDto;
  }
}
