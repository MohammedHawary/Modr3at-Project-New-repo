import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString, IsArray } from "class-validator";

export class UpdateSiteImageDto {
  @ApiPropertyOptional({ description: "Ignored — always uses id=1" })
  @IsOptional()
  id?: number;

  @ApiPropertyOptional({ type: String, nullable: true, example: "/uploads/hero-dark.jpg", description: "ارفع الصورة عبر /upload أولاً ثم استخدم المسار المُعاد" })
  @IsOptional()
  @IsString()
  heroDark?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true, example: "/uploads/hero-light.jpg" })
  @IsOptional()
  @IsString()
  heroLight?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true, example: "/uploads/training-center.jpg" })
  @IsOptional()
  @IsString()
  trainingCenter?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true, example: "/uploads/section-bg.jpg" })
  @IsOptional()
  @IsString()
  sectionBg?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true, example: "/uploads/emblem.png" })
  @IsOptional()
  @IsString()
  emblem?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true, example: "/uploads/commander-0.jpg" })
  @IsOptional()
  @IsString()
  commander0?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true, example: "/uploads/commander-1.jpg" })
  @IsOptional()
  @IsString()
  commander1?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @IsString()
  commander2?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @IsString()
  commander3?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @IsString()
  commander4?: string | null;

  @ApiPropertyOptional({ type: [String], example: ["/uploads/gallery-1.jpg", "/uploads/gallery-2.jpg"] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  gallery?: string[];
}

export class UpdateSiteImageGalleryDto {
  @ApiProperty({ type: [String], example: ["/uploads/gallery-1.jpg", "/uploads/gallery-2.jpg"], description: "ارفع كل صورة عبر /upload أولاً ثم استخدم المسارات المُعادة" })
  @IsArray()
  @IsString({ each: true })
  gallery: string[];
}
