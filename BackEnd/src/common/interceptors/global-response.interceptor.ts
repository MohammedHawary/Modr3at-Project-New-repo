import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from "@nestjs/common";
import winston from "winston";
import { Observable } from "rxjs";
import { map, tap } from "rxjs/operators";
import { Request, Response } from "express";
import { TranslationService } from "@/common/i18n/translation.service.js";
import { enrichEnumLabels } from "@/common/i18n/enum-translations.js";

export interface ResponseWrapper<T> {
  data: T;
  timestamp: string;
  path: string;
  method: string;
  duration: number;
}

@Injectable()
export class GlobalResponseInterceptor<T> implements NestInterceptor<T, T> {
  constructor(
    private readonly translationService: TranslationService,
    private readonly logger: winston.Logger,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<T> {
    const request = context.switchToHttp().getRequest<Request & { user?: { id?: number } }>();
    const response = context.switchToHttp().getResponse<Response>();
    const startTime = Date.now();

    return next.handle().pipe(
      map((data) => {
        // Enrich enum fields with Arabic/English labels
        if (data && typeof data === "object" && "success" in data && data.success === true) {
          const existingMessage = (data as { message?: string }).message;
          const existingData = (data as { data?: unknown }).data;

          const enrichedData = enrichEnumLabels(existingData);

          if (existingMessage) {
            const translated = this.translationService.translateSuccess(existingMessage);
            return {
              success: true,
              message: translated?.message ?? existingMessage,
              data: enrichedData ?? null,
            };
          }
          return {
            success: true,
            message: "تم بنجاح",
            data: enrichedData ?? null,
          };
        }
        return enrichEnumLabels(data);
      }),
      tap({
        next: () => {
          const duration = Date.now() - startTime;
          const userId = request.user?.id ?? null;
          const clientIp = request.ip ?? null;

          this.logger.info("Request completed", {
            context: GlobalResponseInterceptor.name,
            method: request.method,
            path: request.url,
            statusCode: response.statusCode,
            duration,
            userId,
            clientIp,
          });
        },
        error: (error) => {
          const duration = Date.now() - startTime;
          const userId = request.user?.id ?? null;
          const clientIp = request.ip ?? null;
          this.logger.error("Request failed", {
            context: GlobalResponseInterceptor.name,
            method: request.method,
            path: request.url,
            duration,
            userId,
            clientIp,
            err: error instanceof Error ? { message: error.message, stack: error.stack } : error,
          });
        },
      }),
    );
  }
}
