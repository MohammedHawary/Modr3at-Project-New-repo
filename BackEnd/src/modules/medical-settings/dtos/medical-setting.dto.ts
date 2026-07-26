import { ApiProperty } from "@nestjs/swagger";
import { ArrayUnique, IsArray, IsString } from "class-validator";

export class UpdateMedicalSettingDto {
  @ApiProperty({ type: [String] })
  @IsArray()
  @ArrayUnique()
  @IsString({ each: true })
  items!: string[];
}

export class DeleteMedicalSettingItemDto {
  @ApiProperty()
  @IsString()
  item!: string;
}
