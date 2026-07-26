import { ApiProperty } from "@nestjs/swagger";

export class SocialStatusTypeResponseDto {
  @ApiProperty({ description: "ID of the social status type" })
  id!: number;

  @ApiProperty({ description: "Name of the social status type" })
  name!: string;

  @ApiProperty({ description: "Description of the social status type", nullable: true })
  description!: string | null;

  @ApiProperty({ description: "Whether this status is critical" })
  isCritical!: boolean;

  @ApiProperty({ description: "Sort order" })
  sortOrder!: number;

  @ApiProperty({ description: "Creation timestamp" })
  createdAt!: Date;

  @ApiProperty({ description: "Last update timestamp" })
  updatedAt!: Date;
}
