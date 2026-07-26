import { NestFactory } from "@nestjs/core";
import { NestExpressApplication } from "@nestjs/platform-express";
import {
  BadRequestException,
  ValidationPipe,
  VersioningType,
} from "@nestjs/common";
import winston from "winston";
import { SwaggerModule, DocumentBuilder } from "@nestjs/swagger";
import helmet from "helmet";
import compression from "compression";
import { AppModule } from "@/app.module.js";
import { GlobalExceptionFilter } from "@/common/filters/global-exception.filter.js";
import { GlobalResponseInterceptor } from "@/common/interceptors/global-response.interceptor.js";
import { TranslationService } from "@/common/i18n/translation.service.js";
import { SanitizePipe } from "@/common/pipes/sanitize.pipe.js";
import { resolveBaseUrl } from "@/common/utils/server.utils.js";
import { WINSTON_LOGGER } from "@/common/logging/winston.module.js";
import { PrismaService } from "@/common/db/prisma.service.js";

function normalizeApiPrefix(prefix: string): string {
  const trimmed = prefix.trim();
  const withLeadingSlash = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return withLeadingSlash.replace(/\/v\d+$/i, "");
}

async function bootstrap() {
  const nodeEnv = process.env.NODE_ENV || "development";
  const isProduction = nodeEnv === "production";
  // const corsOrigins = process.env.CORS_ORIGIN
  //   ? process.env.CORS_ORIGIN.split(",").map((o) => o.trim())
  //   : undefined;
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bufferLogs: true,
    cors: {
      origin: "*",
      credentials: true,
      methods: "GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS",
      allowedHeaders: "Content-Type,Authorization",
      preflightContinue: false,
      optionsSuccessStatus: 204,
    },
  });

  app.use(
    helmet({
      hidePoweredBy: true,
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
      crossOriginResourcePolicy: false,
      crossOriginOpenerPolicy: false,
      originAgentCluster: false,
      xContentTypeOptions: true,
    }),
  );
  app.use(
    compression({
      threshold: 1024, // Compress responses > 1KB
      level: 6, // Balanced compression (0-9)
    }),
  );
  app.useBodyParser("json", { limit: "100mb" });
  const configuredApiPrefix = process.env.API_PREFIX || "/api";
  const apiPrefix = normalizeApiPrefix(configuredApiPrefix);
  app.setGlobalPrefix(apiPrefix);
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: "1",
  });

  app.useGlobalPipes(
    new SanitizePipe(),
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
      exceptionFactory: (errors) => {
        const messages = errors.map((error) => {
          const constraints = error.constraints;
          if (constraints) {
            const firstError = Object.values(constraints)[0];
            return firstError;
          }
          return "Validation error";
        });
        return new BadRequestException(messages[0]);
      },
    }),
  );

  const translationService = app.get(TranslationService);
  const winstonLogger = app.get<winston.Logger>(WINSTON_LOGGER);
  app.useGlobalFilters(
    new GlobalExceptionFilter(translationService, winstonLogger),
  );
  app.useGlobalInterceptors(
    new GlobalResponseInterceptor(translationService, winstonLogger),
  );

  const enableSwagger =
    (isProduction && process.env.ENABLE_SWAGGER === "true") || !isProduction;

  const logger = app.get<winston.Logger>(WINSTON_LOGGER);

  if (configuredApiPrefix !== apiPrefix) {
    logger.warn(
      `API_PREFIX "${configuredApiPrefix}" contains a version segment. Using "${apiPrefix}" and Nest URI versioning instead.`,
      { context: "Bootstrap", configuredApiPrefix, apiPrefix },
    );
  }

  const port = process.env.PORT ?? 3000;

  if (enableSwagger) {
    const swaggerPath = "docs";
    const config = new DocumentBuilder()
      .setTitle("Manzomet Modr3at")
      .setDescription("Military Unit Management System API")
      .setVersion("1.0")
      .addBearerAuth({
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        in: "header",
        name: "Authorization",
        description: "Enter JWT token in the format: Bearer <token>",
      })
      .addServer(
        `${process.env.BASE_URL || `http://localhost:${port}`}`,
        "Production server",
      )
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup(swaggerPath, app, document, {
      useGlobalPrefix: true,
    });
  }

  await app.listen(port, "0.0.0.0");
  const serverUrl = app.getHttpServer().address();
  const listenAddr =
    typeof serverUrl === "object" ? serverUrl?.address : "unknown";

  const baseUrl = resolveBaseUrl(process.env.BASE_URL, port);
  const docsUrl = `${baseUrl}${apiPrefix}/docs`;

  logger.info(`Server running: ${baseUrl}`, {
    context: "Bootstrap",
    baseUrl,
    listenAddr,
  });
  if (enableSwagger) {
    logger.info(`API docs available: ${docsUrl}`, {
      context: "Bootstrap",
      docsUrl,
    });
  } else {
    logger.info("API docs disabled", { context: "Bootstrap" });
  }

  const gracefulShutdown = async (signal: string) => {
    logger.info(`Received ${signal}, starting graceful shutdown...`, {
      context: "Shutdown",
    });

    await app.close();

    try {
      const prismaService = app.get(PrismaService);
      await prismaService.$disconnect();
      logger.info("Database connections closed", { context: "Shutdown" });
    } catch (error) {
      logger.error("Error closing database connections", {
        context: "Shutdown",
        error,
      });
    }

    logger.info("Graceful shutdown completed", { context: "Shutdown" });
    process.exit(0);
  };

  process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
  process.on("SIGINT", () => gracefulShutdown("SIGINT"));
}

void bootstrap();
