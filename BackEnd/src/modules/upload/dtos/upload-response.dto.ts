import { ApiProperty } from "@nestjs/swagger";

export class UploadResponseDto {
  @ApiProperty({ example: "/uploads/1744729382-photo.jpg" })
  path: string;
}
