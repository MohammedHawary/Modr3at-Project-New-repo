import { ApiProperty } from "@nestjs/swagger";

export class SiteImageResponseDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  images: Record<string, unknown>;
}
