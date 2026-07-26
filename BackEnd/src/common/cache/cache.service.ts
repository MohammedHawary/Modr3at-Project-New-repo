import { Injectable, OnModuleDestroy, Inject, Logger } from "@nestjs/common";
import { CACHE_MANAGER } from "@nestjs/cache-manager";
import type { Cache } from "cache-manager";

interface CacheOptions {
  ttl?: number;
}

@Injectable()
export class CacheService implements OnModuleDestroy {
  private readonly logger = new Logger(CacheService.name);

  constructor(@Inject(CACHE_MANAGER) private readonly cacheManager: Cache) {}

  async onModuleDestroy() {
    try {
      const store = (this.cacheManager as unknown as { store?: unknown }).store;
      if (store && typeof (store as { reset?: () => Promise<void> }).reset === "function") {
        await (store as { reset: () => Promise<void> }).reset();
      }
    } catch (error) {
      this.logger.warn("Failed to reset cache on shutdown", error);
    }
  }

  async get<T>(key: string): Promise<T | undefined> {
    try {
      return await this.cacheManager.get<T>(key);
    } catch {
      return undefined;
    }
  }

  async set(key: string, value: unknown, options?: CacheOptions): Promise<void> {
    try {
      const ttl = options?.ttl ? Math.floor(options.ttl / 1000) : undefined;
      await this.cacheManager.set(key, value, ttl);
    } catch (error) {
      this.logger.warn(`Failed to set cache key: ${key}`, error);
    }
  }

  async del(key: string): Promise<void> {
    try {
      await this.cacheManager.del(key);
    } catch {
      // Ignore errors
    }
  }

  async reset(): Promise<void> {
    try {
      const store = (this.cacheManager as unknown as { store?: unknown }).store;
      if (store && typeof (store as { reset?: () => Promise<void> }).reset === "function") {
        await (store as { reset: () => Promise<void> }).reset();
      }
    } catch {
      // Ignore errors
    }
  }

  async keys(pattern?: string): Promise<string[]> {
    try {
      const store = (
        this.cacheManager as unknown as {
          store?: { keys?: (pattern?: string) => Promise<string[]> };
        }
      ).store;
      if (store?.keys) {
        return await store.keys(pattern);
      }
    } catch {
      // Ignore errors
    }
    return [];
  }

  async delByPattern(pattern: string): Promise<number> {
    const allKeys = await this.keys();
    if (!allKeys) return 0;

    const regex = new RegExp(pattern);
    const matchingKeys = allKeys.filter((key) => regex.test(key));

    for (const key of matchingKeys) {
      await this.del(key);
    }

    return matchingKeys.length;
  }

  async delByPrefix(prefix: string): Promise<number> {
    return this.delByPattern(`^${prefix}.*`);
  }
}
