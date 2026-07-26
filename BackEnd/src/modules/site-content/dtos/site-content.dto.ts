import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString, IsArray, ValidateNested } from "class-validator";
import { Type } from "class-transformer";

export class CommanderDto {
  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsString()
  title: string;

  @ApiProperty({
    enum: [
      "مشير",
      "فريق أول",
      "فريق",
      "لواء",
      "عميد",
      "عقيد",
      "مقدم",
      "رائد",
      "نقيب",
      "ملازم أول",
      "ملازم",
    ],
  })
  @IsString()
  rank: string;

  @ApiPropertyOptional()
  @IsOptional()
  hidden?: boolean;
}

export class StatItemDto {
  @ApiProperty()
  @IsString()
  num: string;

  @ApiProperty()
  @IsString()
  label: string;
}

export class ArmorItemDto {
  @ApiProperty()
  @IsString()
  title: string;

  @ApiProperty()
  @IsString()
  desc: string;
}

export class UpdateSiteContentDto {
  @ApiPropertyOptional({ description: "Ignored — always uses id=1" })
  @IsOptional()
  id?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  heroTitle?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  heroSubtitle?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  heroSubtitle2?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  aboutTitle?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  aboutText1?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  aboutText2?: string;

  @ApiPropertyOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => StatItemDto)
  stats?: StatItemDto[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  commandersSectionTitle?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  commandersSectionSubtitle?: string;

  @ApiPropertyOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CommanderDto)
  commanders?: CommanderDto[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  armorSectionTitle?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  armorSectionSubtitle?: string;

  @ApiPropertyOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ArmorItemDto)
  armorItems?: ArmorItemDto[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  footerText?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  footerCopy?: string;
}
