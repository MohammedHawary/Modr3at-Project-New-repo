import { BadRequestException, Injectable } from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { existsSync, mkdirSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { join } from "node:path";
import {
  ALLOWED_MIME_TYPES,
  MIME_EXTENSION_MAP,
  UPLOAD_DIR,
} from "./constants/upload.constants.js";

@Injectable()
export class UploadService {
  private readonly uploadPath = UPLOAD_DIR;

  constructor(private readonly eventEmitter: EventEmitter2) {
    if (!existsSync(this.uploadPath)) {
      mkdirSync(this.uploadPath, { recursive: true });
    }
  }

  private isValidImageSignature(file: Express.Multer.File): boolean {
    const buffer = file.buffer;
    if (!buffer || buffer.length < 12) {
      return false;
    }

    if (file.mimetype === "image/jpeg" || file.mimetype === "image/jpg") {
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    }

    if (file.mimetype === "image/png") {
      return (
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47 &&
        buffer[4] === 0x0d &&
        buffer[5] === 0x0a &&
        buffer[6] === 0x1a &&
        buffer[7] === 0x0a
      );
    }

    if (file.mimetype === "image/gif") {
      const signature = buffer.subarray(0, 6).toString("ascii");
      return signature === "GIF87a" || signature === "GIF89a";
    }

    if (file.mimetype === "image/webp") {
      const riff = buffer.subarray(0, 4).toString("ascii");
      const webp = buffer.subarray(8, 12).toString("ascii");
      return riff === "RIFF" && webp === "WEBP";
    }

    return false;
  }

  async saveFile(file: Express.Multer.File): Promise<string> {
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype as (typeof ALLOWED_MIME_TYPES)[number])) {
      this.eventEmitter.emit("audit.log", {
        event: "FILE_UPLOAD_FAILED",
        success: false,
        reason: "Invalid file type",
        metadata: { mimetype: file.mimetype, size: file.size },
      });
      throw new BadRequestException("Invalid file type");
    }

    if (!this.isValidImageSignature(file)) {
      this.eventEmitter.emit("audit.log", {
        event: "FILE_UPLOAD_FAILED",
        success: false,
        reason: "Invalid file content (magic bytes mismatch)",
        metadata: { mimetype: file.mimetype, size: file.size },
      });
      throw new BadRequestException("Invalid file content");
    }

    const extension = MIME_EXTENSION_MAP[file.mimetype as (typeof ALLOWED_MIME_TYPES)[number]];
    const filename = `${Date.now()}-${randomUUID()}${extension}`;
    const filePath = join(this.uploadPath, filename);

    await writeFile(filePath, file.buffer, { flag: "wx" });

    this.eventEmitter.emit("audit.log", {
      event: "FILE_UPLOAD",
      success: true,
      metadata: { filename, mimetype: file.mimetype, size: file.size },
    });

    return `/uploads/${filename}`;
  }
}
