import { randomUUID } from "node:crypto";
import path from "node:path";
import winston from "winston";
import "winston-daily-rotate-file";

const requestIdHeader = "x-request-id";

type RequestUser = {
  user?: {
    id?: number;
  };
};

type RequestWithIP = RequestUser & {
  ip?: string;
};

function createDailyRotateTransport(logFile: string, maxFiles: number) {
  const logDir = path.dirname(logFile);
  const baseName = path.basename(logFile, path.extname(logFile));
  return new winston.transports.DailyRotateFile({
    filename: path.join(logDir, `${baseName}-%DATE%.log`),
    datePattern: "YYYY-MM-DD",
    maxFiles: maxFiles,
    zippedArchive: true,
  });
}

const nestLikeFormat = winston.format.combine(
  winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss.SSS" }),
  winston.format.colorize({ level: true, message: false }),
  winston.format.printf(({ timestamp, level, message, context, ...rest }) => {
    const nestColor = "\x1b[36m";
    const contextColor = "\x1b[33m";
    const reset = "\x1b[0m";
    const metaColor = "\x1b[90m";

    let log = `${nestColor}[Nest]${reset} ${timestamp} ${level}`;
    if (context) log += ` ${contextColor}[${context}]${reset}`;
    log += `\n  ${message}`;

    if (rest.err) {
      const err = rest.err as { message?: string; stack?: string };
      log += `\n${metaColor}${err.stack || err.message}${reset}`;
    }

    const metaKeys = Object.keys(rest).filter((k) => k !== "err" && k !== "requestId");
    if (metaKeys.length > 0) {
      log += `\n${metaColor}  Meta:${reset}`;
      for (const key of metaKeys) {
        log += `\n    ${metaColor}${key}:${reset} ${JSON.stringify(rest[key])}`;
      }
    }

    return log + "\n";
  }),
);

const jsonFormat = winston.format.combine(winston.format.timestamp(), winston.format.json());

export async function buildWinstonLoggerConfig() {
  const isProduction = process.env.NODE_ENV === "production";
  const logLevel = process.env.LOG_LEVEL ?? (isProduction ? "info" : "debug");
  const parsedLogMaxFiles = Number.parseInt(process.env.LOG_MAX_FILES ?? "7", 10);
  const logMaxFiles =
    Number.isFinite(parsedLogMaxFiles) && parsedLogMaxFiles > 0 ? parsedLogMaxFiles : 7;

  const useJsonFormat = process.env.LOG_JSON_CONSOLE === "true";

  const logDir = process.env.LOG_DIR ?? "logs";
  const appLogFile = path.join(process.cwd(), logDir, "app.log");

  const transports: winston.transport[] = [
    new winston.transports.Console({
      level: logLevel,
      format: useJsonFormat ? jsonFormat : nestLikeFormat,
    }),
    createDailyRotateTransport(appLogFile, logMaxFiles),
  ];

  const customLevels = {
    levels: {
      fatal: 0,
      error: 1,
      warn: 2,
      info: 3,
      debug: 4,
      trace: 5,
    },
  };

  return {
    levels: customLevels.levels,
    level: logLevel,
    transports,
    format: useJsonFormat ? jsonFormat : nestLikeFormat,
    defaultMeta: {},
    exitOnError: false,
  };
}

export function createRequestIdMiddleware() {
  return (
    req: Request & RequestWithIP,
    res: { setHeader: (name: string, value: string) => void },
    next: () => void,
  ) => {
    const existing = req.headers[requestIdHeader] as string | undefined;
    const reqId = existing ?? randomUUID();
    (req as unknown as Record<string, unknown>).id = reqId;
    res.setHeader(requestIdHeader, reqId);
    next();
  };
}
