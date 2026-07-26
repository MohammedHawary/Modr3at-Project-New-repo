export interface DatabaseConfig {
  DATABASE_URL: string;
}

export interface AppConfig {
  PORT: number;
  NODE_ENV: string;
  API_PREFIX: string;
}

export interface JwtConfig {
  JWT_SECRET: string;
  JWT_EXPIRATION: string;
  JWT_ISSUER?: string;
  JWT_AUDIENCE?: string;
}

export interface SecurityConfig {
  PASSWORD_SALT_ROUNDS: number;
}

export interface LogConfig {
  LOG_LEVEL: string;
  LOG_FORMAT: string;
}

export interface RateLimitConfig {
  RATE_LIMIT_TTL: number;
  RATE_LIMIT_MAX: number;
}

export interface CorsConfig {
  CORS_ORIGIN: string;
}

export interface EnvConfig {
  database: DatabaseConfig;
  app: AppConfig;
  jwt: JwtConfig;
  security: SecurityConfig;
  log: LogConfig;
  rateLimit: RateLimitConfig;
  cors: CorsConfig;
}

export const envConfig: EnvConfig = {
  database: {
    DATABASE_URL: process.env.DATABASE_URL || "",
  },
  app: {
    PORT: parseInt(process.env.PORT || "3000"),
    NODE_ENV: process.env.NODE_ENV || "development",
    API_PREFIX: process.env.API_PREFIX || "/api",
  },
  jwt: {
    JWT_SECRET: process.env.JWT_SECRET || "",
    JWT_EXPIRATION: process.env.JWT_EXPIRATION || "24h",
    JWT_ISSUER: process.env.JWT_ISSUER,
    JWT_AUDIENCE: process.env.JWT_AUDIENCE,
  },
  security: {
    PASSWORD_SALT_ROUNDS: parseInt(process.env.PASSWORD_SALT_ROUNDS || "12"),
  },
  log: {
    LOG_LEVEL: process.env.LOG_LEVEL || "debug",
    LOG_FORMAT: process.env.LOG_FORMAT || "pretty",
  },
  rateLimit: {
    RATE_LIMIT_TTL: parseInt(process.env.RATE_LIMIT_TTL || "60"),
    RATE_LIMIT_MAX: parseInt(process.env.RATE_LIMIT_MAX || "100"),
  },
  cors: {
    CORS_ORIGIN: process.env.CORS_ORIGIN || "",
  },
};
