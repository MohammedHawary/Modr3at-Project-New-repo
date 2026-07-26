import { ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus } from "@nestjs/common";
import winston from "winston";
import { Response, Request } from "express";
import { Prisma } from "@/generated/prisma/client.js";
import { TranslationService } from "@/common/i18n/translation.service.js";

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  constructor(
    private readonly translationService: TranslationService,
    private readonly logger: winston.Logger,
  ) {}

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request & { user?: { id?: number } }>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = "حدث خطأ داخلي";
    let messageEn = "Internal server error";
    let error = "خطأ داخلي";
    let errorCode = "ERR_001";
    let meta: Record<string, unknown> | undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();
      let originalMessage = "";
      let allMessages: string[] = [];

      if (typeof exceptionResponse === "string") {
        originalMessage = exceptionResponse;
      } else if (typeof exceptionResponse === "object" && exceptionResponse !== null) {
        const responseObj = exceptionResponse as Record<string, unknown>;
        const msg = responseObj.message;
        if (Array.isArray(msg)) {
          allMessages = msg as string[];
          originalMessage = msg[0] as string;
        } else if (typeof msg === "string") {
          originalMessage = msg;
          allMessages = [msg];
        }
        error = (responseObj.error as string) || error;
      }

      if (typeof originalMessage === "string" && originalMessage.length > 0) {
        const translated = this.translationService.translateError(originalMessage);
        message = translated.message;
        messageEn = originalMessage;
        errorCode = translated.code;
        if (allMessages.length > 1) {
          message = `${translated.message} (و ${allMessages.length - 1} أخطاء أخرى)`;
          messageEn = `${originalMessage} (and ${allMessages.length - 1} other errors)`;
        }
      } else {
        message = "بيانات غير صالحة";
        messageEn = "Invalid data";
        errorCode = "ERR_002";
      }

      if (status === HttpStatus.FORBIDDEN) {
        switch (originalMessage) {
          case "Unit access required":
            errorCode = "ERR_FORBIDDEN_002";
            message = "الوصول للوحدة مطلوب";
            messageEn = "Unit access required";
            error = "غير مصرح";
            break;
          case "Cross-unit access is not allowed":
            errorCode = "ERR_FORBIDDEN_003";
            message = "الوصول عبر الوحدات غير مسموح";
            messageEn = "Cross-unit access is not allowed";
            error = "غير مصرح";
            break;
          case "Read-only access - write operations not allowed":
            errorCode = "ERR_FORBIDDEN_004";
            message = "صلاحية القراءة فقط - العمليات غير مسموحة";
            messageEn = "Read-only access - write operations not allowed";
            error = "غير مصرح";
            break;
          default:
            errorCode = "ERR_FORBIDDEN_001";
            message = "غير مصرح بالوصول";
            messageEn = "Forbidden resource";
            error = "غير مصرح";
        }
      } else if (status === HttpStatus.UNAUTHORIZED) {
        switch (originalMessage) {
          case "Token has been invalidated":
            errorCode = "ERR_AUTH_007";
            message = "تم إبطال الرمز المميز";
            messageEn = "Token has been invalidated";
            error = "غير مصرح";
            break;
          case "Token has expired":
            errorCode = "ERR_AUTH_008";
            message = "انتهت صلاحية الرمز المميز";
            messageEn = "Token has expired";
            error = "غير مصرح";
            break;
          case "Invalid token":
            errorCode = "ERR_AUTH_006";
            message = "الرمز المميز غير صالح";
            messageEn = "Invalid token";
            error = "غير مصرح";
            break;
          case "Invalid credentials":
            errorCode = "ERR_AUTH_001";
            message = "بيانات الاعتماد غير صحيحة";
            messageEn = "Invalid credentials";
            error = "غير مصرح";
            break;
        }
      }
    } else if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      status = HttpStatus.BAD_REQUEST;
      error = "خطأ في قاعدة البيانات";

      const prismaMessages: Record<string, { code: string; ar: string; en: string }> = {
        P2000: {
          code: "ERR_DB_001",
          ar: "قيمة طويلة جداً للعمود",
          en: "Value too long for column",
        },
        P2001: {
          code: "ERR_DB_002",
          ar: "السجل غير موجود",
          en: "Record does not exist",
        },
        P2002: {
          code: "ERR_DB_003",
          ar: "انتهاك القيد الفريد",
          en: "Unique constraint violation",
        },
        P2003: {
          code: "ERR_DB_004",
          ar: "فشل مفتاح أجنبي",
          en: "Foreign key constraint failed",
        },
        P2004: {
          code: "ERR_DB_005",
          ar: "انتهاك القيد",
          en: "Constraint violation",
        },
        P2005: {
          code: "ERR_DB_006",
          ar: "قيمة غير صالحة للحقل",
          en: "Invalid value for field",
        },
        P2006: {
          code: "ERR_DB_007",
          ar: "حقل مطلوب مفقود",
          en: "Required field is missing",
        },
        P2007: {
          code: "ERR_DB_008",
          ar: "نوع بيانات غير صالح",
          en: "Invalid data type",
        },
        P2011: {
          code: "ERR_DB_009",
          ar: "انتهاك_relation constraint",
          en: "Relation constraint violation",
        },
        P2012: {
          code: "ERR_DB_010",
          ar: "relation مطلوب مفقود",
          en: "Required relation missing",
        },
        P2013: {
          code: "ERR_DB_011",
          ar: "argument مطلوب مفقود",
          en: "Required argument missing",
        },
        P2014: {
          code: "ERR_DB_012",
          ar: "انتهاك relation",
          en: "Relation violation",
        },
        P2015: {
          code: "ERR_DB_013",
          ar: "السجل المرتبط غير موجود",
          en: "Related record not found",
        },
        P2016: {
          code: "ERR_DB_014",
          ar: "خطأ في تفسير الاستعلام",
          en: "Query interpretation error",
        },
        P2017: {
          code: "ERR_DB_015",
          ar: "خطأ في connection relation",
          en: "Connection relation error",
        },
        P2018: {
          code: "ERR_DB_016",
          ar: "سجل مرتبط مطلوب غير موجود",
          en: "Required related record not found",
        },
        P2019: { code: "ERR_DB_017", ar: "خطأ في المدخلات", en: "Input error" },
        P2020: {
          code: "ERR_DB_018",
          ar: "قيمة خارج النطاق",
          en: "Value out of range",
        },
        P2021: {
          code: "ERR_DB_019",
          ar: "الجدول غير موجود",
          en: "Table does not exist",
        },
        P2022: {
          code: "ERR_DB_020",
          ar: "العمود غير موجود",
          en: "Column does not exist",
        },
        P2023: {
          code: "ERR_DB_021",
          ar: "بيانات عمود غير متناسقة",
          en: "Inconsistent column data",
        },
        P2024: {
          code: "ERR_DB_022",
          ar: "انتهت مهلة المعاملة",
          en: "Transaction timeout",
        },
        P2025: {
          code: "ERR_DB_023",
          ar: "فشلت العملية - السجل غير موجود",
          en: "Operation failed - record does not exist",
        },
        P2026: {
          code: "ERR_DB_024",
          ar: "خطأ في محرك الاستعلام",
          en: "Query engine error",
        },
        P2027: {
          code: "ERR_DB_025",
          ar: "عمليات كتابة متعددة",
          en: "Multiple write operations",
        },
      };

      switch (exception.code) {
        case "P2003":
        case "P2015":
          errorCode = "ERR_NOT_FOUND_003";
          message = "الفصيلة غير موجودة";
          messageEn = "Sub-unit not found";
          break;
        default:
          if (prismaMessages[exception.code]) {
            errorCode = prismaMessages[exception.code].code;
            message = prismaMessages[exception.code].ar;
            messageEn = prismaMessages[exception.code].en;
          }
      }

      switch (exception.code) {
        case "P2021":
          meta = { table: exception.meta?.modelName };
          break;
        case "P2022":
          meta = {
            column: exception.meta?.column,
            table: exception.meta?.modelName,
          };
          break;
        case "P2023":
          meta = {
            model: exception.meta?.modelName,
            message: exception.meta?.message,
          };
          break;
      }
    } else if (exception instanceof Prisma.PrismaClientUnknownRequestError) {
      status = HttpStatus.BAD_REQUEST;
      errorCode = "ERR_DB_026";
      message = "خطأ غير معروف في قاعدة البيانات";
      messageEn = "Unknown database error";
      error = "خطأ في قاعدة البيانات";
    } else if (exception instanceof Prisma.PrismaClientInitializationError) {
      status = HttpStatus.SERVICE_UNAVAILABLE;
      errorCode = "ERR_DB_027";
      message = "فشل الاتصال بقاعدة البيانات";
      messageEn = "Database connection failed";
      error = "خطأ في قاعدة البيانات";
    } else if (exception instanceof Prisma.PrismaClientRustPanicError) {
      status = HttpStatus.INTERNAL_SERVER_ERROR;
      errorCode = "ERR_DB_028";
      message = "انهيار عميل قاعدة البيانات";
      messageEn = "Database client crashed";
      error = "خطأ في قاعدة البيانات";
    } else if (exception instanceof Prisma.PrismaClientValidationError) {
      status = HttpStatus.BAD_REQUEST;
      errorCode = "ERR_VALIDATION_001";
      message = "بيانات غير صالحة";
      messageEn = "Invalid data";
      error = "خطأ في التحقق";
    } else if (exception instanceof Error) {
      status = HttpStatus.INTERNAL_SERVER_ERROR;
      errorCode = "ERR_001";
      message = "حدث خطأ داخلي";
      messageEn = "Internal server error";
      error = "خطأ داخلي";
    }

    const extraFields =
      exception instanceof HttpException &&
      typeof exception.getResponse() === "object" &&
      exception.getResponse() !== null
        ? Object.fromEntries(
            Object.entries(exception.getResponse() as Record<string, unknown>).filter(
              ([key]) => !["statusCode", "message", "error"].includes(key),
            ),
          )
        : {};

    const errorResponse = {
      statusCode: status,
      errorCode,
      error,
      message,
      messageEn,
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
      ...(meta && { meta }),
      ...extraFields,
    };

    const normalizedPath = request.url.toLowerCase();
    const shouldIgnoreNoisyRequest = request.method === "GET" && normalizedPath === "/favicon.ico";

    if (!shouldIgnoreNoisyRequest) {
      this.logger.error("Unhandled exception", {
        context: GlobalExceptionFilter.name,
        method: request.method,
        path: request.url,
        statusCode: status,
        userId: request.user?.id ?? null,
        message,
        err:
          exception instanceof Error
            ? {
                message: exception.message,
                stack: exception.stack,
                ...(exception instanceof Prisma.PrismaClientKnownRequestError
                  ? { prismaCode: exception.code, prismaMeta: exception.meta }
                  : {}),
              }
            : exception,
      });
    }

    response.status(status).json(errorResponse);
  }
}
