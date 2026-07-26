import { Injectable, PipeTransform, ArgumentMetadata } from "@nestjs/common";

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, "").trim();
}

function sanitizeValue(value: unknown): unknown {
  if (value === null || value === undefined) {
    return value;
  }

  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed.length === 0 ? "" : stripHtml(trimmed);
  }

  if (Array.isArray(value)) {
    return value.map((item) => sanitizeValue(item));
  }

  if (typeof value === "object") {
    const sanitized: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value)) {
      sanitized[key] = sanitizeValue(val);
    }
    return sanitized;
  }

  return value;
}

@Injectable()
export class SanitizePipe implements PipeTransform {
  transform(value: unknown, metadata: ArgumentMetadata): unknown {
    if (!value || metadata.type !== "body") {
      return value;
    }

    return sanitizeValue(value);
  }
}
