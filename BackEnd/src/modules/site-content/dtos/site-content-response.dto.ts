import { ApiProperty } from "@nestjs/swagger";

export class SiteContentResponseDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  content: Record<string, unknown>;
}
