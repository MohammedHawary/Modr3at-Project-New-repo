import { Global, Module } from "@nestjs/common";
import { AuditEventHandler } from "./handlers/audit.event-handler.js";
import { CacheInvalidationEventHandler } from "./handlers/cache-invalidation.event-handler.js";

@Global()
@Module({
  providers: [AuditEventHandler, CacheInvalidationEventHandler],
  exports: [AuditEventHandler, CacheInvalidationEventHandler],
})
export class EventHandlersModule {}
