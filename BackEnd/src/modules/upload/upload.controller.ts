import {
  Controller,
  Post,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiConsumes,
  ApiBody,
} from "@nestjs/swagger";
import { FileInterceptor } from "@nestjs/platform-express";
import { memoryStorage } from "multer";
import { UploadService } from "./upload.service.js";
import { UploadResponseDto } from "./dtos/upload-response.dto.js";
import { JwtAuthGuard } from "@/modules/auth/guards/jwt-auth.guard.js";
import { toFullUrl } from "@/common/utils/server.utils.js";
import { ALLOWED_MIME_TYPES, MAX_FILE_SIZE } from "./constants/upload.constants.js";

@ApiTags("Upload")
@Controller("upload")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @Post("image")
  @ApiOperation({ summary: "Upload an image" })
  @ApiConsumes("multipart/form-data")
  @ApiResponse({
    status: 201,
    description: "Image uploaded successfully",
    type: UploadResponseDto,
  })
  @ApiResponse({ status: 400, description: "Invalid file type or no file provided" })
  @ApiResponse({ status: 401, description: "Unauthorized" })
  @ApiBody({
    schema: {
      type: "object",
      properties: {
        file: {
          type: "string",
          format: "binary",
        },
      },
    },
  })
  @UseInterceptors(
    FileInterceptor("file", {
      storage: memoryStorage(),
      limits: { fileSize: MAX_FILE_SIZE },
      fileFilter: (_req, file, cb) => {
        if (ALLOWED_MIME_TYPES.includes(file.mimetype as (typeof ALLOWED_MIME_TYPES)[number])) {
          cb(null, true);
        } else {
          cb(
            new BadRequestException("Invalid file type. Allowed: jpeg, jpg, png, gif, webp"),
            false,
          );
        }
      },
    }),
  )
  async uploadImage(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException("No file provided");
    }

    const path = await this.uploadService.saveFile(file);
    return { path: toFullUrl(path) };
  }
}
