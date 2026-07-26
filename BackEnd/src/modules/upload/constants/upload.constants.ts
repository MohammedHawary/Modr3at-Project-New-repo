import { join } from "node:path";

export const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/gif",
  "image/webp",
] as const;

export const MIME_EXTENSION_MAP: Record<(typeof ALLOWED_MIME_TYPES)[number], string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/gif": ".gif",
  "image/webp": ".webp",
};

export const MAX_FILE_SIZE = 5 * 1024 * 1024;

export const UPLOAD_DIR = join(process.cwd(), "public", "uploads");
