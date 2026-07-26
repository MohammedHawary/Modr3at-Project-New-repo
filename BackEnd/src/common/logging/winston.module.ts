import { Module, Global } from "@nestjs/common";
import winston from "winston";
import { buildWinstonLoggerConfig } from "./winston-logger.config.js";

export const WINSTON_LOGGER = "WINSTON_LOGGER";

@Global()
@Module({
  providers: [
    {
      provide: WINSTON_LOGGER,
      useFactory: async () => {
        const config = await buildWinstonLoggerConfig();
        const logger = winston.createLogger(config);
        return logger;
      },
    },
  ],
  exports: [WINSTON_LOGGER],
})
export class WinstonModule {}
