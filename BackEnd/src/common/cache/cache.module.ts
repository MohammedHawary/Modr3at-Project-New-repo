import { Module, Global } from "@nestjs/common";
import { CacheModule as NestCacheModule } from "@nestjs/cache-manager";
import { CacheService } from "./cache.service.js";
import { InvalidationService } from "./invalidation.service.js";

@Global()
@Module({
  imports: [
    NestCacheModule.register({
      isGlobal: true,
      ttl: 86400000,
      max: 1000,
    }),
  ],
  providers: [CacheService, InvalidationService],
  exports: [CacheService, InvalidationService, NestCacheModule],
})
export class CacheModule {}
