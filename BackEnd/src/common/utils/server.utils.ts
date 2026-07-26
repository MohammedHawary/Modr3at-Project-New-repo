export function resolveBaseUrl(baseUrlFromEnv: string | undefined, port: string | number): string {
  if (!baseUrlFromEnv) {
    return `http://localhost:${port}`;
  }

  const trimmed = baseUrlFromEnv.trim().replace(/\/$/, "");
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }

  return /:\d+$/.test(trimmed) ? `http://${trimmed}` : `http://${trimmed}:${port}`;
}

export function toFullUrl(
  path: string | null | undefined,
  baseUrlOverride?: string,
  portOverride?: string | number,
): string | null {
  if (!path) return path ?? null;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const base = resolveBaseUrl(
    baseUrlOverride || process.env.BASE_URL,
    portOverride || process.env.PORT || 3001,
  );
  return `${base.replace(/\/+$/, "")}/${path.replace(/^\//, "")}`;
}

export function resolveCorsOrigins(
  corsOriginsFromEnv: string | undefined,
  isProduction: boolean,
): string[] {
  if (!corsOriginsFromEnv) {
    if (isProduction) {
      throw new Error("CORS_ORIGIN must be configured in production");
    }

    return ["http://localhost:3000", "http://localhost:5173"];
  }

  const origins = corsOriginsFromEnv
    .split(",")
    .map((origin) => {
      const trimmed = origin.trim();
      if (trimmed === "*") {
        return "*";
      }
      if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
        return trimmed;
      }
      return `http://${trimmed}`;
    })
    .filter((origin) => origin.length > 0);

  if (origins.length === 0) {
    throw new Error("CORS_ORIGIN is empty");
  }

  return origins;
}
